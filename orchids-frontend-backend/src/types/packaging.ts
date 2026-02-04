// 农产品分装作业记录系统相关类型定义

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

export interface PackagingRecordSummary {
  id: string;
  batch_number: string;
  product_name: string;
  record_date: string;
  status: 'pending' | 'completed' | 'cancelled';
  producer_name?: string;
  producer_company?: string;
  inspector_name?: string;
  recorder_name?: string;
  finished_packs?: number;
  finished_kg?: number;
  material_kg?: number;
  waste_kg?: number;
  bags_issued?: number;
  bags_used?: number;
  bags_damaged?: number;
  labels_used?: number;
  handling?: string;
  created_at: string;
  updated_at: string;
}

export interface PackagingRecordDetail {
  record: PackagingRecord;
  producer?: {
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
  recorder?: {
    id: string;
    name: string;
    department?: string;
    position?: string;
  };
  logs?: PackagingLog[];
  stats?: {
    totalFinished: number;
    totalMaterial: number;
    totalWaste: number;
    bagUtilizationRate: number;
    labelUtilizationRate: number;
    lastUpdated: string;
  };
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

export interface PackagingStats {
  month: string;
  product_name: string;
  record_count: number;
  total_finished_kg: number;
  total_material_kg: number;
  total_waste_kg: number;
  total_bags_used: number;
  total_labels_used: number;
  avg_finished_kg: number;
}

export interface PackagingSearchOptions {
  search?: string;
  product_name?: string;
  producer_id?: string;
  inspector_id?: string;
  recorder_id?: string;
  status?: string;
  date_from?: string;
  date_to?: string;
  batch_number?: string;
  handling?: string;
  sortBy?: 'record_date' | 'created_at' | 'updated_at' | 'batch_number' | 'product_name';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface PaginatedPackagingResponse<T> {
  data: T[];
  count: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// 简化的客户和员工类型（从现有系统复用）
export interface Customer {
  id: string;
  contact_name: string;
  company_name?: string;
  phone?: string;
  email?: string;
}

export interface Employee {
  id: string;
  first_name: string;
  last_name: string;
  department?: string;
  position?: string;
}

// 包装袋和标签统计类型
export interface BagStatistics {
  totalIssued: number;
  totalUsed: number;
  totalDamaged: number;
  utilizationRate: number;
  wasteRate: number;
}

export interface LabelStatistics {
  totalUsed: number;
  perPackAverage: number;
}

// 处理方式统计
export interface HandlingStatistics {
  '無': number;
  '再入庫': number;
  '其他': number;
}

// 产量统计
export interface ProductionStatistics {
  totalMaterial: number;
  totalFinished: number;
  totalWaste: number;
  wasteRate: number;
  efficiency: number;
}

// 验证类型
export interface PackagingValidation {
  isValid: boolean;
  errors: Record<string, string>;
}

// 计算字段接口
export interface CalculatedFields {
  balance_kg: number;
  bagUtilizationRate: number;
  labelUtilizationRate: number;
  wasteRate: number;
  efficiency: number;
}

// 导出类型
export interface ExportPackagingData {
  records: PackagingRecordSummary[];
  stats: PackagingStats[];
  generatedAt: string;
  filters: PackagingSearchOptions;
}

// 批量操作类型
export interface BatchPackagingOperation {
  operation: 'update_status' | 'update_handling' | 'delete';
  recordIds: string[];
  data?: Partial<PackagingRecordUpdate>;
}
