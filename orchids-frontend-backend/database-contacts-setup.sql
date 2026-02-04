-- 聯絡人管理系統資料庫初始化腳本
-- 建立客戶、員工和聯絡人相關表格

-- 1. 建立 customers 表
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_code TEXT UNIQUE NOT NULL,
  company_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  address TEXT,
  city TEXT,
  postal_code TEXT,
  country TEXT DEFAULT '台灣',
  business_type TEXT,
  tax_id TEXT,
  notes TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'potential')),
  source TEXT, -- 客戶來源
  assigned_to TEXT, -- 負責員工
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. 建立 employees 表
CREATE TABLE IF NOT EXISTS employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_code TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  address TEXT,
  city TEXT,
  postal_code TEXT,
  country TEXT DEFAULT '台灣',
  department TEXT,
  position TEXT,
  hire_date DATE,
  salary DECIMAL(10,2),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'on_leave')),
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. 建立 contact_interactions 表（聯絡記錄）
CREATE TABLE IF NOT EXISTS contact_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_type TEXT NOT NULL CHECK (contact_type IN ('customer', 'employee')),
  contact_id UUID NOT NULL,
  interaction_type TEXT NOT NULL, -- 'call', 'email', 'meeting', 'visit', 'order', 'complaint'
  subject TEXT NOT NULL,
  description TEXT,
  interaction_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  follow_up_date TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'completed' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  created_by TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. 建立 customer_orders 表（客戶訂單）
CREATE TABLE IF NOT EXISTS customer_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  order_number TEXT UNIQUE NOT NULL,
  order_date DATE NOT NULL,
  total_amount DECIMAL(12,2) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'partial', 'paid', 'overdue')),
  payment_method TEXT,
  delivery_date DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 建立索引以提升查詢效能
CREATE INDEX IF NOT EXISTS idx_customers_code ON customers(customer_code);
CREATE INDEX IF NOT EXISTS idx_customers_company ON customers(company_name);
CREATE INDEX IF NOT EXISTS idx_customers_contact ON customers(contact_name);
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
CREATE INDEX IF NOT EXISTS idx_customers_status ON customers(status);
CREATE INDEX IF NOT EXISTS idx_employees_code ON employees(employee_code);
CREATE INDEX IF NOT EXISTS idx_employees_name ON employees(first_name, last_name);
CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);
CREATE INDEX IF NOT EXISTS idx_employees_department ON employees(department);
CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);
CREATE INDEX IF NOT EXISTS idx_interactions_contact ON contact_interactions(contact_type, contact_id);
CREATE INDEX IF NOT EXISTS idx_interactions_date ON contact_interactions(interaction_date);
CREATE INDEX IF NOT EXISTS idx_interactions_type ON contact_interactions(interaction_type);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON customer_orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_date ON customer_orders(order_date);
CREATE INDEX IF NOT EXISTS idx_orders_status ON customer_orders(status);

-- 啟用 Row Level Security (RLS)
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_orders ENABLE ROW LEVEL SECURITY;

-- 建立 RLS 政策（允許所有人讀取，管理員可寫入）
CREATE POLICY "Anyone can view customers" ON customers FOR SELECT USING (true);
CREATE POLICY "Anyone can view employees" ON employees FOR SELECT USING (true);
CREATE POLICY "Anyone can view contact_interactions" ON contact_interactions FOR SELECT USING (true);
CREATE POLICY "Anyone can view customer_orders" ON customer_orders FOR SELECT USING (true);

-- 管理員權限政策
CREATE POLICY "Service role can insert customers" ON customers FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can update customers" ON customers FOR UPDATE USING (true);
CREATE POLICY "Service role can delete customers" ON customers FOR DELETE USING (true);

CREATE POLICY "Service role can insert employees" ON employees FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can update employees" ON employees FOR UPDATE USING (true);
CREATE POLICY "Service role can delete employees" ON employees FOR DELETE USING (true);

CREATE POLICY "Service role can insert contact_interactions" ON contact_interactions FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can update contact_interactions" ON contact_interactions FOR UPDATE USING (true);
CREATE POLICY "Service role can delete contact_interactions" ON contact_interactions FOR DELETE USING (true);

CREATE POLICY "Service role can insert customer_orders" ON customer_orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can update customer_orders" ON customer_orders FOR UPDATE USING (true);
CREATE POLICY "Service role can delete customer_orders" ON customer_orders FOR DELETE USING (true);

