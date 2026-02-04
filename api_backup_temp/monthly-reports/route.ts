import { NextResponse } from 'next/server';
import { supabaseService, handleSupabaseError } from '@/lib/supabase-enhanced';

// 月報 API 路由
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
    const result = await supabaseService.getMonthlyReports(projectId);
    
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
    console.error('Monthly Reports API Error:', error);
    return NextResponse.json(
      { success: false, error: handleSupabaseError(error) }, 
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { project_id, year, month, expenses, notes } = body;

    if (!project_id || !year || !month || !expenses) {
      return NextResponse.json(
        { success: false, error: '專案 ID、年份、月份和支出明細為必填項目' }, 
        { status: 400 }
      );
    }

    // 計算總預算和實際支出
    const totalBudget = expenses.reduce((sum: number, expense: any) => 
      sum + (expense.unit_price * expense.quantity), 0);
    const totalActual = expenses.reduce((sum: number, expense: any) => 
      sum + expense.actual_amount, 0);

    // 創建月報記錄
    const { data: reportData, error: reportError } = await supabase
      .from('monthly_reports')
      .insert({
        project_id: project_id,
        report_year: year,
        report_month: month,
        total_budget: totalBudget,
        total_actual: totalActual,
        variance: totalActual - totalBudget,
        notes: notes || null
      })
      .select()
      .single();

    if (reportError) throw reportError;

    // 創建支出明細記錄
    const expenseRecords = expenses.map((expense: any) => ({
      monthly_report_id: reportData.id,
      budget_item_id: expense.budget_item_id || null,
      category: expense.category,
      item_name: expense.item_name,
      quantity: expense.quantity,
      unit: expense.unit,
      unit_price: expense.unit_price,
      actual_amount: expense.actual_amount,
      notes: expense.description || null
    }));

    const { data: insertedExpenses, error: expenseError } = await supabase
      .from('monthly_report_expenses')
      .insert(expenseRecords)
      .select();

    if (expenseError) throw expenseError;

    // 計算並回填累計執行金額
    const budgetItemIds = expenses
      .filter((expense: any) => expense.budget_item_id)
      .map((expense: any) => expense.budget_item_id);

    const uniqueBudgetItemIds = [...new Set(budgetItemIds)];

    // 為每個預算項目計算並更新累計執行金額
    for (const budgetItemId of uniqueBudgetItemIds) {
      await supabaseService.calculateAndUpdateSpentAmount(budgetItemId);
    }

    // 返回詳細結果
    return NextResponse.json({ 
      success: true, 
      data: {
        report: reportData,
        expenses: insertedExpenses,
        updated_budget_items: uniqueBudgetItemIds.length,
        total_budget: totalBudget,
        total_actual: totalActual,
        variance: totalActual - totalBudget
      },
      message: `月報創建成功，已更新 ${uniqueBudgetItemIds.length} 個預算項目的累計執行金額` 
    });
  } catch (error: any) {
    console.error('Monthly Reports POST API Error:', error);
    return NextResponse.json(
      { success: false, error: handleSupabaseError(error) }, 
      { status: 500 }
    );
  }
}