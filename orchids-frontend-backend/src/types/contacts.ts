// 聯絡人管理系統相關類型定義

export interface Customer {
  id: string;
  customer_code: string;
  company_name: string;
  contact_name: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  country?: string;
  business_type?: string;
  tax_id?: string;
  notes?: string;
  status: 'active' | 'inactive' | 'potential';
  source?: string;
  assigned_to?: string;
  created_at: string;
  updated_at: string;
}

export interface CustomerInsert {
  customer_code: string;
  company_name: string;
  contact_name: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  country?: string;
  business_type?: string;
  tax_id?: string;
  notes?: string;
  status?: 'active' | 'inactive' | 'potential';
  source?: string;
  assigned_to?: string;
}

export interface CustomerUpdate {
  customer_code?: string;
  company_name?: string;
  contact_name?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  country?: string;
  business_type?: string;
  tax_id?: string;
  notes?: string;
  status?: 'active' | 'inactive' | 'potential';
  source?: string;
  assigned_to?: string;
  updated_at?: string;
}

export interface Employee {
  id: string;
  employee_code: string;
  first_name: string;
  last_name: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  country?: string;
  department?: string;
  position?: string;
  hire_date?: string;
  salary?: number;
  status: 'active' | 'inactive' | 'on_leave';
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface EmployeeInsert {
  employee_code: string;
  first_name: string;
  last_name: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  country?: string;
  department?: string;
  position?: string;
  hire_date?: string;
  salary?: number;
  status?: 'active' | 'inactive' | 'on_leave';
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
}

export interface EmployeeUpdate {
  employee_code?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  country?: string;
  department?: string;
  position?: string;
  hire_date?: string;
  salary?: number;
  status?: 'active' | 'inactive' | 'on_leave';
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
  updated_at?: string;
}

export interface ContactInteraction {
  id: string;
  contact_type: 'customer' | 'employee';
  contact_id: string;
  interaction_type: string; // 'call', 'email', 'meeting', 'visit', 'order', 'complaint'
  subject: string;
  description?: string;
  interaction_date: string;
  follow_up_date?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface ContactInteractionInsert {
  contact_type: 'customer' | 'employee';
  contact_id: string;
  interaction_type: string;
  subject: string;
  description?: string;
  interaction_date?: string;
  follow_up_date?: string;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  created_by?: string;
}

export interface ContactInteractionUpdate {
  interaction_type?: string;
  subject?: string;
  description?: string;
  interaction_date?: string;
  follow_up_date?: string;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  updated_at?: string;
}

export interface CustomerOrder {
  id: string;
  customer_id: string;
  order_number: string;
  order_date: string;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  payment_status: 'pending' | 'partial' | 'paid' | 'overdue';
  payment_method?: string;
  delivery_date?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface CustomerOrderInsert {
  customer_id: string;
  order_number: string;
  order_date: string;
  total_amount: number;
  status?: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  payment_status?: 'pending' | 'partial' | 'paid' | 'overdue';
  payment_method?: string;
  delivery_date?: string;
  notes?: string;
}

export interface CustomerOrderUpdate {
  customer_id?: string;
  order_number?: string;
  order_date?: string;
  total_amount?: number;
  status?: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  payment_status?: 'pending' | 'partial' | 'paid' | 'overdue';
  payment_method?: string;
  delivery_date?: string;
  notes?: string;
  updated_at?: string;
}

// 統一聯絡人類型（客戶 + 員工）
export interface UnifiedContact {
  id: string;
  type: 'customer' | 'employee';
  code: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  status: string;
  created_at: string;
  updated_at: string;
  // 客戶專屬欄位
  company_name?: string;
  business_type?: string;
  source?: string;
  assigned_to?: string;
  // 員工專屬欄位
  first_name?: string;
  last_name?: string;
  department?: string;
  position?: string;
  hire_date?: string;
  salary?: number;
}

// 聯絡人統計
export interface ContactStats {
  type: 'customer' | 'employee';
  status: string;
  count: number;
}

// 聯絡人搜尋和篩選選項
export interface ContactSearchOptions {
  search?: string; // 搜尋關鍵字（姓名、電話、Email）
  type?: 'all' | 'customer' | 'employee';
  status?: string;
  department?: string; // 員工部門篩選
  business_type?: string; // 客戶業務類型篩選
  city?: string;
  sortBy?: 'name' | 'created_at' | 'updated_at' | 'code';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

// 聯絡人詳情資訊
export interface ContactDetail {
  contact: UnifiedContact;
  interactions: ContactInteraction[];
  orders?: CustomerOrder[]; // 僅客戶有訂單
  stats: {
    totalInteractions: number;
    recentInteraction?: string;
    // 客戶專屬統計
    totalOrders?: number;
    totalOrderAmount?: number;
    pendingOrders?: number;
    // 員工專屬統計
    yearsOfService?: number;
  };
}

// API 響應類型
export interface ContactsApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  count?: number;
  hasMore?: boolean;
}

// 分頁響應
export interface PaginatedContactsResponse<T> {
  data: T[];
  count: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// 聯絡人類型（用於下拉選單等）
export interface ContactOption {
  value: string;
  label: string;
  type: 'customer' | 'employee';
  status: string;
}
