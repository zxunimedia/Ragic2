import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { UnifiedContact, ContactDetail } from '@/types/contacts';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// GET /api/contacts/[id] - 獲取聯絡人詳情
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const contactId = params.id;

    // 先從統一視圖獲取聯絡人基本資訊
    const { data: contact, error: contactError } = await supabase
      .from('unified_contacts')
      .select('*')
      .eq('id', contactId)
      .single();

    if (contactError) {
      console.error('Error fetching contact:', contactError);
      return NextResponse.json(
        { success: false, error: 'Contact not found' },
        { status: 404 }
      );
    }

    // 獲取聯絡記錄
    const { data: interactions } = await supabase
      .from('contact_interactions')
      .select('*')
      .eq('contact_id', contactId)
      .order('interaction_date', { ascending: false })
      .limit(10);

    let orders = [];
    let stats = {
      totalInteractions: interactions?.length || 0,
      recentInteraction: interactions?.[0]?.interaction_date,
    };

    // 如果是客戶，獲取訂單資訊和相關統計
    if (contact.type === 'customer') {
      const { data: customerOrders } = await supabase
        .from('customer_orders')
        .select('*')
        .eq('customer_id', contactId)
        .order('order_date', { ascending: false });

      orders = customerOrders || [];

      const totalOrders = orders.length;
      const totalOrderAmount = orders.reduce((sum: number, order: any) => 
        sum + (order.total_amount || 0), 0
      );
      const pendingOrders = orders.filter((order: any) => 
        order.status !== 'delivered' && order.status !== 'cancelled'
      ).length;

      stats = {
        ...stats,
        totalOrders,
        totalOrderAmount,
        pendingOrders,
      };
    }

    // 如果是員工，計算工作年資
    if (contact.type === 'employee' && contact.hire_date) {
      const hireDate = new Date(contact.hire_date);
      const today = new Date();
      const yearsOfService = today.getFullYear() - hireDate.getFullYear();
      stats = {
        ...stats,
        yearsOfService,
      };
    }

    const contactDetail: ContactDetail = {
      contact,
      interactions: interactions || [],
      orders: contact.type === 'customer' ? orders : undefined,
      stats,
    };

    return NextResponse.json({ success: true, data: contactDetail });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/contacts/[id] - 更新聯絡人
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const contactId = params.id;
    const body = await request.json();
    const { type, data } = body;

    if (!type || !data) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: type, data' },
        { status: 400 }
      );
    }

    let tableName;
    if (type === 'customer') {
      tableName = 'customers';
    } else if (type === 'employee') {
      tableName = 'employees';
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid contact type' },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from(tableName)
      .update(data)
      .eq('id', contactId);

    if (error) {
      console.error('Error updating contact:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Contact updated successfully' 
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/contacts/[id] - 刪除聯絡人
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const contactId = params.id;
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    if (!type || (type !== 'customer' && type !== 'employee')) {
      return NextResponse.json(
        { success: false, error: 'Missing or invalid contact type parameter' },
        { status: 400 }
      );
    }

    let tableName;
    if (type === 'customer') {
      tableName = 'customers';
    } else if (type === 'employee') {
      tableName = 'employees';
    }

    const { error } = await supabase
      .from(tableName!)
      .delete()
      .eq('id', contactId);

    if (error) {
      console.error('Error deleting contact:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Contact deleted successfully' 
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
