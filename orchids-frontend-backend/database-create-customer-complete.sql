-- ========================================
-- 客戶管理模組完整建立腳本（基於現有資料結構）
-- ========================================

-- 1. 建立 update_updated_at_column 函數（如果不存在）
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 2. 建立客戶類別表
CREATE TABLE IF NOT EXISTS customer_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_name TEXT UNIQUE NOT NULL,
  discount_percentage DECIMAL(5,2) DEFAULT 0 CHECK (discount_percentage >= 0 AND discount_percentage <= 100),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. 建立客戶主檔表（完整版本，對應 Excel 所有欄位）
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- 基本資訊
  company TEXT DEFAULT 'A',
  customer_code TEXT UNIQUE NOT NULL,
  customer_short_name TEXT,
  customer_full_name TEXT NOT NULL,
  responsible_person TEXT,
  invoice_title TEXT,
  contact_name TEXT,
  position TEXT,
  tax_id TEXT,
  
  -- 地址相關
  zip_code TEXT,
  company_address TEXT,
  delivery_address TEXT,
  invoice_address TEXT,
  
  -- 聯絡方式
  phone TEXT,
  phone2 TEXT,
  fax TEXT,
  auction_account TEXT,
  mobile TEXT,
  email TEXT,
  website_url TEXT,
  invoice_email TEXT,
  
  -- 業務資訊
  notes TEXT,
  last_transaction_date DATE,
  accounts_receivable DECIMAL(12,2),
  payment_due_day TEXT,
  price_level TEXT,
  sales_person TEXT,
  tax_type TEXT,
  payment_method TEXT,
  customer_category TEXT,
  
  -- 保留欄位
  reserved_text1 TEXT,
  reserved_text2 TEXT,
  reserved_text3 TEXT,
  reserved_text4 TEXT,
  reserved_num1 DECIMAL(12,2),
  reserved_num2 DECIMAL(12,2),
  reserved_num3 DECIMAL(12,2),
  reserved_num4 DECIMAL(12,2),
  
  -- 額度與狀態
  password TEXT,
  bill_limit DECIMAL(12,2),
  credit_limit DECIMAL(12,2),
  modified_by TEXT,
  modified_time TIME,
  is_suspended BOOLEAN DEFAULT false,
  shipping_method TEXT,
  prepaid_amount DECIMAL(12,2),
  accumulated_points DECIMAL(12,2),
  redeemed_points DECIMAL(12,2),
  created_by TEXT,
  
  -- 其他業務欄位
  accounts_receivable_text TEXT,
  notes_receivable TEXT,
  prepaid_goods TEXT,
  consignment_warehouse TEXT,
  is_consignment_customer BOOLEAN DEFAULT false,
  invoice_format TEXT,
  parent_company_code TEXT,
  region TEXT,
  currency TEXT,
  first_transaction_date DATE,
  token TEXT,
  
  -- 新增欄位（對應需求）
  invoice_type TEXT CHECK (invoice_type IN ('B2B', 'B2C', 'None')),
  category_id UUID REFERENCES customer_categories(id),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. 建立客戶聯絡人表
CREATE TABLE IF NOT EXISTS customer_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  contact_name TEXT NOT NULL,
  position TEXT,
  phone TEXT,
  mobile TEXT,
  email TEXT,
  is_primary BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. 建立索引以提升查詢效能
CREATE INDEX IF NOT EXISTS idx_customers_code ON customers(customer_code);
CREATE INDEX IF NOT EXISTS idx_customers_company ON customers(customer_full_name);
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
CREATE INDEX IF NOT EXISTS idx_customers_status ON customers(status);
CREATE INDEX IF NOT EXISTS idx_customers_category ON customers(category_id);
CREATE INDEX IF NOT EXISTS idx_customers_invoice_type ON customers(invoice_type);
CREATE INDEX IF NOT EXISTS idx_customers_suspended ON customers(is_suspended);
CREATE INDEX IF NOT EXISTS idx_customer_categories_name ON customer_categories(category_name);
CREATE INDEX IF NOT EXISTS idx_customer_contacts_customer ON customer_contacts(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_contacts_email ON customer_contacts(email);

-- 6. 啟用 Row Level Security (RLS)
ALTER TABLE customer_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_contacts ENABLE ROW LEVEL SECURITY;

-- 7. 建立 RLS 政策（允許所有人讀取，認證用戶可寫入）
-- customer_categories 政策
CREATE POLICY "Anyone can view customer_categories" ON customer_categories FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert customer_categories" ON customer_categories FOR INSERT WITH CHECK (true);
CREATE POLICY "Authenticated users can update customer_categories" ON customer_categories FOR UPDATE USING (true);
CREATE POLICY "Authenticated users can delete customer_categories" ON customer_categories FOR DELETE USING (true);

-- customers 政策
CREATE POLICY "Anyone can view customers" ON customers FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert customers" ON customers FOR INSERT WITH CHECK (true);
CREATE POLICY "Authenticated users can update customers" ON customers FOR UPDATE USING (true);
CREATE POLICY "Authenticated users can delete customers" ON customers FOR DELETE USING (true);

-- customer_contacts 政策
CREATE POLICY "Anyone can view customer_contacts" ON customer_contacts FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert customer_contacts" ON customer_contacts FOR INSERT WITH CHECK (true);
CREATE POLICY "Authenticated users can update customer_contacts" ON customer_contacts FOR UPDATE USING (true);
CREATE POLICY "Authenticated users can delete customer_contacts" ON customer_contacts FOR DELETE USING (true);

-- 8. 建立觸發器來自動更新 updated_at 欄位
CREATE TRIGGER update_customer_categories_updated_at BEFORE UPDATE ON customer_categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customer_contacts_updated_at BEFORE UPDATE ON customer_contacts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 9. 插入預設客戶類別範例（基於 Excel 中的資料）
INSERT INTO customer_categories (category_name, discount_percentage, description) VALUES 
('個人', 0, '個人客戶'),
('一般客戶', 0, '標準價格，無折扣'),
('VIP客戶', 10, 'VIP客戶享有10%折扣'),
('經銷商', 15, '經銷商享有15%折扣'),
('策略夥伴', 20, '策略夥伴享有20%折扣')
ON CONFLICT (category_name) DO NOTHING;

COMMIT;
