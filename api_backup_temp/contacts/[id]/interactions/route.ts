import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { ContactInteraction, ContactInteractionInsert } from '@/types/contacts';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// GET /api/contacts/[id]/interactions - 獲取聯絡記錄
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const contactId = params.id;
    const { searchParams } = new URL(request.url);
    
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = (page - 1) * limit;

    const { data, error, count } = await supabase
      .from('contact_interactions')
      .select('*', { count: 'exact' })
      .eq('contact_id', contactId)
      .order('interaction_date', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('Error fetching interactions:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: data || [],
      count: count || 0,
      page,
      limit,
      hasMore: (count || 0) > offset + limit,
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/contacts/[id]/interactions - 創建聯絡記錄
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const contactId = params.id;
    const body = await request.json();

    // 驗證必要欄位
    const requiredFields = ['contact_type', 'interaction_type', 'subject'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    const interactionData: ContactInteractionInsert = {
      contact_type: body.contact_type,
      contact_id: contactId,
      interaction_type: body.interaction_type,
      subject: body.subject,
      description: body.description,
      interaction_date: body.interaction_date,
      follow_up_date: body.follow_up_date,
      status: body.status,
      priority: body.priority,
      created_by: body.created_by,
    };

    const { data, error } = await supabase
      .from('contact_interactions')
      .insert([interactionData])
      .select()
      .single();

    if (error) {
      console.error('Error creating interaction:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data,
      message: 'Interaction created successfully',
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
