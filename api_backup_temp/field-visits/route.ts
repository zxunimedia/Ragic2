import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { FieldVisitSummary, FieldVisitSearchOptions, PaginatedFieldVisitsResponse } from '@/types/field-visits';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// GET /api/field-visits - 获取田间访视记录列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // 解析查询参数
    const searchOptions: FieldVisitSearchOptions = {
      search: searchParams.get('search') || undefined,
      farmer_id: searchParams.get('farmer_id') || undefined,
      inspector_id: searchParams.get('inspector_id') || undefined,
      status: (searchParams.get('status') as any) || undefined,
      date_from: searchParams.get('date_from') || undefined,
      date_to: searchParams.get('date_to') || undefined,
      crop_status: searchParams.get('crop_status') || undefined,
      location: searchParams.get('location') || undefined,
      sortBy: (searchParams.get('sortBy') as any) || 'visit_date',
      sortOrder: (searchParams.get('sortOrder') as any) || 'desc',
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20'),
    };

    const offset = (searchOptions.page! - 1) * searchOptions.limit!;
    // 使用自定义查询获取访视记录及其关联信息
    let query = supabase
      .from('field_visits')
      .select(`
        *,
        customers!field_visits_farmer_id_fkey (
          id,
          contact_name,
          company_name,
          phone,
          email
        ),
        employees!field_visits_inspector_id_fkey (
          id,
          first_name,
          last_name,
          department,
          position
        ),
        field_visit_photos (
          id
        )
      `, { count: 'exact' });

    // 应用筛选条件
    if (searchOptions.farmer_id) {
      query = query.eq('farmer_id', searchOptions.farmer_id);
    }

    if (searchOptions.inspector_id) {
      query = query.eq('inspector_id', searchOptions.inspector_id);
    }

    if (searchOptions.status) {
      query = query.eq('status', searchOptions.status);
    }

    if (searchOptions.crop_status) {
      query = query.eq('crop_status', searchOptions.crop_status);
    }

    if (searchOptions.location) {
      query = query.ilike('location', `%${searchOptions.location}%`);
    }

    if (searchOptions.date_from) {
      query = query.gte('visit_date', searchOptions.date_from);
    }

    if (searchOptions.date_to) {
      query = query.lte('visit_date', searchOptions.date_to);
    }

    // 搜索功能 - 搜索地点、农户、访视员等信息
    if (searchOptions.search) {
      query = query.or(`
        location.ilike.%${searchOptions.search}%,
        crop_status.ilike.%${searchOptions.search}%,
        notes.ilike.%${searchOptions.search}%
      `);
    }

    // 排序
    const ascending = searchOptions.sortOrder === 'asc';
    query = query.order(searchOptions.sortBy!, { ascending });

    // 分页
    query = query.range(offset, offset + searchOptions.limit! - 1);

    const { data, error, count } = await query;

    if (error) {
      console.error('Error fetching field visits:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    // 转换数据为 FieldVisitSummary 格式
    const summaryData: FieldVisitSummary[] = (data || []).map((visit: any) => ({
      id: visit.id,
      visit_date: visit.visit_date,
      location: visit.location,
      crop_status: visit.crop_status,
      status: visit.status,
      farmer_name: visit.customers?.contact_name || null,
      farmer_company: visit.customers?.company_name || null,
      inspector_name: visit.employees ? 
        `${visit.employees.first_name} ${visit.employees.last_name}`.trim() : null,
      inspector_department: visit.employees?.department || null,
      photo_count: visit.field_visit_photos?.length || 0,
      created_at: visit.created_at,
      updated_at: visit.updated_at,
    }));

    const response: PaginatedFieldVisitsResponse<FieldVisitSummary> = {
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

// POST /api/field-visits - 创建新田间访视记录
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 验证必要栏位
    const requiredFields = ['visit_date', 'farmer_id', 'inspector_id'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    const visitData = {
      visit_date: body.visit_date,
      farmer_id: body.farmer_id,
      location: body.location,
      crop_status: body.crop_status,
      notes: body.notes,
      photos: body.photos || [],
      inspector_id: body.inspector_id,
      inspector_signature: body.inspector_signature,
      status: body.status || 'pending',
      weather_conditions: body.weather_conditions,
      soil_condition: body.soil_condition,
      pest_disease_observed: body.pest_disease_observed,
      growth_stage: body.growth_stage,
      recommendations: body.recommendations,
      next_visit_date: body.next_visit_date,
    };

    const { data, error } = await supabase
      .from('field_visits')
      .insert([visitData])
      .select()
      .single();

    if (error) {
      console.error('Error creating field visit:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    // 记录创建日志
    await supabase
      .from('field_visit_logs')
      .insert([{
        visit_id: data.id,
        field_name: 'created',
        old_value: null,
        new_value: 'Record created',
        changed_by: 'system',
      }]);

    return NextResponse.json({
      success: true,
      data,
      message: 'Field visit created successfully',
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
