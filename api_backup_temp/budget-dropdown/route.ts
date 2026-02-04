import { NextResponse } from 'next/server';
import { supabaseService, handleSupabaseError } from '@/lib/supabase-enhanced';

// 預算項目下拉選單 API（用於月報）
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
    const result = await supabaseService.getBudgetItemsForDropdown(projectId);
    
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
    console.error('Budget Items Dropdown API Error:', error);
    return NextResponse.json(
      { success: false, error: handleSupabaseError(error) }, 
      { status: 500 }
    );
  }
}