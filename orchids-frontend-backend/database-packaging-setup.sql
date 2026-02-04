-- 农产品分装作业记录系统数据库设置

-- 创建分装记录表
CREATE TABLE IF NOT EXISTS packaging_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_number VARCHAR(50) NOT NULL,
  product_name VARCHAR(100) NOT NULL,
  producer_id UUID REFERENCES customers(id),
  material_kg DECIMAL(10,2),
  waste_kg DECIMAL(10,2),
  finished_packs INT,
  finished_kg DECIMAL(10,2),
  balance_kg DECIMAL(10,2),
  bag_number VARCHAR(50),
  bags_issued INT,
  bags_used INT,
  bags_damaged INT,
  labels_used INT,
  handling VARCHAR(50) DEFAULT '無',
  handling_note TEXT,
  inspector_id UUID REFERENCES employees(id),
  recorder_id UUID REFERENCES employees(id),
  record_date DATE DEFAULT CURRENT_DATE,
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建包装记录变更日志表
CREATE TABLE IF NOT EXISTS packaging_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  record_id UUID REFERENCES packaging_records(id) ON DELETE CASCADE,
  field_name VARCHAR(100),
  old_value TEXT,
  new_value TEXT,
  changed_by VARCHAR(100),
  changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建包装记录摘要视图
CREATE OR REPLACE VIEW packaging_summary AS
SELECT 
  pr.id,
  pr.batch_number,
  pr.product_name,
  pr.record_date,
  pr.status,
  c.contact_name as producer_name,
  c.company_name as producer_company,
  e1.first_name || ' ' || e1.last_name as inspector_name,
  e2.first_name || ' ' || e2.last_name as recorder_name,
  pr.finished_packs,
  pr.finished_kg,
  pr.material_kg,
  pr.waste_kg,
  pr.bags_issued,
  pr.bags_used,
  pr.bags_damaged,
  pr.labels_used,
  pr.handling,
  pr.created_at,
  pr.updated_at
FROM packaging_records pr
LEFT JOIN customers c ON pr.producer_id = c.id
LEFT JOIN employees e1 ON pr.inspector_id = e1.id
LEFT JOIN employees e2 ON pr.recorder_id = e2.id;

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_packaging_records_batch_number ON packaging_records(batch_number);
CREATE INDEX IF NOT EXISTS idx_packaging_records_product_name ON packaging_records(product_name);
CREATE INDEX IF NOT EXISTS idx_packaging_records_record_date ON packaging_records(record_date);
CREATE INDEX IF NOT EXISTS idx_packaging_records_status ON packaging_records(status);
CREATE INDEX IF NOT EXISTS idx_packaging_records_producer_id ON packaging_records(producer_id);

-- 创建更新时间触发器
CREATE OR REPLACE FUNCTION update_packaging_records_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_packaging_records_updated_at ON packaging_records;
CREATE TRIGGER trigger_packaging_records_updated_at
    BEFORE UPDATE ON packaging_records
    FOR EACH ROW
    EXECUTE FUNCTION update_packaging_records_updated_at();

-- 启用 RLS
ALTER TABLE packaging_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE packaging_logs ENABLE ROW LEVEL SECURITY;

-- 创建 RLS 政策
CREATE POLICY "Enable read access for all users" ON packaging_records
    FOR SELECT USING (true);

CREATE POLICY "Enable insert access for all users" ON packaging_records
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable update access for all users" ON packaging_records
    FOR UPDATE USING (true);

CREATE POLICY "Enable delete access for all users" ON packaging_records
    FOR DELETE USING (true);

CREATE POLICY "Enable read access for all users on logs" ON packaging_logs
    FOR SELECT USING (true);

CREATE POLICY "Enable insert access for all users on logs" ON packaging_logs
    FOR INSERT WITH CHECK (true);

-- 创建统计视图
CREATE OR REPLACE VIEW packaging_stats AS
SELECT 
  DATE_TRUNC('month', pr.record_date) as month,
  pr.product_name,
  COUNT(*) as record_count,
  SUM(pr.finished_kg) as total_finished_kg,
  SUM(pr.material_kg) as total_material_kg,
  SUM(pr.waste_kg) as total_waste_kg,
  SUM(pr.bags_used) as total_bags_used,
  SUM(pr.labels_used) as total_labels_used,
  AVG(pr.finished_kg) as avg_finished_kg
FROM packaging_records pr
WHERE pr.status = 'completed'
GROUP BY DATE_TRUNC('month', pr.record_date), pr.product_name
ORDER BY month DESC, product_name;
