// Supabase 數據庫類型定義
// 這些類型與您的 Supabase 項目中的表結構對應

export interface CarouselSlide {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  link_url: string | null;
  sort_order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

// MOC 專案管理系統相關類型
export interface Project {
  id: string;
  name: string;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  status: 'active' | 'completed' | 'suspended';
  total_budget: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectInsert {
  name: string;
  description?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  status?: 'active' | 'completed' | 'suspended';
  total_budget?: number;
}

export interface ProjectUpdate {
  name?: string;
  description?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  status?: 'active' | 'completed' | 'suspended';
  total_budget?: number;
  updated_at?: string;
}

export interface BudgetItem {
  id: string;
  project_id: string;
  category: '人事費' | '業務費' | '雜支';
  item_name: string;
  quantity: number;
  unit: string;
  unit_price: number;
  total_price: number; // 計算欄位：quantity * unit_price
  description: string | null;
  spent_amount: number;
  guidance_record_id?: string | null; // 輔導記錄ID（預留功能）
  created_at: string;
  updated_at: string;
}

export interface BudgetItemInsert {
  project_id: string;
  category: '人事費' | '業務費' | '雜支';
  item_name: string;
  quantity?: number;
  unit?: string;
  unit_price: number;
  description?: string | null;
  guidance_record_id?: string | null;
}

export interface BudgetItemUpdate {
  project_id?: string;
  category?: '人事費' | '業務費' | '業務費' | '雜支';
  item_name?: string;
  quantity?: number;
  unit?: string;
  unit_price?: number;
  description?: string | null;
  guidance_record_id?: string | null;
  updated_at?: string;
}

export interface MonthlyReport {
  id: string;
  project_id: string;
  year: number;
  month: number;
  report_date: string;
  guidance_record_id?: string | null; // 輔導記錄ID（預留功能）
  created_at: string;
  updated_at: string;
}

export interface MonthlyReportInsert {
  project_id: string;
  year: number;
  month: number;
  report_date: string;
  guidance_record_id?: string | null;
}

export interface MonthlyReportUpdate {
  project_id?: string;
  year?: number;
  month?: number;
  report_date?: string;
  guidance_record_id?: string | null;
  updated_at?: string;
}

export interface MonthlyReportExpense {
  id: string;
  report_id: string;
  budget_item_id: string | null;
  category: '人事費' | '業務費' | '雜支';
  item_name: string;
  quantity: number;
  unit: string;
  unit_price: number;
  total_price: number; // 計算欄位：quantity * unit_price
  description: string | null;
  actual_amount: number;
  variance: number; // 計算欄位：total_price - actual_amount
  guidance_record_id?: string | null; // 輔導記錄ID（預留功能）
  created_at: string;
  updated_at: string;
}

export interface MonthlyReportExpenseInsert {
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
}

export interface MonthlyReportExpenseUpdate {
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
  updated_at?: string;
}

export interface CarouselSlideInsert {
  title: string;
  description?: string | null;
  image_url?: string | null;
  link_url?: string | null;
  sort_order?: number;
  active?: boolean;
}

export interface CarouselSlideUpdate {
  id?: string;
  title?: string;
  description?: string | null;
  image_url?: string | null;
  link_url?: string | null;
  sort_order?: number;
  active?: boolean;
  created_at?: string;
  updated_at?: string;
}

// API 響應類型
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  count?: number;
}

// 分頁類型
export interface PaginationOptions {
  page?: number;
  limit?: number;
  offset?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// 錯誤類型
export interface SupabaseError {
  message: string;
  details?: string;
  hint?: string;
  code?: string;
}

// 用戶認證相關類型
export interface User {
  id: string;
  email: string;
  user_metadata?: Record<string, any>;
  app_metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface AuthSession {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  expires_at: number;
  token_type: string;
  user: User;
}

// 文件存儲相關類型
export interface StorageFile {
  id: string;
  name: string;
  bucket_id: string;
  owner_id: string | null;
  created_at: string;
  updated_at: string;
  last_accessed_at: string | null;
  metadata: Record<string, any>;
}

export interface StorageUploadOptions {
  cacheControl?: string;
  contentType?: string;
  upsert?: boolean;
}

// 數據庫操作結果類型
export interface DatabaseOperationResult<T> {
  success: boolean;
  data?: T;
  error?: string;
  errorCode?: string;
}

// 實時訂閱類型
export interface RealtimeEvent {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
  new?: Record<string, any>;
  old?: Record<string, any>;
  table: string;
  schema: string;
}

// 配置類型
export interface SupabaseConfig {
  url: string;
  anonKey: string;
  serviceRoleKey?: string;
  databaseUrl?: string;
}

// 查詢構建器類型
export interface QueryOptions {
  select?: string;
  filter?: Record<string, any>;
  order?: {
    column: string;
    ascending?: boolean;
  };
  range?: {
    from: number;
    to: number;
  };
  limit?: number;
}

// RLS 政策類型
export interface RLSPolicy {
  name: string;
  table: string;
  operation: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE';
  definition: string;
  check?: string;
}

// 統計和監控類型
export interface DatabaseStats {
  totalTables: number;
  totalRows: number;
  storageUsed: number;
  bandwidthUsed: number;
  activeConnections: number;
}

// 備份和恢復類型
export interface BackupOptions {
  includeData: boolean;
  includeSchema: boolean;
  includeFunctions: boolean;
  includeTriggers: boolean;
}

export interface BackupResult {
  success: boolean;
  backupId: string;
  downloadUrl?: string;
  error?: string;
}

// 日誌類型
export interface DatabaseLog {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR';
  message: string;
  details?: Record<string, any>;
  userId?: string;
  table?: string;
}

// 導出所有類型
export type DatabaseTypes = {
  carousel_slides: {
    Row: CarouselSlide;
    Insert: CarouselSlideInsert;
    Update: CarouselSlideUpdate;
  };
}

// 預算執行報表相關類型
export interface BudgetExecutionSummary {
  project: {
    id: string;
    name: string;
    description: string | null;
    status: string;
    start_date: string | null;
    end_date: string | null;
  };
  budget: {
    totalBudget: number;
    totalSpent: number;
    remaining: number;
    executionRate: number;
    isOverBudget: boolean;
    warningLevel: 'normal' | 'warning' | 'danger';
  };
  lastReport: {
    year: number;
    month: number;
    totalActual: number;
    variance: number;
    createdAt: string;
  } | null;
  itemCount: number;
  lastUpdated: string;
}

export interface BudgetExecutionReport {
  project: Database['public']['Tables']['projects']['Row'];
  summary: {
    totalBudget: number;
    totalSpent: number;
    remaining: number;
    executionRate: number;
    isOverBudget: boolean;
    warningLevel: 'normal' | 'warning' | 'danger';
  };
  categoryStats: Array<{
    category: string;
    budget: number;
    spent: number;
    remaining: number;
    executionRate: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    amount: number;
    cumulativeAmount: number;
    displayMonth: string;
  }>;
  overBudgetItems: Array<{
    id: string;
    category: string;
    item_name: string;
    total_price: number;
    spent_amount: number;
    overBudgetAmount: number;
    overBudgetRate: number;
  }>;
  lastUpdated: string;
}

export interface MonthlyTrend {
  month: string;
  amount: number;
  cumulativeAmount: number;
  displayMonth: string;
};

// 土地管理系統相關類型
export interface Product {
  id: string;
  product_name: string;
  product_code?: string;
  description?: string;
  category?: string;
  created_at: string;
  updated_at: string;
}

export interface ProductInsert {
  product_name: string;
  product_code?: string;
  description?: string;
  category?: string;
}

export interface ProductUpdate {
  product_name?: string;
  product_code?: string;
  description?: string;
  category?: string;
  updated_at?: string;
}

export interface Land {
  id: string;
  land_code: string;
  land_area: number;
  location: string;
  operator_name: string;
  operator_id?: string;
  owner_name?: string;
  owner_id_number?: string;
  same_as_operator: boolean;
  sub_parcel_no?: string;
  block_no?: string;
  first_registration_date?: string;
  expiration_date?: string;
  certification_type?: string;
  products: string[];
  friendly_farming_status?: string;
  last_inspection_date?: string;
  next_inspection_date?: string;
  created_at: string;
  updated_at: string;
}

export interface LandInsert {
  land_code: string;
  land_area: number;
  location: string;
  operator_name: string;
  operator_id?: string;
  owner_name?: string;
  owner_id_number?: string;
  same_as_operator?: boolean;
  sub_parcel_no?: string;
  block_no?: string;
  first_registration_date?: string;
  expiration_date?: string;
  certification_type?: string;
  products?: string[];
  friendly_farming_status?: string;
  last_inspection_date?: string;
  next_inspection_date?: string;
}

export interface LandUpdate {
  land_code?: string;
  land_area?: number;
  location?: string;
  operator_name?: string;
  operator_id?: string;
  owner_name?: string;
  owner_id_number?: string;
  same_as_operator?: boolean;
  sub_parcel_no?: string;
  block_no?: string;
  first_registration_date?: string;
  expiration_date?: string;
  certification_type?: string;
  products?: string[];
  friendly_farming_status?: string;
  last_inspection_date?: string;
  next_inspection_date?: string;
  updated_at?: string;
}

export interface LandApplication {
  id: string;
  land_id: string;
  cert_type: '有機' | '有機轉型' | '友善耕作';
  application_year?: number;
  start_date?: string;
  end_date?: string;
  months_count?: number; // 計算欄位
  created_at: string;
}

export interface LandApplicationInsert {
  land_id: string;
  cert_type: '有機' | '有機轉型' | '友善耕作';
  application_year?: number;
  start_date?: string;
  end_date?: string;
}

export interface LandApplicationUpdate {
  cert_type?: '有機' | '有機轉型' | '友善耕作';
  application_year?: number;
  start_date?: string;
  end_date?: string;
}

export interface LandChangeLog {
  id: string;
  land_id: string;
  field_name: string;
  old_value?: string;
  new_value?: string;
  changed_by?: string;
  changed_at: string;
}

export interface LandChangeLogInsert {
  land_id: string;
  field_name: string;
  old_value?: string;
  new_value?: string;
  changed_by?: string;
}

export interface LandSummary {
  id: string;
  land_code: string;
  land_area: number;
  location: string;
  operator_name: string;
  owner_name?: string;
  certification_type?: string;
  friendly_farming_status?: string;
  expiration_date?: string;
  products: string[];
  application_count: number;
  latest_application_year?: number;
  total_months?: number;
}

export interface ApplicationSummary {
  land_id: string;
  land_code: string;
  operator_name: string;
  cert_type: '有機' | '有機轉型' | '友善耕作';
  application_year?: number;
  start_date?: string;
  end_date?: string;
  months_count?: number;
  year_rank: number;
}

// 田间访视记录系统相关类型
export interface FieldVisit {
  id: string;
  visit_date: string;
  farmer_id?: string;
  location?: string;
  crop_status?: string;
  notes?: string;
  photos?: string[];
  inspector_id?: string;
  inspector_signature?: string;
  status: 'pending' | 'completed' | 'cancelled';
  weather_conditions?: string;
  soil_condition?: string;
  pest_disease_observed?: string;
  growth_stage?: string;
  recommendations?: string;
  next_visit_date?: string;
  created_at: string;
  updated_at: string;
}

export interface FieldVisitInsert {
  visit_date: string;
  farmer_id?: string;
  location?: string;
  crop_status?: string;
  notes?: string;
  photos?: string[];
  inspector_id?: string;
  inspector_signature?: string;
  status?: 'pending' | 'completed' | 'cancelled';
  weather_conditions?: string;
  soil_condition?: string;
  pest_disease_observed?: string;
  growth_stage?: string;
  recommendations?: string;
  next_visit_date?: string;
}

export interface FieldVisitUpdate {
  visit_date?: string;
  farmer_id?: string;
  location?: string;
  crop_status?: string;
  notes?: string;
  photos?: string[];
  inspector_id?: string;
  inspector_signature?: string;
  status?: 'pending' | 'completed' | 'cancelled';
  weather_conditions?: string;
  soil_condition?: string;
  pest_disease_observed?: string;
  growth_stage?: string;
  recommendations?: string;
  next_visit_date?: string;
  updated_at?: string;
}

export interface FieldVisitPhoto {
  id: string;
  visit_id: string;
  photo_url: string;
  photo_name?: string;
  photo_description?: string;
  photo_type?: string;
  uploaded_at: string;
}

export interface FieldVisitLog {
  id: string;
  visit_id: string;
  field_name: string;
  old_value?: string;
  new_value?: string;
  changed_by?: string;
  changed_at: string;
}

export interface FieldVisitSummary {
  id: string;
  visit_date: string;
  location?: string;
  crop_status?: string;
  status: 'pending' | 'completed' | 'cancelled';
  farmer_name?: string;
  farmer_company?: string;
  inspector_name?: string;
  inspector_department?: string;
  photo_count: number;
  created_at: string;
  updated_at: string;
}

export interface FieldVisitStats {
  month: string;
  status: string;
  visit_count: number;
  unique_farmers: number;
  unique_inspectors: number;
}

// 农产品分装作业记录系统相关类型
export interface PackagingRecord {
  id: string;
  batch_number: string;
  product_name: string;
  producer_id?: string;
  material_kg?: number;
  waste_kg?: number;
  finished_packs?: number;
  finished_kg?: number;
  balance_kg?: number;
  bag_number?: string;
  bags_issued?: number;
  bags_used?: number;
  bags_damaged?: number;
  labels_used?: number;
  handling: '無' | '再入庫' | '其他';
  handling_note?: string;
  inspector_id?: string;
  recorder_id?: string;
  record_date: string;
  status: 'pending' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
}

export interface PackagingRecordInsert {
  batch_number: string;
  product_name: string;
  producer_id?: string;
  material_kg?: number;
  waste_kg?: number;
  finished_packs?: number;
  finished_kg?: number;
  balance_kg?: number;
  bag_number?: string;
  bags_issued?: number;
  bags_used?: number;
  bags_damaged?: number;
  labels_used?: number;
  handling?: '無' | '再入庫' | '其他';
  handling_note?: string;
  inspector_id?: string;
  recorder_id?: string;
  record_date?: string;
  status?: 'pending' | 'completed' | 'cancelled';
}

export interface PackagingRecordUpdate {
  batch_number?: string;
  product_name?: string;
  producer_id?: string;
  material_kg?: number;
  waste_kg?: number;
  finished_packs?: number;
  finished_kg?: number;
  balance_kg?: number;
  bag_number?: string;
  bags_issued?: number;
  bags_used?: number;
  bags_damaged?: number;
  labels_used?: number;
  handling?: '無' | '再入庫' | '其他';
  handling_note?: string;
  inspector_id?: string;
  recorder_id?: string;
  record_date?: string;
  status?: 'pending' | 'completed' | 'cancelled';
  updated_at?: string;
}

export interface PackagingLog {
  id: string;
  record_id: string;
  field_name: string;
  old_value?: string;
  new_value?: string;
  changed_by?: string;
  changed_at: string;
}