-- 建立觸發器來自動更新 updated_at 欄位
CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employees_updated_at BEFORE UPDATE ON employees
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contact_interactions_updated_at BEFORE UPDATE ON contact_interactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customer_orders_updated_at BEFORE UPDATE ON customer_orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 建立視圖來方便查詢統一聯絡人列表
CREATE OR REPLACE VIEW unified_contacts AS
SELECT 
    id,
    type,
    code,
    name,
    email,
    phone,
    address,
    city,
    status,
    created_at,
    updated_at
FROM (
    SELECT 
        id,
        'customer' as type,
        customer_code as code,
        contact_name as name,
        email,
        phone,
        address,
        city,
        status,
        created_at,
        updated_at
    FROM customers
    UNION ALL
    SELECT 
        id,
        'employee' as type,
        employee_code as code,
        CONCAT(first_name, ' ', last_name) as name,
        email,
        phone,
        address,
        city,
        status,
        created_at,
        updated_at
    FROM employees
) unified;

-- 建立聯絡人統計視圖
CREATE OR REPLACE VIEW contact_stats AS
SELECT 
    type,
    status,
    COUNT(*) as count
FROM unified_contacts
GROUP BY type, status
ORDER BY type, status;

-- 插入範例數據
-- 客戶範例資料
INSERT INTO customers (customer_code, company_name, contact_name, phone, email, address, city, business_type, status, source, assigned_to) VALUES 
('CUST001', '台灣科技有限公司', '王小明', '02-1234-5678', 'wang@example.com', '台北市信義區信義路五段123號', '台北市', '科技業', 'active', '網站', 'EMP001'),
('CUST002', '綠能股份有限公司', '李小華', '04-2345-6789', 'lee@greenenergy.com', '台中市西屯區台灣大道一段456號', '台中市', '綠能', 'active', '推薦', 'EMP002'),
('CUST003', '創新食品有限公司', '陳大偉', '07-3456-7890', 'chen@innovativefood.com', '高雄市前鎮區中山四路789號', '高雄市', '食品業', 'potential', '展會', 'EMP003')
ON CONFLICT (customer_code) DO NOTHING;

-- 員工範例資料
INSERT INTO employees (employee_code, first_name, last_name, phone, email, department, position, hire_date, salary, status) VALUES 
('EMP001', '張', '三', '0912-345-678', 'zhang.san@company.com', '業務部', '業務經理', '2023-01-15', 65000.00, 'active'),
('EMP002', '李', '四', '0987-654-321', 'li.si@company.com', '技術部', '系統分析師', '2023-03-20', 75000.00, 'active'),
('EMP003', '王', '五', '0956-789-012', 'wang.wu@company.com', '客服部', '客服專員', '2023-06-01', 45000.00, 'active'),
('EMP004', '陳', '六', '0923-456-789', 'chen.liu@company.com', '業務部', '業務專員', '2024-01-10', 55000.00, 'active')
ON CONFLICT (employee_code) DO NOTHING;

-- 聯絡記錄範例資料
INSERT INTO contact_interactions (contact_type, contact_id, interaction_type, subject, description, created_by) VALUES 
('customer', (SELECT id FROM customers WHERE customer_code = 'CUST001'), 'call', '產品諮詢', '客戶詢問新產品功能', 'EMP001'),
('customer', (SELECT id FROM customers WHERE customer_code = 'CUST002'), 'email', '合約確認', '確認綠能項目合約細節', 'EMP002'),
('employee', (SELECT id FROM employees WHERE employee_code = 'EMP001'), 'meeting', '績效評估', '季度績效檢討會議', '主管'),
('customer', (SELECT id FROM customers WHERE customer_code = 'CUST003'), 'visit', '產品展示', '前往客戶公司進行產品展示', 'EMP003')
ON CONFLICT DO NOTHING;

-- 客戶訂單範例資料
INSERT INTO customer_orders (customer_id, order_number, order_date, total_amount, status, payment_status, delivery_date) VALUES 
((SELECT id FROM customers WHERE customer_code = 'CUST001'), 'ORD001', '2024-01-15', 150000.00, 'delivered', 'paid', '2024-01-20'),
((SELECT id FROM customers WHERE customer_code = 'CUST002'), 'ORD002', '2024-02-01', 300000.00, 'processing', 'partial', '2024-02-15'),
((SELECT id FROM customers WHERE customer_code = 'CUST003'), 'ORD003', '2024-02-10', 75000.00, 'confirmed', 'pending', '2024-02-25')
ON CONFLICT (order_number) DO NOTHING;

COMMIT;
