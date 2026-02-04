import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// GET /api/lands/[id] - 獲取單一土地詳情
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // 獲取土地基本資訊
    const { data: land, error: landError } = await supabase
      .from('lands')
      .select('*')
      .eq('id', id)
      .single();

    if (landError) {
      return NextResponse.json({ error: landError.message }, { status: 404 });
    }

    // 獲取申請記錄
    const { data: applications, error: appError } = await supabase
      .from('application_summary')
      .select('*')
      .eq('land_id', id)
      .order('application_year', { ascending: false });

    if (appError) {
      console.error('Error fetching applications:', appError);
    }

    // 獲取修改記錄
    const { data: changeLogs, error: logError } = await supabase
      .from('land_change_logs')
      .select('*')
      .eq('land_id', id)
      .order('changed_at', { ascending: false })
      .limit(50);

    if (logError) {
      console.error('Error fetching change logs:', logError);
    }

    // 獲取產品列表
    const { data: products, error: productError } = await supabase
      .from('products')
      .select('*')
      .order('product_name');

    if (productError) {
      console.error('Error fetching products:', productError);
    }

    return NextResponse.json({
      data: {
        land,
        applications: applications || [],
        changeLogs: changeLogs || [],
        products: products || []
      }
    });
  } catch (error) {
    console.error('Error fetching land detail:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/lands/[id] - 更新土地
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    
    const { data, error } = await supabase
      .from('lands')
      .update(body)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data });
  } catch (error) {
    console.error('Error updating land:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/lands/[id] - 刪除土地
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    const { error } = await supabase
      .from('lands')
      .delete()
      .eq('id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: '土地已刪除' });
  } catch (error) {
    console.error('Error deleting land:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}