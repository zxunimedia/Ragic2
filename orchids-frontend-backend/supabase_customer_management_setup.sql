-- ========================================
-- 客戶管理模組完整建立腳本 (Supabase/PostgreSQL)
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
  invoice_address TEXT,
  
  -- 業務資訊
  business_type TEXT,
  tax_id TEXT,
  invoice_type TEXT CHECK (invoice_type IN ('B2B', 'B2C', 'None')),
  invoice_title TEXT,
  invoice_email TEXT,
  payment_due_day TEXT,
  shipping_method TEXT,
  website_url TEXT,
  
  -- 價格與財務
  price_level TEXT,
  sales_rep TEXT,
  payment_method TEXT,
  credit_limit DECIMAL(15,2) DEFAULT 0,
  accounts_receivable DECIMAL(15,2) DEFAULT 0,
  
  -- 交易記錄
  last_transaction_date DATE,
  first_transaction_date DATE,
  
  -- 客戶類別
  category_id UUID REFERENCES customer_categories(id) ON DELETE SET NULL,
  
  -- 狀態
  status TEXT CHECK (status IN ('active', 'suspended', 'inactive')) DEFAULT 'active',
  notes TEXT,
  
  -- 時間戳記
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

-- 5. 建立台灣郵遞區號表
CREATE TABLE IF NOT EXISTS taiwan_postal_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city TEXT NOT NULL,
  district TEXT NOT NULL,
  zip_code TEXT NOT NULL,
  UNIQUE(city, district)
);

