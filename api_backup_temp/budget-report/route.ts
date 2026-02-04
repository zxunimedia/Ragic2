import { NextResponse } from 'next/server';
import { supabaseService, handleSupabaseError } from '@/lib/supabase-enhanced';

// 預算執行報表 API
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get('projectId');
  
  if (!projectId) {
    return NextResponse.json(
      { success: false, error: '缺少專案 ID' }, 
      { status: 400 }
    );
  }

  try {
    // 獲取預算統計數據
    const result = await supabaseService.getBudgetExecutionReport(projectId);
    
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
    console.error('Budget Report API Error:', error);
    return NextResponse.json(
      { success: false, error: handleSupabaseError(error) }, 
      { status: 500 }
    );
  }
}

// 獲取所有專案的預算執行概況
export async function POST(request: Request) {
  try {
    const result = await supabaseService.getAllBudgetExecutionSummary();
    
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
    console.error('Budget Report Summary API Error:', error);
    return NextResponse.json(
      { success: false, error: handleSupabaseError(error) }, 
      { status: 500 }
    );
  }
}
