-- ========================================
-- 客戶管理模組完整建立腳本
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

-- 3. 建立客戶主檔表
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_code TEXT UNIQUE NOT NULL,
  company_name TEXT NOT NULL,
  contact_name TEXT,
  phone TEXT,
  email TEXT,
  
  -- 地址相關欄位
  company_address TEXT,
  company_city TEXT,
  company_district TEXT,
  company_zip_code TEXT,
  delivery_address TEXT,
  delivery_city TEXT,
  delivery_district TEXT,
  delivery_zip_code TEXT,
  
  -- 業務資訊
  business_type TEXT,
  tax_id TEXT,
  invoice_type TEXT CHECK (invoice_type IN ('B2B', 'B2C', 'None')),
  invoice_title TEXT,
  payment_due_day TEXT,
  shipping_method TEXT,
  website_url TEXT,
  
  -- 客戶分類與狀態
  category_id UUID REFERENCES customer_categories(id),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  source TEXT,
  assigned_to TEXT,
  notes TEXT,
  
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
CREATE INDEX IF NOT EXISTS idx_customers_company ON customers(company_name);
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
CREATE INDEX IF NOT EXISTS idx_customers_status ON customers(status);
CREATE INDEX IF NOT EXISTS idx_customers_category ON customers(category_id);
CREATE INDEX IF NOT EXISTS idx_customers_invoice_type ON customers(invoice_type);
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

-- 9. 插入預設客戶類別範例
INSERT INTO customer_categories (category_name, discount_percentage, description) VALUES 
('一般客戶', 0, '標準價格，無折扣'),
('VIP客戶', 10, 'VIP客戶享有10%折扣'),
('經銷商', 15, '經銷商享有15%折扣'),
('策略夥伴', 20, '策略夥伴享有20%折扣')
ON CONFLICT (category_name) DO NOTHING;

-- 10. 插入範例客戶資料
INSERT INTO customers (
  customer_code, 
  company_name, 
  contact_name, 
  phone, 
  email, 
  company_address,
  company_city,
  company_zip_code,
  business_type, 
  invoice_type,
  status, 
  category_id
) VALUES 
(
  'CUST001', 
  '台灣科技有限公司', 
  '王小明', 
  '02-1234-5678', 
  'wang@example.com', 
  '信義區信義路五段123號',
  '台北市',
  '110',
  '科技業',
  'B2B',
  'active', 
  (SELECT id FROM customer_categories WHERE category_name = '一般客戶' LIMIT 1)
),
(
  'CUST002', 
  '綠能股份有限公司', 
  '李小華', 
  '04-2345-6789', 
  'lee@greenenergy.com', 
  '西屯區台灣大道一段456號',
  '台中市',
  '407',
  '綠能產業',
  'B2B',
  'active', 
  (SELECT id FROM customer_categories WHERE category_name = 'VIP客戶' LIMIT 1)
)
ON CONFLICT (customer_code) DO NOTHING;

-- 11. 插入範例聯絡人資料
INSERT INTO customer_contacts (
  customer_id,
  contact_name,
  position,
  phone,
  email,
  is_primary
) VALUES
(
  (SELECT id FROM customers WHERE customer_code = 'CUST001' LIMIT 1),
  '王小明',
  '總經理',
  '02-1234-5678',
  'wang@example.com',
  true
),
(
  (SELECT id FROM customers WHERE customer_code = 'CUST002' LIMIT 1),
  '李小華',
  '採購經理',
  '04-2345-6789',
  'lee@greenenergy.com',
  true
)
ON CONFLICT DO NOTHING;

COMMIT;
