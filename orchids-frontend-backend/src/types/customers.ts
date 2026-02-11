/**
 * 客戶管理系統型別定義
 */

export interface CustomerCategory {
  id: string;
  category_name: string;
  discount_percentage: number | null;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  customer_code: string;
  company_name: string;
  contact_name: string | null;
  phone: string | null;
  mobile: string | null;
  fax: string | null;
  email: string | null;
  
  // 公司地址
  company_address: string | null;
  company_city: string | null;
  company_district: string | null;
  company_zip_code: string | null;
  
  // 送貨地址
  delivery_address: string | null;
  delivery_city: string | null;
  delivery_district: string | null;
  delivery_zip_code: string | null;
  
  // 發票地址
  invoice_address: string | null;
  invoice_city: string | null;
  invoice_district: string | null;
  invoice_zip_code: string | null;
  
  // 商業資訊
  tax_id: string | null;
  invoice_type: 'B2B' | 'B2C' | 'None' | null;
  invoice_title: string | null;
  payment_due_day: string | null;
  shipping_method: string | null;
  
  // 定價與類別
  price_level: string | null;
  category_id: string | null;
  category?: CustomerCategory;
  
  // 其他資訊
  website_url: string | null;
  notes: string | null;
  status: 'active' | 'suspended' | 'inactive';
  
  created_at: string;
  updated_at: string;
}

export interface CustomerContact {
  id: string;
  customer_id: string;
  contact_name: string;
  title: string | null;
  department: string | null;
  phone: string | null;
  mobile: string | null;
  email: string | null;
  is_primary: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaiwanPostalCode {
  id: string;
  city: string;
  district: string;
  zip_code: string;
  created_at: string;
}

export interface CustomerFormData {
  customer_code: string;
  company_name: string;
  contact_name?: string;
  phone?: string;
  mobile?: string;
  fax?: string;
  email?: string;
  
  company_address?: string;
  company_city?: string;
  company_district?: string;
  company_zip_code?: string;
  
  delivery_address?: string;
  delivery_city?: string;
  delivery_district?: string;
  delivery_zip_code?: string;
  
  invoice_address?: string;
  invoice_city?: string;
  invoice_district?: string;
  invoice_zip_code?: string;
  
  tax_id?: string;
  invoice_type?: 'B2B' | 'B2C' | 'None' | null;
  invoice_title?: string;
  payment_due_day?: string;
  shipping_method?: string;
  
  price_level?: string;
  category_id?: string;
  
  website_url?: string;
  notes?: string;
  status: 'active' | 'suspended' | 'inactive';
}

export interface CustomerListFilters {
  search?: string;
  category_id?: string;
  status?: 'active' | 'suspended' | 'inactive';
  invoice_type?: 'B2B' | 'B2C' | 'None';
}
