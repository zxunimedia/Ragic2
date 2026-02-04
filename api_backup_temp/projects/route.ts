import { NextResponse } from 'next/server';
import { supabaseService, handleSupabaseError } from '@/lib/supabase-enhanced';

// 專案 API 路由
export async function GET() {
  try {
    const result = await supabaseService.getProjects();
    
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
    console.error('Projects API Error:', error);
    return NextResponse.json(
      { success: false, error: handleSupabaseError(error) }, 
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    if (!body.name) {
      return NextResponse.json(
        { success: false, error: '專案名稱為必填項目' }, 
        { status: 400 }
      );
    }

    const result = await supabaseService.createProject({
      name: body.name,
      description: body.description || null,
      start_date: body.start_date || null,
      end_date: body.end_date || null,
      status: body.status || 'active',
      total_budget: body.total_budget || 0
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
      message: '專案建立成功' 
    });
  } catch (error: any) {
    console.error('Projects POST API Error:', error);
    return NextResponse.json(
      { success: false, error: handleSupabaseError(error) }, 
      { status: 500 }
    );
  }
}