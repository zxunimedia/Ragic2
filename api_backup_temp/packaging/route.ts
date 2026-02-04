import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { PackagingRecordSummary, PackagingSearchOptions, PaginatedPackagingResponse, PackagingRecordInsert } from '@/types/packaging';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// GET /api/packaging - 获取包装记录列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // 解析查询参数
    const searchOptions: PackagingSearchOptions = {
      search: searchParams.get('search') || undefined,
      product_name: searchParams.get('product_name') || undefined,
      producer_id: searchParams.get('producer_id') || undefined,
      inspector_id: searchParams.get('inspector_id') || undefined,
      recorder_id: searchParams.get('recorder_id') || undefined,
      status: searchParams.get('status') || undefined,
      date_from: searchParams.get('date_from') || undefined,
      date_to: searchParams.get('date_to') || undefined,
      batch_number: searchParams.get('batch_number') || undefined,
      handling: searchParams.get('handling') || undefined,
      sortBy: (searchParams.get('sortBy') as any) || 'record_date',
      sortOrder: (searchParams.get('sortOrder') as any) || 'desc',
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20'),
    };

    const offset = (searchOptions.page! - 1) * searchOptions.limit!;
    
    // 使用自定义查询获取包装记录及其关联信息
    let query = supabase
      .from('packaging_records')
      .select(`
        *,
        customers!packaging_records_producer_id_fkey (
          id,
          contact_name,
          company_name,
          phone,
          email
        ),
        employees!packaging_records_inspector_id_fkey (
          id,
          first_name,
          last_name,
          department,
          position
        ),
        employees!packaging_records_recorder_id_fkey (
          id,
          first_name,
          last_name,
          department,
          position
        )
      `, { count: 'exact' });

    // 应用筛选条件
    if (searchOptions.producer_id) {
      query = query.eq('producer_id', searchOptions.producer_id);
    }

    if (searchOptions.inspector_id) {
      query = query.eq('inspector_id', searchOptions.inspector_id);
    }

    if (searchOptions.recorder_id) {
      query = query.eq('recorder_id', searchOptions.recorder_id);
    }

    if (searchOptions.status) {
      query = query.eq('status', searchOptions.status);
    }

    if (searchOptions.product_name) {
      query = query.ilike('product_name', `%${searchOptions.product_name}%`);
    }

    if (searchOptions.batch_number) {
      query = query.ilike('batch_number', `%${searchOptions.batch_number}%`);
    }

    if (searchOptions.handling) {
      query = query.eq('handling', searchOptions.handling);
    }

    if (searchOptions.date_from) {
      query = query.gte('record_date', searchOptions.date_from);
    }

    if (searchOptions.date_to) {
      query = query.lte('record_date', searchOptions.date_to);
    }

    // 搜索功能 - 搜索批号、品项、农户等信息
    if (searchOptions.search) {
      query = query.or(`
        batch_number.ilike.%${searchOptions.search}%,
        product_name.ilike.%${searchOptions.search}%,
        bag_number.ilike.%${searchOptions.search}%
      `);
    }

    // 排序
    const ascending = searchOptions.sortOrder === 'asc';
    query = query.order(searchOptions.sortBy!, { ascending });

    // 分页
    query = query.range(offset, offset + searchOptions.limit! - 1);

    const { data, error, count } = await query;

    if (error) {
      console.error('Error fetching packaging records:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    // 转换数据为 PackagingRecordSummary 格式
    const summaryData: PackagingRecordSummary[] = (data || []).map((record: any) => {
      const inspectorName = record.employees ? 
        `${record.employees.first_name} ${record.employees.last_name}`.trim() : null;
      const recorderName = record.employees_2 ? 
        `${record.employees_2.first_name} ${record.employees_2.last_name}`.trim() : null;

      return {
        id: record.id,
        batch_number: record.batch_number,
        product_name: record.product_name,
        record_date: record.record_date,
        status: record.status,
        producer_name: record.customers?.contact_name || null,
        producer_company: record.customers?.company_name || null,
        inspector_name: inspectorName,
        recorder_name: recorderName,
        finished_packs: record.finished_packs,
        finished_kg: record.finished_kg,
        material_kg: record.material_kg,
        waste_kg: record.waste_kg,
        bags_issued: record.bags_issued,
        bags_used: record.bags_used,
        bags_damaged: record.bags_damaged,
        labels_used: record.labels_used,
        handling: record.handling,
        created_at: record.created_at,
        updated_at: record.updated_at,
      };
    });

    const response: PaginatedPackagingResponse<PackagingRecordSummary> = {
      data: summaryData,
      count: count || 0,
      page: searchOptions.page!,
      limit: searchOptions.limit!,
      hasMore: (count || 0) > offset + searchOptions.limit!,
    };

    return NextResponse.json({ success: true, ...response });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/packaging - 创建新的包装记录
export async function POST(request: NextRequest) {
  try {
    const body: PackagingRecordInsert = await request.json();

    // 验证必填字段
    if (!body.batch_number || !body.product_name) {
      return NextResponse.json(
        { success: false, error: '批号和品项为必填字段' },
        { status: 400 }
      );
    }

    // 计算结余重量（如果提供了取料重量、成品重量和废叶重量）
    let balance_kg = body.balance_kg;
    if (body.material_kg && body.finished_kg !== undefined && body.waste_kg !== undefined) {
      balance_kg = body.material_kg - body.finished_kg - body.waste_kg;
    }

    // 计算包装袋利用率
    let bagUtilizationRate = 0;
    if (body.bags_issued && body.bags_used) {
      bagUtilizationRate = (body.bags_used / body.bags_issued) * 100;
    }

    // 计算标签利用率
    let labelUtilizationRate = 0;
    if (body.labels_used && body.finished_packs) {
      labelUtilizationRate = (body.labels_used / body.finished_packs) * 100;
    }

    const insertData = {
      ...body,
      balance_kg,
      bag_utilization_rate: bagUtilizationRate,
      label_utilization_rate: labelUtilizationRate,
    };

    const { data, error } = await supabase
      .from('packaging_records')
      .insert([insertData])
      .select()
      .single();

    if (error) {
      console.error('Error creating packaging record:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    // 记录创建日志
    await supabase
      .from('packaging_logs')
      .insert([{
        record_id: data.id,
        field_name: 'created',
        old_value: null,
        new_value: '记录创建',
        changed_by: 'system',
      }]);

    return NextResponse.json({
      success: true,
      data,
      message: '包装记录创建成功',
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
