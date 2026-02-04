import { createClient, SupabaseClient } from '@supabase/supabase-js';

// 類型定義
export interface Database {
  public: {
    Tables: {
      carousel_slides: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          image_url: string | null;
          link_url: string | null;
          sort_order: number;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          image_url?: string | null;
          link_url?: string | null;
          sort_order?: number;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          image_url?: string | null;
          link_url?: string | null;
          sort_order?: number;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      projects: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          start_date: string | null;
          end_date: string | null;
          status: 'active' | 'completed' | 'suspended';
          total_budget: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          status?: 'active' | 'completed' | 'suspended';
          total_budget?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          status?: 'active' | 'completed' | 'suspended';
          total_budget?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      budget_items: {
        Row: {
          id: string;
          project_id: string;
          category: '人事費' | '業務費' | '雜支';
          item_name: string;
          quantity: number;
          unit: string;
          unit_price: number;
          total_price: number;
          description: string | null;
          spent_amount: number;
          guidance_record_id?: string | null; // 輔導記錄ID（預留功能）
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          category: '人事費' | '業務費' | '雜支';
          item_name: string;
          quantity?: number;
          unit?: string;
          unit_price: number;
          description?: string | null;
          spent_amount?: number;
          guidance_record_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          category?: '人事費' | '業務費' | '雜支';
          item_name?: string;
          quantity?: number;
          unit?: string;
          unit_price?: number;
          description?: string | null;
          spent_amount?: number;
          guidance_record_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      monthly_reports: {
        Row: {
          id: string;
          project_id: string;
          year: number;
          month: number;
          report_date: string;
          guidance_record_id?: string | null; // 輔導記錄ID（預留功能）
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          year: number;
          month: number;
          report_date: string;
          guidance_record_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          year?: number;
          month?: number;
          report_date?: string;
          guidance_record_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      monthly_report_expenses: {
        Row: {
          id: string;
          report_id: string;
          budget_item_id: string | null;
          category: '人事費' | '業務費' | '雜支';
          item_name: string;
          quantity: number;
          unit: string;
          unit_price: number;
          total_price: number;
          description: string | null;
          actual_amount: number;
          variance: number;
          guidance_record_id?: string | null; // 輔導記錄ID（預留功能）
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          report_id: string;
          budget_item_id?: string | null;
          category: '人事費' | '業務費' | '雜支';
          item_name: string;
          quantity?: number;
          unit?: string;
          unit_price: number;
          description?: string | null;
          actual_amount?: number;
          guidance_record_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          report_id?: string;
          budget_item_id?: string | null;
          category?: '人事費' | '業務費' | '雜支';
          item_name?: string;
          quantity?: number;
          unit?: string;
          unit_price?: number;
          description?: string | null;
          actual_amount?: number;
          guidance_record_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

// 環境變量驗證
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
  throw new Error('缺少 NEXT_PUBLIC_SUPABASE_URL 環境變量');
}

if (!supabaseAnonKey) {
  throw new Error('缺少 NEXT_PUBLIC_SUPABASE_ANON_KEY 環境變量');
}

// 創建客戶端
export const supabase: SupabaseClient<Database> = createClient(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
    global: {
      headers: {
        'x-client-info': 'orchids-frontend-backend',
      },
    },
  }
);

// 服務端專用客戶端（僅用於 server-side API routes）
export const supabaseAdmin = supabaseServiceRoleKey
  ? createClient<Database>(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  : null;

// 錯誤處理工具函數
export function handleSupabaseError(error: any): string {
  if (error?.message) {
    return error.message;
  }
  if (error?.error_description) {
    return error.error_description;
  }
  return '發生未知錯誤';
}

// 數據庫操作工具函數
export class SupabaseService {
  private client: SupabaseClient<Database>;

  constructor(client: SupabaseClient<Database> = supabase) {
    this.client = client;
  }

  // 獲取輪播圖
  async getCarouselSlides() {
    try {
      const { data, error } = await this.client
        .from('carousel_slides')
        .select('*')
        .eq('active', true)
        .order('sort_order', { ascending: true });

      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 獲取單一輪播圖
  async getCarouselSlide(id: string) {
    try {
      const { data, error } = await this.client
        .from('carousel_slides')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 創建輪播圖（需要管理員權限）
  async createCarouselSlide(slide: Database['public']['Tables']['carousel_slides']['Insert']) {
    try {
      const { data, error } = await this.client
        .from('carousel_slides')
        .insert(slide)
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 更新輪播圖（需要管理員權限）
  async updateCarouselSlide(id: string, updates: Database['public']['Tables']['carousel_slides']['Update']) {
    try {
      const { data, error } = await this.client
        .from('carousel_slides')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 刪除輪播圖（需要管理員權限）
  async deleteCarouselSlide(id: string) {
    try {
      const { error } = await this.client
        .from('carousel_slides')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return { success: true };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // ============ 專案管理相關方法 ============

  // 獲取所有專案
  async getProjects() {
    try {
      const { data, error } = await this.client
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 獲取單一專案
  async getProject(id: string) {
    try {
      const { data, error } = await this.client
        .from('projects')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 創建專案
  async createProject(project: Database['public']['Tables']['projects']['Insert']) {
    try {
      const { data, error } = await this.client
        .from('projects')
        .insert(project)
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 更新專案
  async updateProject(id: string, updates: Database['public']['Tables']['projects']['Update']) {
    try {
      const { data, error } = await this.client
        .from('projects')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 刪除專案
  async deleteProject(id: string) {
    try {
      const { error } = await this.client
        .from('projects')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return { success: true };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // ============ 預算項目管理相關方法 ============

  // 獲取專案的所有預算項目
  async getBudgetItems(projectId: string) {
    try {
      const { data, error } = await this.client
        .from('budget_items')
        .select('*')
        .eq('project_id', projectId)
        .order('category', { ascending: true })
        .order('item_name', { ascending: true });

      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 按分類獲取預算項目
  async getBudgetItemsByCategory(projectId: string, category: string) {
    try {
      const { data, error } = await this.client
        .from('budget_items')
        .select('*')
        .eq('project_id', projectId)
        .eq('category', category)
        .order('item_name', { ascending: true });

      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 獲取預算項目統計
  async getBudgetSummary(projectId: string) {
    try {
      const { data, error } = await this.client
        .from('budget_items')
        .select('category, quantity, unit_price, total_price')
        .eq('project_id', projectId);

      if (error) throw error;

      // 計算統計數據
      const summary = data.reduce((acc, item) => {
        if (!acc[item.category]) {
          acc[item.category] = {
            category: item.category,
            total_amount: 0,
            item_count: 0,
            total_quantity: 0
          };
        }
        acc[item.category].total_amount += item.total_price;
        acc[item.category].item_count += 1;
        acc[item.category].total_quantity += item.quantity;
        return acc;
      }, {} as any);

      const totalBudget = Object.values(summary).reduce((sum: number, item: any) => sum + item.total_amount, 0);

      return { 
        success: true, 
        data: {
          by_category: Object.values(summary),
          total_budget: totalBudget,
          total_items: data.length
        }
      };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 創建預算項目
  async createBudgetItem(item: Database['public']['Tables']['budget_items']['Insert']) {
    try {
      const { data, error } = await this.client
        .from('budget_items')
        .insert(item)
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 更新預算項目
  async updateBudgetItem(id: string, updates: Database['public']['Tables']['budget_items']['Update']) {
    try {
      const { data, error } = await this.client
        .from('budget_items')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 刪除預算項目
  async deleteBudgetItem(id: string) {
    try {
      // 獲取該預算項目的專案 ID
      const { data: budgetItem, error: fetchError } = await this.client
        .from('budget_items')
        .select('project_id')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;
      if (!budgetItem) {
        return { success: false, error: '找不到指定的預算項目' };
      }

      const projectId = budgetItem.project_id;

      // 1. 處理相關的月報支出記錄 - 將 budget_item_id 設為 null
      const { error: expensesUpdateError } = await this.client
        .from('monthly_report_expenses')
        .update({ budget_item_id: null })
        .eq('budget_item_id', id);

      if (expensesUpdateError) {
        console.warn('更新月報支出記錄時發生警告:', expensesUpdateError);
        // 不拋出錯誤，繼續執行刪除操作
      }

      // 2. 刪除預算項目
      const { error: deleteError } = await this.client
        .from('budget_items')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;

      // 3. 重新計算專案中所有預算項目的 spent_amount
      await this.recalculateAllSpentAmounts(projectId);

      return { 
        success: true, 
        data: { projectId },
        message: '預算項目刪除成功，相關統計已重新計算' 
      };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // ============ 月報管理相關方法 ============

  // 獲取專案的所有月報
  async getMonthlyReports(projectId: string) {
    try {
      const { data, error } = await this.client
        .from('monthly_reports')
        .select('*')
        .eq('project_id', projectId)
        .order('year', { ascending: false })
        .order('month', { ascending: false });

      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 獲取月報支出明細
  async getMonthlyReportExpenses(reportId: string) {
    try {
      const { data, error } = await this.client
        .from('monthly_report_expenses')
        .select('*')
        .eq('report_id', reportId)
        .order('category', { ascending: true })
        .order('item_name', { ascending: true });

      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 獲取可用於月報的預算項目下拉選單
  async getBudgetItemsForDropdown(projectId: string) {
    try {
      const { data, error } = await this.client
        .from('budget_items')
        .select('id, category, item_name, unit_price, description')
        .eq('project_id', projectId)
        .order('category', { ascending: true })
        .order('item_name', { ascending: true });

      if (error) throw error;

      // 格式化為下拉選單需要的格式 [分類] 項目名稱 (預算: $xxx)
      const dropdownData = data.map(item => ({
        value: item.id,
        label: `[${item.category}] ${item.item_name} (預算: ${item.unit_price.toLocaleString()})`,
        category: item.category,
        unit_price: item.unit_price,
        description: item.description
      }));

      return { success: true, data: dropdownData };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 計算並更新預算項目的累計執行金額
  async calculateAndUpdateSpentAmount(budgetItemId: string): Promise<SupabaseResult<number>> {
    try {
      // 計算該預算項目的總支出金額
      const { data: expenseData, error: expenseError } = await supabase
        .from('monthly_report_expenses')
        .select('actual_amount')
        .eq('budget_item_id', budgetItemId);

      if (expenseError) throw expenseError;

      const totalSpent = expenseData?.reduce((sum, expense) => sum + expense.actual_amount, 0) || 0;

      // 更新預算項目的 spent_amount
      const { error: updateError } = await supabase
        .from('budget_items')
        .update({ 
          spent_amount: totalSpent,
          updated_at: new Date().toISOString()
        })
        .eq('id', budgetItemId);

      if (updateError) throw updateError;

      return { success: true, data: totalSpent };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 批量重新計算所有預算項目的累計執行金額
  async recalculateAllSpentAmounts(projectId?: string): Promise<SupabaseResult<void>> {
    try {
      let query = supabase
        .from('budget_items')
        .select('id');

      if (projectId) {
        query = query.eq('project_id', projectId);
      }

      const { data: budgetItems, error: queryError } = await query;

      if (queryError) throw queryError;

      // 逐個計算並更新
      for (const item of budgetItems || []) {
        await this.calculateAndUpdateSpentAmount(item.id);
      }

      return { success: true, data: undefined };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 獲取專案的預算執行報表數據
  async getBudgetExecutionReport(projectId: string): Promise<SupabaseResult<any>> {
    try {
      // 獲取專案基本信息
      const { data: project, error: projectError } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single();

      if (projectError) throw projectError;

      // 獲取該專案的所有預算項目和統計
      const { data: budgetItems, error: budgetError } = await supabase
        .from('budget_items')
        .select(`
          *,
          monthly_report_expenses!inner (
            actual_amount,
            created_at,
            monthly_reports!inner (
              report_year,
              report_month
            )
          )
        `)
        .eq('project_id', projectId);

      if (budgetError) throw budgetError;

      // 計算總體統計
      const totalBudget = budgetItems?.reduce((sum, item) => sum + item.total_price, 0) || 0;
      const totalSpent = budgetItems?.reduce((sum, item) => sum + (item.spent_amount || 0), 0) || 0;
      const remaining = totalBudget - totalSpent;
      const executionRate = totalBudget > 0 ? (totalSpent / totalBudget * 100) : 0;

      // 按分類統計
      const categoryStats = ['人事費', '業務費', '雜支'].map(category => {
        const categoryItems = budgetItems?.filter(item => item.category === category) || [];
        const categoryBudget = categoryItems.reduce((sum, item) => sum + item.total_price, 0);
        const categorySpent = categoryItems.reduce((sum, item) => sum + (item.spent_amount || 0), 0);
        
        return {
          category,
          budget: categoryBudget,
          spent: categorySpent,
          remaining: categoryBudget - categorySpent,
          executionRate: categoryBudget > 0 ? (categorySpent / categoryBudget * 100) : 0
        };
      });

      // 月度趨勢數據
      const monthlyTrends = this.calculateMonthlyTrends(budgetItems || []);

      // 超預算項目
      const overBudgetItems = budgetItems?.filter(item => 
        item.total_price > 0 && (item.spent_amount || 0) > item.total_price
      ) || [];

      const reportData = {
        project: project,
        summary: {
          totalBudget,
          totalSpent,
          remaining,
          executionRate,
          isOverBudget: totalSpent > totalBudget,
          warningLevel: totalSpent > totalBudget ? 'danger' : 
                       totalSpent > totalBudget * 0.8 ? 'warning' : 'normal'
        },
        categoryStats,
        monthlyTrends,
        overBudgetItems: overBudgetItems.map(item => ({
          ...item,
          overBudgetAmount: (item.spent_amount || 0) - item.total_price,
          overBudgetRate: item.total_price > 0 ? 
            ((item.spent_amount || 0) - item.total_price) / item.total_price * 100 : 0
        })),
        lastUpdated: new Date().toISOString()
      };

      return { success: true, data: reportData };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 獲取所有專案的預算執行概況
  async getAllBudgetExecutionSummary(): Promise<SupabaseResult<any[]>> {
    try {
      // 獲取所有專案
      const { data: projects, error: projectsError } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (projectsError) throw projectsError;

      const summaryData = [];

      for (const project of projects || []) {
        // 獲取每個專案的預算統計
        const { data: budgetItems, error: budgetError } = await supabase
          .from('budget_items')
          .select('*')
          .eq('project_id', project.id);

        if (budgetError) continue;

        const totalBudget = budgetItems?.reduce((sum, item) => sum + item.total_price, 0) || 0;
        const totalSpent = budgetItems?.reduce((sum, item) => sum + (item.spent_amount || 0), 0) || 0;
        const remaining = totalBudget - totalSpent;
        const executionRate = totalBudget > 0 ? (totalSpent / totalBudget * 100) : 0;

        // 獲取最近的月報
        const { data: latestReport } = await supabase
          .from('monthly_reports')
          .select('*')
          .eq('project_id', project.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        summaryData.push({
          project: {
            id: project.id,
            name: project.name,
            description: project.description,
            status: project.status,
            start_date: project.start_date,
            end_date: project.end_date
          },
          budget: {
            totalBudget,
            totalSpent,
            remaining,
            executionRate,
            isOverBudget: totalSpent > totalBudget,
            warningLevel: totalSpent > totalBudget ? 'danger' : 
                         totalSpent > totalBudget * 0.8 ? 'warning' : 'normal'
          },
          lastReport: latestReport ? {
            year: latestReport.report_year,
            month: latestReport.report_month,
            totalActual: latestReport.total_actual,
            variance: latestReport.variance,
            createdAt: latestReport.created_at
          } : null,
          itemCount: budgetItems?.length || 0,
          lastUpdated: new Date().toISOString()
        });
      }

      return { success: true, data: summaryData };
    } catch (error: any) {
      return { success: false, error: handleSupabaseError(error) };
    }
  }

  // 計算月度趨勢數據
  private calculateMonthlyTrends(budgetItems: any[]): any[] {
    const monthlyData: { [key: string]: number } = {};

    // 收集所有月度支出數據
    budgetItems.forEach(item => {
      item.monthly_report_expenses?.forEach((expense: any) => {
        const date = new Date(expense.created_at);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = 0;
        }
        monthlyData[monthKey] += expense.actual_amount;
      });
    });

    // 獲取所有年份，找到數據範圍
    const allYears = Object.keys(monthlyData).map(key => parseInt(key.split('-')[0]));
    const minYear = allYears.length > 0 ? Math.min(...allYears) : new Date().getFullYear();
    const maxYear = allYears.length > 0 ? Math.max(...allYears) : new Date().getFullYear();
    
    // 生成完整的月度數據（從最小年份的1月到最大年份的12月）
    const trends: any[] = [];
    for (let year = minYear; year <= maxYear; year++) {
      for (let month = 1; month <= 12; month++) {
        const monthKey = `${year}-${String(month).padStart(2, '0')}`;
        const amount = monthlyData[monthKey] || 0;
        
        trends.push({
          month: monthKey,
          amount: amount,
          displayMonth: `${year}年${month}月`,
          monthName: `${month}月`,
          year: year
        });
      }
    }

    // 計算累計數據
    let cumulativeAmount = 0;
    return trends.map(trend => {
      cumulativeAmount += trend.amount;
      return {
        ...trend,
        cumulativeAmount: cumulativeAmount
      };
    });
  }
}

// 導出服務實例
export const supabaseService = new SupabaseService();