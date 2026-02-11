-- 客戶主檔欄位更新腳本
-- 新增發票類型、結帳日、出貨方式、網址、發票抬頭等欄位
-- 並新增地址相關的郵遞區號欄位

-- 1. 為 customers 表新增欄位
ALTER TABLE customers 
ADD COLUMN IF NOT EXISTS invoice_type TEXT CHECK (invoice_type IN ('B2B', 'B2C', 'None')),
ADD COLUMN IF NOT EXISTS payment_due_day TEXT,
ADD COLUMN IF NOT EXISTS shipping_method TEXT,
ADD COLUMN IF NOT EXISTS website_url TEXT,
ADD COLUMN IF NOT EXISTS invoice_title TEXT,
ADD COLUMN IF NOT EXISTS company_address TEXT,
ADD COLUMN IF NOT EXISTS company_zip_code TEXT,
ADD COLUMN IF NOT EXISTS delivery_address TEXT,
ADD COLUMN IF NOT EXISTS delivery_zip_code TEXT;

-- 2. 更新現有的 address 欄位為 company_address（如果有資料的話）
UPDATE customers 
SET company_address = address 
WHERE company_address IS NULL AND address IS NOT NULL;

-- 3. 建立客戶類別表
CREATE TABLE IF NOT EXISTS customer_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_name TEXT UNIQUE NOT NULL,
  discount_percentage DECIMAL(5,2) DEFAULT 0 CHECK (discount_percentage >= 0 AND discount_percentage <= 100),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. 為 customers 表新增客戶類別關聯欄位
ALTER TABLE customers 
ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES customer_categories(id);

-- 5. 建立索引
CREATE INDEX IF NOT EXISTS idx_customers_category ON customers(category_id);
CREATE INDEX IF NOT EXISTS idx_customers_invoice_type ON customers(invoice_type);
CREATE INDEX IF NOT EXISTS idx_customer_categories_name ON customer_categories(category_name);

-- 6. 啟用 RLS
ALTER TABLE customer_categories ENABLE ROW LEVEL SECURITY;

-- 7. 建立 RLS 政策
CREATE POLICY "Anyone can view customer_categories" ON customer_categories FOR SELECT USING (true);
CREATE POLICY "Service role can insert customer_categories" ON customer_categories FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can update customer_categories" ON customer_categories FOR UPDATE USING (true);
CREATE POLICY "Service role can delete customer_categories" ON customer_categories FOR DELETE USING (true);

-- 8. 建立觸發器來自動更新 updated_at 欄位
CREATE TRIGGER update_customer_categories_updated_at BEFORE UPDATE ON customer_categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 9. 插入預設客戶類別範例
INSERT INTO customer_categories (category_name, discount_percentage, description) VALUES 
('一般客戶', 0, '標準價格，無折扣'),
('VIP客戶', 10, 'VIP客戶享有10%折扣'),
('經銷商', 15, '經銷商享有15%折扣'),
('策略夥伴', 20, '策略夥伴享有20%折扣')
ON CONFLICT (category_name) DO NOTHING;

COMMIT;
