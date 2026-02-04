import { NextResponse } from 'next/server';
import { supabaseService, handleSupabaseError } from '@/lib/supabase-enhanced';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  try {
    if (id) {
      // 獲取單一輪播圖
      const result = await supabaseService.getCarouselSlide(id);
      
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error }, 
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, data: result.data });
    } else {
      // 獲取所有輪播圖
      const result = await supabaseService.getCarouselSlides();
      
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
    }
  } catch (error: any) {
    console.error('Carousel API Error:', error);
    return NextResponse.json(
      { success: false, error: handleSupabaseError(error) }, 
      { status: 500 }
    );
  }
}
