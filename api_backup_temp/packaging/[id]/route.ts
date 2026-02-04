import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { PackagingRecord, PackagingRecordDetail } from '@/types/packaging';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// GET /api/packaging/[id] - 获取包装记录详情
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const recordId = params.id;

    // 获取包装记录详情
    const { data: record, error: recordError } = await supabase
      .from('packaging_records')
      .select('*')
      .eq('id', recordId)
      .single();

    if (recordError) {
      console.error('Error fetching packaging record:', recordError);
      return NextResponse.json(
        { success: false, error: '包装记录不存在' },
        { status: 404 }
      );
    }

    // 获取生产者信息
    let producer = null;
    if (record.producer_id) {
      const { data: producerData } = await supabase
        .from('customers')
        .select('id, contact_name, company_name, phone, email')
        .eq('id', record.producer_id)
        .single();
      
      producer = producerData ? {
        id: producerData.id,
        name: producerData.contact_name,
        company_name: producerData.company_name,
        phone: producerData.phone,
        email: producerData.email,
      } : null;
    }

    // 获取验收人信息
    let inspector = null;
    if (record.inspector_id) {
      const { data: inspectorData } = await supabase
        .from('employees')
        .select('id, first_name, last_name, department, position')
        .eq('id', record.inspector_id)
        .single();
      
      inspector = inspectorData ? {
        id: inspectorData.id,
        name: `${inspectorData.first_name} ${inspectorData.last_name}`,
        department: inspectorData.department,
        position: inspectorData.position,
      } : null;
    }

    // 获取登记人信息
    let recorder = null;
    if (record.recorder_id) {
      const { data: recorderData } = await supabase
        .from('employees')
        .select('id, first_name, last_name, department, position')
        .eq('id', record.recorder_id)
        .single();
      
      recorder = recorderData ? {
        id: recorderData.id,
        name: `${recorderData.first_name} ${recorderData.last_name}`,
        department: recorderData.department,
        position: recorderData.position,
      } : null;
    }

    // 获取变更日志
    const { data: logs } = await supabase
      .from('packaging_logs')
      .select('*')
      .eq('record_id', recordId)
      .order('changed_at', { ascending: false })
      .limit(20);

    // 计算统计数据
    const totalMaterial = record.material_kg || 0;
    const totalFinished = record.finished_kg || 0;
    const totalWaste = record.waste_kg || 0;
    const bagsIssued = record.bags_issued || 0;
    const bagsUsed = record.bags_used || 0;
    const labelsUsed = record.labels_used || 0;
    const finishedPacks = record.finished_packs || 0;

    const bagUtilizationRate = bagsIssued > 0 ? (bagsUsed / bagsIssued) * 100 : 0;
    const labelUtilizationRate = finishedPacks > 0 ? (labelsUsed / finishedPacks) * 100 : 0;
    const wasteRate = totalMaterial > 0 ? (totalWaste / totalMaterial) * 100 : 0;
    const efficiency = totalMaterial > 0 ? (totalFinished / totalMaterial) * 100 : 0;

    const recordDetail: PackagingRecordDetail = {
      record,
      producer,
      inspector,
      recorder,
      logs: logs || [],
      stats: {
        totalFinished,
        totalMaterial,
        totalWaste,
        bagUtilizationRate,
        labelUtilizationRate,
        lastUpdated: record.updated_at,
      },
    };

    return NextResponse.json({ success: true, data: recordDetail });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/packaging/[id] - 更新包装记录
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const recordId = params.id;
    const body = await request.json();

    // 获取原始记录用于变更日志
    const { data: originalRecord } = await supabase
      .from('packaging_records')
      .select('*')
      .eq('id', recordId)
      .single();

    if (!originalRecord) {
      return NextResponse.json(
        { success: false, error: '包装记录不存在' },
        { status: 404 }
      );
    }

    // 计算结余重量（如果相关字段发生变化）
    let balance_kg = body.balance_kg;
    if (body.material_kg || body.finished_kg !== undefined || body.waste_kg !== undefined) {
      const material = body.material_kg || originalRecord.material_kg || 0;
      const finished = body.finished_kg !== undefined ? body.finished_kg : originalRecord.finished_kg || 0;
      const waste = body.waste_kg !== undefined ? body.waste_kg : originalRecord.waste_kg || 0;
      balance_kg = material - finished - waste;
    }

    const updateData = {
      batch_number: body.batch_number,
      product_name: body.product_name,
      producer_id: body.producer_id,
      material_kg: body.material_kg,
      waste_kg: body.waste_kg,
      finished_packs: body.finished_packs,
      finished_kg: body.finished_kg,
      balance_kg: body.balance_kg !== undefined ? body.balance_kg : balance_kg,
      bag_number: body.bag_number,
      bags_issued: body.bags_issued,
      bags_used: body.bags_used,
      bags_damaged: body.bags_damaged,
      labels_used: body.labels_used,
      handling: body.handling,
      handling_note: body.handling_note,
      inspector_id: body.inspector_id,
      recorder_id: body.recorder_id,
      record_date: body.record_date,
      status: body.status,
    };

    const { error } = await supabase
      .from('packaging_records')
      .update(updateData)
      .eq('id', recordId);

    if (error) {
      console.error('Error updating packaging record:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    // 记录变更日志
    const logEntries = [];
    const changedFields = [
      'batch_number', 'product_name', 'producer_id', 'material_kg', 'waste_kg',
      'finished_packs', 'finished_kg', 'balance_kg', 'bag_number', 'bags_issued',
      'bags_used', 'bags_damaged', 'labels_used', 'handling', 'handling_note',
      'inspector_id', 'recorder_id', 'record_date', 'status'
    ];
    
    for (const field of changedFields) {
      const oldValue = originalRecord[field];
      const newValue = updateData[field as keyof typeof updateData];
      
      if (oldValue !== newValue) {
        logEntries.push({
          record_id: recordId,
          field_name: field,
          old_value: oldValue ? String(oldValue) : null,
          new_value: newValue ? String(newValue) : null,
          changed_by: 'system',
        });
      }
    }

    if (logEntries.length > 0) {
      await supabase
        .from('packaging_logs')
        .insert(logEntries);
    }

    return NextResponse.json({ 
      success: true, 
      message: '包装记录更新成功' 
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/packaging/[id] - 删除包装记录
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const recordId = params.id;

    // 检查记录是否存在
    const { data: record, error: checkError } = await supabase
      .from('packaging_records')
      .select('id')
      .eq('id', recordId)
      .single();

    if (checkError || !record) {
      return NextResponse.json(
        { success: false, error: '包装记录不存在' },
        { status: 404 }
      );
    }

    // 删除变更日志
    await supabase
      .from('packaging_logs')
      .delete()
      .eq('record_id', recordId);

    // 删除包装记录
    const { error } = await supabase
      .from('packaging_records')
      .delete()
      .eq('id', recordId);

    if (error) {
      console.error('Error deleting packaging record:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: '包装记录删除成功' 
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
