import { NextResponse } from 'next/server';
import { supabaseService, handleSupabaseError } from '@/lib/supabase-enhanced';

// 預算項目 API 路由
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get('projectId');
  const category = searchParams.get('category');
  
  if (!projectId) {
    return NextResponse.json(
      { success: false, error: '缺少專案 ID' }, 
      { status: 400 }
    );
  }

  try {
    let result;
    if (category) {
      // 按分類查詢
      result = await supabaseService.getBudgetItemsByCategory(projectId, category);
    } else {
      // 查詢所有預算項目
      result = await supabaseService.getBudgetItems(projectId);
    }
    
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error }, 
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      data: result.data,
      count: result.data?.length || 0 
    });
  } catch (error: any) {
    console.error('Budget Items API Error:', error);
    return NextResponse.json(
      { success: false, error: handleSupabaseError(error) }, 
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    if (!body.project_id || !body.category || !body.item_name) {
      return NextResponse.json(
        { success: false, error: '專案 ID、分類和工作事項名稱為必填項目' }, 
        { status: 400 }
      );
    }

    const result = await supabaseService.createBudgetItem({
      project_id: body.project_id,
      category: body.category,
      item_name: body.item_name,
      quantity: body.quantity || 1,
      unit: body.unit || '個',
      unit_price: body.unit_price || 0,
      description: body.description || null
    });
    
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error }, 
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      data: result.data,
      message: '預算項目建立成功' 
    });
  } catch (error: any) {
    console.error('Budget Items POST API Error:', error);
    return NextResponse.json(
      { success: false, error: handleSupabaseError(error) }, 
      { status: 500 }
    );
  }
}

// 預算統計 API
export async function PUT(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  
  if (action === 'summary') {
    const projectId = searchParams.get('projectId');
    
    if (!projectId) {
      return NextResponse.json(
        { success: false, error: '缺少專案 ID' }, 
        { status: 400 }
      );
    }

    try {
      const result = await supabaseService.getBudgetSummary(projectId);
      
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error }, 
          { status: 500 }
        );
      }

      return NextResponse.json({ 
        success: true, 
        data: result.data 
      });
    } catch (error: any) {
      console.error('Budget Summary API Error:', error);
      return NextResponse.json(
        { success: false, error: handleSupabaseError(error) }, 
        { status: 500 }
      );
    }
  }
  
  return NextResponse.json(
    { success: false, error: '無效的操作' }, 
    { status: 400 }
  );
}