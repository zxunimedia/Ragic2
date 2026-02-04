import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { UnifiedContact, ContactSearchOptions, PaginatedContactsResponse } from '@/types/contacts';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// GET /api/contacts - 獲取統一聯絡人列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // 解析查詢參數
    const searchOptions: ContactSearchOptions = {
      search: searchParams.get('search') || undefined,
      type: (searchParams.get('type') as any) || 'all',
      status: searchParams.get('status') || undefined,
      department: searchParams.get('department') || undefined,
      business_type: searchParams.get('business_type') || undefined,
      city: searchParams.get('city') || undefined,
      sortBy: (searchParams.get('sortBy') as any) || 'name',
      sortOrder: (searchParams.get('sortOrder') as any) || 'asc',
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20'),
    };

    const offset = (searchOptions.page! - 1) * searchOptions.limit!;
    let query = supabase
      .from('unified_contacts')
      .select('*', { count: 'exact' });

    // 套用篩選條件
    if (searchOptions.type && searchOptions.type !== 'all') {
      query = query.eq('type', searchOptions.type);
    }

    if (searchOptions.status) {
      query = query.eq('status', searchOptions.status);
    }

    if (searchOptions.city) {
      query = query.eq('city', searchOptions.city);
    }

    // 搜尋功能
    if (searchOptions.search) {
      query = query.or(`
        name.ilike.%${searchOptions.search}%,
        email.ilike.%${searchOptions.search}%,
        phone.ilike.%${searchOptions.search}%,
        code.ilike.%${searchOptions.search}%
      `);
    }

    // 排序
    const ascending = searchOptions.sortOrder === 'asc';
    query = query.order(searchOptions.sortBy!, { ascending });

    // 分頁
    query = query.range(offset, offset + searchOptions.limit! - 1);

    const { data, error, count } = await query;

    if (error) {
      console.error('Error fetching contacts:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    const response: PaginatedContactsResponse<UnifiedContact> = {
      data: data || [],
      count: count || 0,
      page: searchOptions.page!,
      limit: searchOptions.limit!,
      hasMore: (count || 0) > offset + searchOptions.limit!,
    };

    return NextResponse.json({ success: true, ...response });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/contacts - 創建新聯絡人
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, data } = body;

    if (!type || !data) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: type, data' },
        { status: 400 }
      );
    }

    let result;
    
    if (type === 'customer') {
      const { error } = await supabase
        .from('customers')
        .insert([data]);
      
      if (error) throw error;
      result = { message: 'Customer created successfully' };
    } else if (type === 'employee') {
      const { error } = await supabase
        .from('employees')
        .insert([data]);
      
      if (error) throw error;
      result = { message: 'Employee created successfully' };
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid contact type. Must be customer or employee' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error('Error creating contact:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create contact' },
      { status: 500 }
    );
  }
}
