-- 土地管理系統資料庫設置腳本
-- 執行此腳本來建立土地管理功能所需的資料庫表

-- 1. 建立產品主檔表
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_name TEXT NOT NULL,
  product_code TEXT UNIQUE,
  description TEXT,
  category TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. 建立土地表
CREATE TABLE IF NOT EXISTS lands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  land_code TEXT NOT NULL UNIQUE,
  land_area DECIMAL(10,2) NOT NULL DEFAULT 0, -- 土地面積（公頃）
  location TEXT,
  operator_name TEXT NOT NULL, -- 農產品經營者
  operator_id TEXT, -- 經營者身份證字號
  first_registration_date DATE, -- 首次登錄日期
  expiration_date DATE, -- 有效期限
  certification_type TEXT, -- 認證類型
  products TEXT[], -- 種植產品（多選）
  friendly_farming_status TEXT CHECK (friendly_farming_status IN ('通過', '中止', '暫終', '結束')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. 新增土地表欄位
ALTER TABLE lands ADD COLUMN IF NOT EXISTS owner_name TEXT;                    -- 所有權人
ALTER TABLE lands ADD COLUMN IF NOT EXISTS owner_id_number TEXT;               -- 所有權人身份證字號
ALTER TABLE lands ADD COLUMN IF NOT EXISTS same_as_operator BOOLEAN DEFAULT false; -- 同農產品經營者
ALTER TABLE lands ADD COLUMN IF NOT EXISTS sub_parcel_no TEXT;                 -- 分管序號
ALTER TABLE lands ADD COLUMN IF NOT EXISTS block_no TEXT;                      -- 坵塊序號
ALTER TABLE lands ADD COLUMN IF NOT EXISTS last_inspection_date DATE;          -- 本次查核日期
ALTER TABLE lands ADD COLUMN IF NOT EXISTS next_inspection_date DATE;          -- 下次查核日期

-- 刪除不需要的欄位
ALTER TABLE lands DROP COLUMN IF EXISTS next_registration_date;  -- 刪除下次登錄日期
ALTER TABLE lands DROP COLUMN IF EXISTS organic_certification_unit; -- 刪除有機驗證單位

-- 4. 建立版本紀錄表
CREATE TABLE IF NOT EXISTS land_change_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  land_id UUID NOT NULL REFERENCES lands(id) ON DELETE CASCADE,
  field_name TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  changed_by TEXT,
  changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. 建立申請紀錄表
CREATE TABLE IF NOT EXISTS land_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  land_id UUID NOT NULL REFERENCES lands(id) ON DELETE CASCADE,
  cert_type TEXT NOT NULL CHECK (cert_type IN ('有機', '有機轉型', '友善耕作')),
  application_year INTEGER,
  start_date DATE,
  end_date DATE,
  months_count INTEGER GENERATED ALWAYS AS (
    CASE 
      WHEN start_date IS NOT NULL AND end_date IS NOT NULL THEN 
        EXTRACT(YEAR FROM age(end_date, start_date)) * 12 + EXTRACT(MONTH FROM age(end_date, start_date))
      ELSE NULL 
    END
  ) STORED,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 建立索引以提升查詢效能
CREATE INDEX IF NOT EXISTS idx_lands_code ON lands(land_code);
CREATE INDEX IF NOT EXISTS idx_lands_operator ON lands(operator_name);
CREATE INDEX IF NOT EXISTS idx_lands_certification ON lands(certification_type);
CREATE INDEX IF NOT EXISTS idx_land_change_logs_land_id ON land_change_logs(land_id);
CREATE INDEX IF NOT EXISTS idx_land_change_logs_changed_at ON land_change_logs(changed_at DESC);
CREATE INDEX IF NOT EXISTS idx_land_applications_land_id ON land_applications(land_id);
CREATE INDEX IF NOT EXISTS idx_land_applications_cert_type ON land_applications(cert_type);
CREATE INDEX IF NOT EXISTS idx_land_applications_year ON land_applications(application_year);

-- 啟用 Row Level Security (RLS)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE lands ENABLE ROW LEVEL SECURITY;
ALTER TABLE land_change_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE land_applications ENABLE ROW LEVEL SECURITY;

-- 建立 RLS 政策（允許所有人讀取，管理員可寫入）
CREATE POLICY "Anyone can view products" ON products FOR SELECT USING (true);
CREATE POLICY "Anyone can view lands" ON lands FOR SELECT USING (true);
CREATE POLICY "Anyone can view land_change_logs" ON land_change_logs FOR SELECT USING (true);
CREATE POLICY "Anyone can view land_applications" ON land_applications FOR SELECT USING (true);

CREATE POLICY "Service role can insert products" ON products FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can update products" ON products FOR UPDATE USING (true);
CREATE POLICY "Service role can delete products" ON products FOR DELETE USING (true);

CREATE POLICY "Service role can insert lands" ON lands FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can update lands" ON lands FOR UPDATE USING (true);
CREATE POLICY "Service role can delete lands" ON lands FOR DELETE USING (true);

CREATE POLICY "Service role can insert land_change_logs" ON land_change_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can insert land_applications" ON land_applications FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can update land_applications" ON land_applications FOR UPDATE USING (true);
CREATE POLICY "Service role can delete land_applications" ON land_applications FOR DELETE USING (true);

-- 建立觸發器函數來自動更新 updated_at 欄位
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 建立觸發器
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lands_updated_at BEFORE UPDATE ON lands
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 建立土地修改記錄觸發器
CREATE OR REPLACE FUNCTION log_land_changes()
RETURNS TRIGGER AS $$
BEGIN
    -- 記錄所有欄位的變更
    IF TG_OP = 'UPDATE' THEN
        IF OLD.owner_name IS DISTINCT FROM NEW.owner_name THEN
            INSERT INTO land_change_logs (land_id, field_name, old_value, new_value, changed_by)
            VALUES (NEW.id, 'owner_name', OLD.owner_name, NEW.owner_name, current_user);
        END IF;
        
        IF OLD.owner_id_number IS DISTINCT FROM NEW.owner_id_number THEN
            INSERT INTO land_change_logs (land_id, field_name, old_value, new_value, changed_by)
            VALUES (NEW.id, 'owner_id_number', OLD.owner_id_number, NEW.owner_id_number, current_user);
        END IF;
        
        IF OLD.same_as_operator IS DISTINCT FROM NEW.same_as_operator THEN
            INSERT INTO land_change_logs (land_id, field_name, old_value, new_value, changed_by)
            VALUES (NEW.id, 'same_as_operator', OLD.same_as_operator::text, NEW.same_as_operator::text, current_user);
        END IF;
        
        IF OLD.sub_parcel_no IS DISTINCT FROM NEW.sub_parcel_no THEN
            INSERT INTO land_change_logs (land_id, field_name, old_value, new_value, changed_by)
            VALUES (NEW.id, 'sub_parcel_no', OLD.sub_parcel_no, NEW.sub_parcel_no, current_user);
        END IF;
        
        IF OLD.block_no IS DISTINCT FROM NEW.block_no THEN
            INSERT INTO land_change_logs (land_id, field_name, old_value, new_value, changed_by)
            VALUES (NEW.id, 'block_no', OLD.block_no, NEW.block_no, current_user);
        END IF;
        
        IF OLD.friendly_farming_status IS DISTINCT FROM NEW.friendly_farming_status THEN
            INSERT INTO land_change_logs (land_id, field_name, old_value, new_value, changed_by)
            VALUES (NEW.id, 'friendly_farming_status', OLD.friendly_farming_status, NEW.friendly_farming_status, current_user);
        END IF;
        
        IF OLD.last_inspection_date IS DISTINCT FROM NEW.last_inspection_date THEN
            INSERT INTO land_change_logs (land_id, field_name, old_value, new_value, changed_by)
            VALUES (NEW.id, 'last_inspection_date', OLD.last_inspection_date::text, NEW.last_inspection_date::text, current_user);
        END IF;
        
        IF OLD.next_inspection_date IS DISTINCT FROM NEW.next_inspection_date THEN
            INSERT INTO land_change_logs (land_id, field_name, old_value, new_value, changed_by)
            VALUES (NEW.id, 'next_inspection_date', OLD.next_inspection_date::text, NEW.next_inspection_date::text, current_user);
        END IF;
        
        IF OLD.expiration_date IS DISTINCT FROM NEW.expiration_date THEN
            INSERT INTO land_change_logs (land_id, field_name, old_value, new_value, changed_by)
            VALUES (NEW.id, 'expiration_date', OLD.expiration_date::text, NEW.expiration_date::text, current_user);
        END IF;
        
        IF OLD.certification_type IS DISTINCT FROM NEW.certification_type THEN
            INSERT INTO land_change_logs (land_id, field_name, old_value, new_value, changed_by)
            VALUES (NEW.id, 'certification_type', OLD.certification_type, NEW.certification_type, current_user);
        END IF;
        
        RETURN NEW;
    ELSIF TG_OP = 'INSERT' THEN
        -- 新增記錄時記錄初始值
        INSERT INTO land_change_logs (land_id, field_name, old_value, new_value, changed_by)
        VALUES (NEW.id, 'created', NULL, 'Land created', current_user);
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        -- 刪除記錄時記錄刪除信息
        INSERT INTO land_change_logs (land_id, field_name, old_value, new_value, changed_by)
        VALUES (OLD.id, 'deleted', 'Land deleted', NULL, current_user);
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ language 'plpgsql';

-- 建立土地修改記錄觸發器
DROP TRIGGER IF EXISTS log_lands_changes ON lands;
CREATE TRIGGER log_lands_changes
    AFTER INSERT OR UPDATE OR DELETE ON lands
    FOR EACH ROW EXECUTE FUNCTION log_land_changes();

-- 建立視圖來方便查詢土地統計
CREATE OR REPLACE VIEW land_summary AS
SELECT 
    l.id,
    l.land_code,
    l.land_area,
    l.location,
    l.operator_name,
    l.owner_name,
    l.certification_type,
    l.friendly_farming_status,
    l.expiration_date,
    l.products,
    COUNT(la.id) as application_count,
    MAX(la.application_year) as latest_application_year,
    SUM(la.months_count) as total_months
FROM lands l
LEFT JOIN land_applications la ON l.id = la.land_id
GROUP BY l.id, l.land_code, l.land_area, l.location, l.operator_name, 
         l.owner_name, l.certification_type, l.friendly_farming_status, 
         l.expiration_date, l.products;

-- 建立視圖來方便查詢申請統計
CREATE OR REPLACE VIEW application_summary AS
SELECT 
    la.land_id,
    l.land_code,
    l.operator_name,
    la.cert_type,
    la.application_year,
    la.start_date,
    la.end_date,
    la.months_count,
    ROW_NUMBER() OVER (PARTITION BY la.land_id ORDER BY la.application_year DESC) as year_rank
FROM land_applications la
JOIN lands l ON la.land_id = l.id
ORDER BY la.land_id, la.application_year DESC;

-- 插入範例產品數據
INSERT INTO products (product_name, product_code, description, category) VALUES 
('稻米', 'R001', '優質有機稻米', '糧食作物'),
('蔬菜', 'V001', '季節性蔬菜', '蔬菜類'),
('水果', 'F001', '當季水果', '果樹類'),
('茶葉', 'T001', '高山烏龍茶', '特用作物'),
('花卉', 'P001', '觀賞花卉', '花卉類')
ON CONFLICT (product_code) DO NOTHING;

-- 插入範例土地數據
INSERT INTO lands (
    land_code, land_area, location, operator_name, operator_id, 
    first_registration_date, expiration_date, certification_type, 
    products, owner_name, owner_id_number, sub_parcel_no, block_no,
    friendly_farming_status, last_inspection_date, next_inspection_date
) VALUES 
(
    'L001', 2.5, '台北市信義區', '王小明', 'A123456789', 
    '2023-01-15', '2026-01-15', '有機',
    ARRAY['稻米', '蔬菜'], '王大明', 'A987654321', 'A001', '001',
    '通過', '2024-12-01', '2025-12-01'
),
(
    'L002', 1.8, '新北市板橋區', '李小華', 'B234567890', 
    '2023-03-20', '2026-03-20', '友善耕作',
    ARRAY['茶葉', '蔬菜'], NULL, NULL, 'B002', '002',
    '通過', '2024-11-15', '2025-11-15'
),
(
    'L003', 3.2, '桃園市龜山區', '陳大偉', 'C345678901', 
    '2022-06-10', '2025-06-10', '有機轉型',
    ARRAY['水果', '花卉'], '陳大偉', 'C345678901', 'C003', '003',
    '中止', '2024-10-30', '2025-10-30'
)
ON CONFLICT (land_code) DO NOTHING;

-- 插入範例申請記錄
INSERT INTO land_applications (land_id, cert_type, application_year, start_date, end_date)
SELECT l.id, '有機', 2023, '2023-01-15', '2026-01-15'
FROM lands l WHERE l.land_code = 'L001'
UNION ALL
SELECT l.id, '友善耕作', 2023, '2023-03-20', '2026-03-20'
FROM lands l WHERE l.land_code = 'L002'
UNION ALL
SELECT l.id, '有機轉型', 2022, '2022-06-10', '2025-06-10'
FROM lands l WHERE l.land_code = 'L003'
ON CONFLICT DO NOTHING;

COMMIT;