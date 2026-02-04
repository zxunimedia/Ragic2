import { NextResponse } from 'next/server';
import { supabaseService, handleSupabaseError } from '@/lib/supabase-enhanced';

// 單一預算項目 API 路由（支持更新和刪除）
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // 這裡可以添加獲取單一預算項目的邏輯
    // 由於目前 supabaseService 沒有這個方法，我們先返回錯誤信息
    return NextResponse.json(
      { success: false, error: '單一預算項目查詢功能尚未實現' }, 
      { status: 501 }
    );
  } catch (error: any) {
    console.error('Budget Item Detail API Error:', error);
    return NextResponse.json(
      { success: false, error: handleSupabaseError(error) }, 
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const id = params.id;
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: '缺少預算項目 ID' }, 
        { status: 400 }
      );
    }

    const result = await supabaseService.updateBudgetItem(id, body);
    
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error }, 
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      data: result.data,
      message: '預算項目更新成功' 
    });
  } catch (error: any) {
    console.error('Budget Item PUT API Error:', error);
    return NextResponse.json(
      { success: false, error: handleSupabaseError(error) }, 
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: '缺少預算項目 ID' }, 
        { status: 400 }
      );
    }

    const result = await supabaseService.deleteBudgetItem(id);
    
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error }, 
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: '預算項目刪除成功' 
    });
  } catch (error: any) {
    console.error('Budget Item DELETE API Error:', error);
    return NextResponse.json(
      { success: false, error: handleSupabaseError(error) }, 
      { status: 500 }
    );
  }
}