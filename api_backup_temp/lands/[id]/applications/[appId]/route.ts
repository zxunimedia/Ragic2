import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// PUT /api/lands/[id]/applications/[appId] - 更新申請記錄
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string; appId: string } }
) {
  try {
    const { appId } = params;
    const body = await request.json();
    
    const { data, error } = await supabase
      .from('land_applications')
      .update(body)
      .eq('id', appId)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data });
  } catch (error) {
    console.error('Error updating land application:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/lands/[id]/applications/[appId] - 刪除申請記錄
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; appId: string } }
) {
  try {
    const { appId } = params;
    
    const { error } = await supabase
      .from('land_applications')
      .delete()
      .eq('id', appId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: '申請記錄已刪除' });
  } catch (error) {
    console.error('Error deleting land application:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}