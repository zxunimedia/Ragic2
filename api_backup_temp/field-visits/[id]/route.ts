import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { FieldVisit, FieldVisitDetail } from '@/types/field-visits';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// GET /api/field-visits/[id] - 获取田间访视记录详情
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const visitId = params.id;

    // 获取访视记录详情
    const { data: visit, error: visitError } = await supabase
      .from('field_visits')
      .select('*')
      .eq('id', visitId)
      .single();

    if (visitError) {
      console.error('Error fetching field visit:', visitError);
      return NextResponse.json(
        { success: false, error: 'Field visit not found' },
        { status: 404 }
      );
    }

    // 获取农户信息
    let farmer = null;
    if (visit.farmer_id) {
      const { data: farmerData } = await supabase
        .from('customers')
        .select('id, contact_name, company_name, phone, email')
        .eq('id', visit.farmer_id)
        .single();
      
      farmer = farmerData ? {
        id: farmerData.id,
        name: farmerData.contact_name,
        company_name: farmerData.company_name,
        phone: farmerData.phone,
        email: farmerData.email,
      } : null;
    }

    // 获取访视员信息
    let inspector = null;
    if (visit.inspector_id) {
      const { data: inspectorData } = await supabase
        .from('employees')
        .select('id, first_name, last_name, department, position')
        .eq('id', visit.inspector_id)
        .single();
      
      inspector = inspectorData ? {
        id: inspectorData.id,
        name: `${inspectorData.first_name} ${inspectorData.last_name}`,
        department: inspectorData.department,
        position: inspectorData.position,
      } : null;
    }

    // 获取照片
    const { data: photos } = await supabase
      .from('field_visit_photos')
      .select('*')
      .eq('visit_id', visitId)
      .order('uploaded_at', { ascending: true });

    // 获取变更日志
    const { data: logs } = await supabase
      .from('field_visit_logs')
      .select('*')
      .eq('visit_id', visitId)
      .order('changed_at', { ascending: false })
      .limit(20);

    // 计算统计数据
    const totalPhotos = photos?.length || 0;
    const visitDate = new Date(visit.visit_date);
    const today = new Date();
    const daysSinceVisit = Math.floor((today.getTime() - visitDate.getTime()) / (1000 * 60 * 60 * 24));

    const visitDetail: FieldVisitDetail = {
      visit,
      farmer,
      inspector,
      photos: photos || [],
      logs: logs || [],
      stats: {
        totalPhotos,
        lastUpdated: visit.updated_at,
        daysSinceVisit,
      },
    };

    return NextResponse.json({ success: true, data: visitDetail });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/field-visits/[id] - 更新田间访视记录
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const visitId = params.id;
    const body = await request.json();

    // 获取原始记录用于变更日志
    const { data: originalVisit } = await supabase
      .from('field_visits')
      .select('*')
      .eq('id', visitId)
      .single();

    if (!originalVisit) {
      return NextResponse.json(
        { success: false, error: 'Field visit not found' },
        { status: 404 }
      );
    }

    const updateData = {
      visit_date: body.visit_date,
      farmer_id: body.farmer_id,
      location: body.location,
      crop_status: body.crop_status,
      notes: body.notes,
      photos: body.photos,
      inspector_id: body.inspector_id,
      inspector_signature: body.inspector_signature,
      status: body.status,
      weather_conditions: body.weather_conditions,
      soil_condition: body.soil_condition,
      pest_disease_observed: body.pest_disease_observed,
      growth_stage: body.growth_stage,
      recommendations: body.recommendations,
      next_visit_date: body.next_visit_date,
    };

    const { error } = await supabase
      .from('field_visits')
      .update(updateData)
      .eq('id', visitId);

    if (error) {
      console.error('Error updating field visit:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    // 记录变更日志
    const logEntries = [];
    const changedFields = ['visit_date', 'farmer_id', 'location', 'crop_status', 'notes', 'status', 'weather_conditions', 'soil_condition', 'pest_disease_observed', 'growth_stage', 'recommendations', 'next_visit_date'];
    
    for (const field of changedFields) {
      const oldValue = originalVisit[field];
      const newValue = updateData[field as keyof typeof updateData];
      
      if (oldValue !== newValue) {
        logEntries.push({
          visit_id: visitId,
          field_name: field,
          old_value: oldValue ? String(oldValue) : null,
          new_value: newValue ? String(newValue) : null,
          changed_by: 'system',
        });
      }
    }

    if (logEntries.length > 0) {
      await supabase
        .from('field_visit_logs')
        .insert(logEntries);
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Field visit updated successfully' 
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/field-visits/[id] - 删除田间访视记录
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const visitId = params.id;

    // 检查记录是否存在
    const { data: visit, error: checkError } = await supabase
      .from('field_visits')
      .select('id')
      .eq('id', visitId)
      .single();

    if (checkError || !visit) {
      return NextResponse.json(
        { success: false, error: 'Field visit not found' },
        { status: 404 }
      );
    }

    // 删除相关照片
    await supabase
      .from('field_visit_photos')
      .delete()
      .eq('visit_id', visitId);

    // 删除变更日志
    await supabase
      .from('field_visit_logs')
      .delete()
      .eq('visit_id', visitId);

    // 删除访视记录
    const { error } = await supabase
      .from('field_visits')
      .delete()
      .eq('id', visitId);

    if (error) {
      console.error('Error deleting field visit:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Field visit deleted successfully' 
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
