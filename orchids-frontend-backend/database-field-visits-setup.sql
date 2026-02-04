-- 田间访视记录系统数据库初始化脚本
-- 建立田间访视记录相关表格

-- 1. 建立 field_visits 表
CREATE TABLE IF NOT EXISTS field_visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visit_date DATE NOT NULL,
  farmer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  location TEXT,
  crop_status TEXT,
  notes TEXT,
  photos JSONB DEFAULT '[]',
  inspector_id UUID REFERENCES employees(id) ON DELETE SET NULL,
  inspector_signature TEXT, -- 访视员签名（图片路径或文本）
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled')),
  weather_conditions TEXT,
  soil_condition TEXT,
  pest_disease_observed TEXT,
  growth_stage TEXT,
  recommendations TEXT,
  next_visit_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. 建立 field_visit_photos 表（额外的照片管理）
CREATE TABLE IF NOT EXISTS field_visit_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visit_id UUID NOT NULL REFERENCES field_visits(id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL,
  photo_name TEXT,
  photo_description TEXT,
  photo_type VARCHAR(50), -- 'crop', 'soil', 'pest', 'overall', 'signature'
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. 建立访视记录变更日志表
CREATE TABLE IF NOT EXISTS field_visit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visit_id UUID NOT NULL REFERENCES field_visits(id) ON DELETE CASCADE,
  field_name TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  changed_by TEXT,
  changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 建立索引以提升查询效能
CREATE INDEX IF NOT EXISTS idx_field_visits_date ON field_visits(visit_date);
CREATE INDEX IF NOT EXISTS idx_field_visits_farmer ON field_visits(farmer_id);
CREATE INDEX IF NOT EXISTS idx_field_visits_inspector ON field_visits(inspector_id);
CREATE INDEX IF NOT EXISTS idx_field_visits_status ON field_visits(status);
CREATE INDEX IF NOT EXISTS idx_field_visit_photos_visit ON field_visit_photos(visit_id);
CREATE INDEX IF NOT EXISTS idx_field_visit_logs_visit ON field_visit_logs(visit_id);

-- 启用 Row Level Security (RLS)
ALTER TABLE field_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE field_visit_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE field_visit_logs ENABLE ROW LEVEL SECURITY;

-- 建立 RLS 政策（允许所有人读取，管理员可写入）
CREATE POLICY "Anyone can view field_visits" ON field_visits FOR SELECT USING (true);
CREATE POLICY "Anyone can view field_visit_photos" ON field_visit_photos FOR SELECT USING (true);
CREATE POLICY "Anyone can view field_visit_logs" ON field_visit_logs FOR SELECT USING (true);

-- 管理员权限政策
CREATE POLICY "Service role can insert field_visits" ON field_visits FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can update field_visits" ON field_visits FOR UPDATE USING (true);
CREATE POLICY "Service role can delete field_visits" ON field_visits FOR DELETE USING (true);

CREATE POLICY "Service role can insert field_visit_photos" ON field_visit_photos FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can update field_visit_photos" ON field_visit_photos FOR UPDATE USING (true);
CREATE POLICY "Service role can delete field_visit_photos" ON field_visit_photos FOR DELETE USING (true);

CREATE POLICY "Service role can insert field_visit_logs" ON field_visit_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can update field_visit_logs" ON field_visit_logs FOR UPDATE USING (true);
CREATE POLICY "Service role can delete field_visit_logs" ON field_visit_logs FOR DELETE USING (true);

-- 建立触发器来自动更新 updated_at 栏位
CREATE TRIGGER update_field_visits_updated_at BEFORE UPDATE ON field_visits
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 建立视图来方便查询田间访视记录摘要
CREATE OR REPLACE VIEW field_visits_summary AS
SELECT 
    fv.id,
    fv.visit_date,
    fv.location,
    fv.crop_status,
    fv.status,
    c.contact_name as farmer_name,
    c.company_name as farmer_company,
    CONCAT(e.first_name, ' ', e.last_name) as inspector_name,
    e.department as inspector_department,
    COUNT(fvp.id) as photo_count,
    fv.created_at,
    fv.updated_at
FROM field_visits fv
LEFT JOIN customers c ON fv.farmer_id = c.id
LEFT JOIN employees e ON fv.inspector_id = e.id
LEFT JOIN field_visit_photos fvp ON fv.id = fvp.visit_id
GROUP BY fv.id, fv.visit_date, fv.location, fv.crop_status, fv.status, 
         c.contact_name, c.company_name, e.first_name, e.last_name, e.department,
         fv.created_at, fv.updated_at
ORDER BY fv.visit_date DESC;

-- 建立访视统计视图
CREATE OR REPLACE VIEW field_visit_stats AS
SELECT 
    DATE_TRUNC('month', visit_date) as month,
    status,
    COUNT(*) as visit_count,
    COUNT(DISTINCT farmer_id) as unique_farmers,
    COUNT(DISTINCT inspector_id) as unique_inspectors
FROM field_visits
GROUP BY DATE_TRUNC('month', visit_date), status
ORDER BY month DESC, status;

-- 插入范例数据
-- 田间访视记录范例数据
INSERT INTO field_visits (
    visit_date, farmer_id, location, crop_status, notes, inspector_id, status,
    weather_conditions, soil_condition, pest_disease_observed, growth_stage, recommendations
) VALUES 
(
    '2024-01-15', 
    (SELECT id FROM customers WHERE customer_code = 'CUST001' LIMIT 1), 
    '台北市信義區信義路五段123號農地', 
    '良好', 
    '今日訪視該農戶的溫室番茄種植區域，整體生長狀況良好。溫室內溫濕度控制得宜，未發現病蟲害跡象。建議持續監控溫室環境，並注意通風換氣。', 
    (SELECT id FROM employees WHERE employee_code = 'EMP001' LIMIT 1), 
    'completed',
    '晴朗，溫度25°C，濕度65%',
    '土壤濕度適中，pH值6.5',
    '無明顯病蟲害',
    '結果期',
    '建議每週檢查溫室通風系統，保持適當濕度，並注意病蟲害預防'
),
(
    '2024-01-20', 
    (SELECT id FROM customers WHERE customer_code = 'CUST002' LIMIT 1), 
    '台中市西屯區台灣大道一段456號農地', 
    '需要關注', 
    '訪視綠能農場的有機蔬菜種植區，發現部分葉菜類有輕微的蟲害跡象。土壤狀況良好，但建議加強病蟲害防治措施。', 
    (SELECT id FROM employees WHERE employee_code = 'EMP002' LIMIT 1), 
    'pending',
    '多雲，溫度22°C，濕度75%',
    '土壤肥沃，排水良好',
    '輕微蚜蟲害',
    '生長中期',
    '建議使用有機防蟲劑，加強田間管理，密切觀察病蟲害發展'
),
(
    '2024-01-25', 
    (SELECT id FROM customers WHERE customer_code = 'CUST003' LIMIT 1), 
    '高雄市前鎮區中山四路789號農地', 
    '優秀', 
    '訪視創新食品公司的水稻種植區域，稻作生長狀況極佳，田間管理良好。土壤肥沃，水源充足，建議維持目前的田間管理方式。', 
    (SELECT id FROM employees WHERE employee_code = 'EMP003' LIMIT 1), 
    'completed',
    '晴天，溫度28°C，濕度70%',
    '土壤肥沃，水源充足',
    '無病蟲害',
    '分蘖期',
    '維持目前田間管理方式，注意水分管理，適時施肥'
)
ON CONFLICT DO NOTHING;

-- 插入访视照片范例数据
INSERT INTO field_visit_photos (visit_id, photo_url, photo_name, photo_description, photo_type) 
SELECT 
    fv.id,
    '/photos/field-visit/sample-crop-1.jpg',
    '溫室番茄生長狀況',
    '溫室內番茄植株生長良好，果實發育正常',
    'crop'
FROM field_visits fv 
WHERE fv.location LIKE '%信義區%'
LIMIT 1
ON CONFLICT DO NOTHING;

INSERT INTO field_visit_photos (visit_id, photo_url, photo_name, photo_description, photo_type) 
SELECT 
    fv.id,
    '/photos/field-visit/sample-soil-1.jpg',
    '土壤採樣',
    '田間土壤採樣，檢查土壤結構和肥力',
    'soil'
FROM field_visits fv 
WHERE fv.location LIKE '%西屯區%'
LIMIT 1
ON CONFLICT DO NOTHING;

-- 插入访视记录变更日志范例数据
INSERT INTO field_visit_logs (visit_id, field_name, old_value, new_value, changed_by) 
SELECT 
    fv.id,
    'status',
    'pending',
    'completed',
    '系統管理員'
FROM field_visits fv 
WHERE fv.status = 'completed'
LIMIT 1
ON CONFLICT DO NOTHING;

COMMIT;