-- 6. 建立索引
CREATE INDEX IF NOT EXISTS idx_customers_code ON customers(customer_code);
CREATE INDEX IF NOT EXISTS idx_customers_company_name ON customers(company_name);
CREATE INDEX IF NOT EXISTS idx_customers_category ON customers(category_id);
CREATE INDEX IF NOT EXISTS idx_customers_status ON customers(status);
CREATE INDEX IF NOT EXISTS idx_customer_contacts_customer ON customer_contacts(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_contacts_primary ON customer_contacts(is_primary);
CREATE INDEX IF NOT EXISTS idx_postal_codes_city ON taiwan_postal_codes(city);

-- 7. 建立觸發器
CREATE TRIGGER update_customer_categories_updated_at 
BEFORE UPDATE ON customer_categories
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customers_updated_at 
BEFORE UPDATE ON customers
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customer_contacts_updated_at 
BEFORE UPDATE ON customer_contacts
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 8. 啟用 RLS
ALTER TABLE customer_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE taiwan_postal_codes ENABLE ROW LEVEL SECURITY;

-- 9. 建立 RLS 政策（允許所有操作，實際應用中應根據需求調整）
CREATE POLICY "Allow all operations on customer_categories" ON customer_categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on customers" ON customers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on customer_contacts" ON customer_contacts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on taiwan_postal_codes" ON taiwan_postal_codes FOR ALL USING (true) WITH CHECK (true);

-- 10. 插入預設客戶類別
INSERT INTO customer_categories (category_name, discount_percentage, description) VALUES 
('一般客戶', 0, '標準價格，無折扣'),
('03零售', 0, '零售客戶'),
('社區型', 5, '社區型客戶享有5%折扣'),
('01買斷', 10, '買斷客戶享有10%折扣'),
('個人', 0, '個人客戶'),
('VIP客戶', 10, 'VIP客戶享有10%折扣'),
('經銷商', 15, '經銷商享有15%折扣'),
('策略夥伴', 20, '策略夥伴享有20%折扣'),
('02寄賣', 8, '寄賣客戶享有8%折扣'),
('其他', 0, '其他類型客戶')
ON CONFLICT (category_name) DO NOTHING;

-- 11. 插入台灣主要城市的郵遞區號（範例）
INSERT INTO taiwan_postal_codes (city, district, zip_code) VALUES
-- 台北市
('台北市', '中正區', '100'),
('台北市', '大同區', '103'),
('台北市', '中山區', '104'),
('台北市', '松山區', '105'),
('台北市', '大安區', '106'),
('台北市', '萬華區', '108'),
('台北市', '信義區', '110'),
('台北市', '士林區', '111'),
('台北市', '北投區', '112'),
('台北市', '內湖區', '114'),
('台北市', '南港區', '115'),
('台北市', '文山區', '116'),
-- 新北市
('新北市', '板橋區', '220'),
('新北市', '三重區', '241'),
('新北市', '中和區', '235'),
('新北市', '永和區', '234'),
('新北市', '新莊區', '242'),
('新北市', '新店區', '231'),
('新北市', '樹林區', '238'),
('新北市', '鶯歌區', '239'),
('新北市', '三峽區', '237'),
('新北市', '淡水區', '251'),
('新北市', '汐止區', '221'),
('新北市', '瑞芳區', '224'),
('新北市', '土城區', '236'),
('新北市', '蘆洲區', '247'),
('新北市', '五股區', '248'),
('新北市', '泰山區', '243'),
('新北市', '林口區', '244'),
('新北市', '深坑區', '222'),
('新北市', '石碇區', '223'),
('新北市', '坪林區', '232'),
('新北市', '三芝區', '252'),
('新北市', '石門區', '253'),
('新北市', '八里區', '249'),
('新北市', '平溪區', '226'),
('新北市', '雙溪區', '227'),
('新北市', '貢寮區', '228'),
('新北市', '金山區', '208'),
('新北市', '萬里區', '207'),
('新北市', '烏來區', '233'),
-- 桃園市
('桃園市', '桃園區', '330'),
('桃園市', '中壢區', '320'),
('桃園市', '平鎮區', '324'),
('桃園市', '八德區', '334'),
('桃園市', '楊梅區', '326'),
('桃園市', '蘆竹區', '338'),
('桃園市', '大溪區', '335'),
('桃園市', '龍潭區', '325'),
('桃園市', '龜山區', '333'),
('桃園市', '大園區', '337'),
('桃園市', '觀音區', '328'),
('桃園市', '新屋區', '327'),
('桃園市', '復興區', '336'),
-- 台中市
('台中市', '中區', '400'),
('台中市', '東區', '401'),
('台中市', '南區', '402'),
('台中市', '西區', '403'),
('台中市', '北區', '404'),
('台中市', '北屯區', '406'),
('台中市', '西屯區', '407'),
('台中市', '南屯區', '408'),
('台中市', '太平區', '411'),
('台中市', '大里區', '412'),
('台中市', '霧峰區', '413'),
('台中市', '烏日區', '414'),
('台中市', '豐原區', '420'),
('台中市', '后里區', '421'),
('台中市', '石岡區', '422'),
('台中市', '東勢區', '423'),
('台中市', '和平區', '424'),
('台中市', '新社區', '426'),
('台中市', '潭子區', '427'),
('台中市', '大雅區', '428'),
('台中市', '神岡區', '429'),
('台中市', '大肚區', '432'),
('台中市', '沙鹿區', '433'),
('台中市', '龍井區', '434'),
('台中市', '梧棲區', '435'),
('台中市', '清水區', '436'),
('台中市', '大甲區', '437'),
('台中市', '外埔區', '438'),
('台中市', '大安區', '439'),
-- 台南市
('台南市', '中西區', '700'),
('台南市', '東區', '701'),
('台南市', '南區', '702'),
('台南市', '北區', '704'),
('台南市', '安平區', '708'),
('台南市', '安南區', '709'),
('台南市', '永康區', '710'),
('台南市', '歸仁區', '711'),
('台南市', '新化區', '712'),
('台南市', '左鎮區', '713'),
('台南市', '玉井區', '714'),
('台南市', '楠西區', '715'),
('台南市', '南化區', '716'),
('台南市', '仁德區', '717'),
('台南市', '關廟區', '718'),
('台南市', '龍崎區', '719'),
('台南市', '官田區', '720'),
('台南市', '麻豆區', '721'),
('台南市', '佳里區', '722'),
('台南市', '西港區', '723'),
('台南市', '七股區', '724'),
('台南市', '將軍區', '725'),
('台南市', '學甲區', '726'),
('台南市', '北門區', '727'),
('台南市', '新營區', '730'),
('台南市', '後壁區', '731'),
('台南市', '白河區', '732'),
('台南市', '東山區', '733'),
('台南市', '六甲區', '734'),
('台南市', '下營區', '735'),
('台南市', '柳營區', '736'),
('台南市', '鹽水區', '737'),
('台南市', '善化區', '741'),
('台南市', '大內區', '742'),
('台南市', '山上區', '743'),
('台南市', '新市區', '744'),
('台南市', '安定區', '745'),
-- 高雄市
('高雄市', '新興區', '800'),
('高雄市', '前金區', '801'),
('高雄市', '苓雅區', '802'),
('高雄市', '鹽埕區', '803'),
('高雄市', '鼓山區', '804'),
('高雄市', '旗津區', '805'),
('高雄市', '前鎮區', '806'),
('高雄市', '三民區', '807'),
('高雄市', '楠梓區', '811'),
('高雄市', '小港區', '812'),
('高雄市', '左營區', '813'),
('高雄市', '仁武區', '814'),
('高雄市', '大社區', '815'),
('高雄市', '岡山區', '820'),
('高雄市', '路竹區', '821'),
('高雄市', '阿蓮區', '822'),
('高雄市', '田寮區', '823'),
('高雄市', '燕巢區', '824'),
('高雄市', '橋頭區', '825'),
('高雄市', '梓官區', '826'),
('高雄市', '彌陀區', '827'),
('高雄市', '永安區', '828'),
('高雄市', '湖內區', '829'),
('高雄市', '鳳山區', '830'),
('高雄市', '大寮區', '831'),
('高雄市', '林園區', '832'),
('高雄市', '鳥松區', '833'),
('高雄市', '大樹區', '840'),
('高雄市', '旗山區', '842'),
('高雄市', '美濃區', '843'),
('高雄市', '六龜區', '844'),
('高雄市', '內門區', '845'),
('高雄市', '杉林區', '846'),
('高雄市', '甲仙區', '847'),
('高雄市', '桃源區', '848'),
('高雄市', '那瑪夏區', '849'),
('高雄市', '茂林區', '851'),
('高雄市', '茄萣區', '852')
ON CONFLICT (city, district) DO NOTHING;

-- 完成
SELECT 'Customer management module setup completed!' AS status;
