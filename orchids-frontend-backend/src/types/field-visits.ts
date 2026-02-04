// 田间访视记录系统相关类型定义

export interface FieldVisit {
  id: string;
  visit_date: string;
  farmer_id?: string;
  location?: string;
  crop_status?: string;
  notes?: string;
  photos?: string[]; // JSONB field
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
  photo_type?: string; // 'crop', 'soil', 'pest', 'overall', 'signature'
  uploaded_at: string;
}

export interface FieldVisitPhotoInsert {
  visit_id: string;
  photo_url: string;
  photo_name?: string;
  photo_description?: string;
  photo_type?: string;
}

export interface FieldVisitPhotoUpdate {
  photo_url?: string;
  photo_name?: string;
  photo_description?: string;
  photo_type?: string;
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

export interface FieldVisitLogInsert {
  visit_id: string;
  field_name: string;
  old_value?: string;
  new_value?: string;
  changed_by?: string;
}

// 田间访视记录摘要（用于列表显示）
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

// 田间访视统计
export interface FieldVisitStats {
  month: string;
  status: string;
  visit_count: number;
  unique_farmers: number;
  unique_inspectors: number;
}

// 田间访视搜索和筛选选项
export interface FieldVisitSearchOptions {
  search?: string; // 搜索关键字（地点、农户、访视员）
  farmer_id?: string; // 农户ID筛选
  inspector_id?: string; // 访视员ID筛选
  status?: 'pending' | 'completed' | 'cancelled';
  date_from?: string; // 开始日期
  date_to?: string; // 结束日期
  crop_status?: string; // 作物状态筛选
  location?: string; // 地点筛选
  sortBy?: 'visit_date' | 'created_at' | 'updated_at';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

// 田间访视详情信息
export interface FieldVisitDetail {
  visit: FieldVisit;
  farmer?: {
    id: string;
    name: string;
    company_name?: string;
    phone?: string;
    email?: string;
  };
  inspector?: {
    id: string;
    name: string;
    department?: string;
    position?: string;
  };
  photos: FieldVisitPhoto[];
  logs: FieldVisitLog[];
  stats: {
    totalPhotos: number;
    lastUpdated: string;
    daysSinceVisit: number;
  };
}

// API 响应类型
export interface FieldVisitsApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  count?: number;
  hasMore?: boolean;
}

// 分页响应
export interface PaginatedFieldVisitsResponse<T> {
  data: T[];
  count: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// 照片上传响应
export interface PhotoUploadResponse {
  success: boolean;
  photo_url?: string;
  photo_name?: string;
  error?: string;
}

// 访视记录表单数据
export interface FieldVisitFormData {
  visit_date: string;
  farmer_id: string;
  location: string;
  crop_status: string;
  notes: string;
  weather_conditions: string;
  soil_condition: string;
  pest_disease_observed: string;
  growth_stage: string;
  recommendations: string;
  next_visit_date: string;
  status: 'pending' | 'completed' | 'cancelled';
  inspector_signature?: string;
}

// 农户选项（用于下拉选单）
export interface FarmerOption {
  value: string;
  label: string;
  company_name?: string;
  phone?: string;
}

// 访视员选项
export interface InspectorOption {
  value: string;
  label: string;
  department?: string;
  position?: string;
}
