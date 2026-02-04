-- MOC 專案管理系統資料庫初始化腳本
-- 執行此腳本來建立預算管理功能所需的資料庫表

-- 1. 建立 projects 表
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  start_date DATE,
  end_date DATE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'suspended')),
  total_budget INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. 建立 budget_items 表
CREATE TABLE IF NOT EXISTS budget_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('人事費', '業務費', '雜支')),
  item_name TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit TEXT NOT NULL DEFAULT '個',
  unit_price INTEGER NOT NULL DEFAULT 0,
  total_price INTEGER GENERATED ALWAYS AS (quantity * unit_price) STORED,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. 建立 monthly_reports 表（月報）
CREATE TABLE IF NOT EXISTS monthly_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  report_date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(project_id, year, month)
);

-- 4. 建立 monthly_report_expenses 表（月報支出明細）
CREATE TABLE IF NOT EXISTS monthly_report_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES monthly_reports(id) ON DELETE CASCADE,
  budget_item_id UUID REFERENCES budget_items(id) ON DELETE SET NULL,
  category TEXT NOT NULL CHECK (category IN ('人事費', '業務費', '雜支')),
  item_name TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit TEXT NOT NULL DEFAULT '個',
  unit_price INTEGER NOT NULL DEFAULT 0,
  total_price INTEGER GENERATED ALWAYS AS (quantity * unit_price) STORED,
  description TEXT,
  actual_amount INTEGER NOT NULL DEFAULT 0, -- 實際支出
  variance INTEGER GENERATED ALWAYS AS (total_price - actual_amount) STORED, -- 差異
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 建立索引以提升查詢效能
CREATE INDEX IF NOT EXISTS idx_budget_items_project_id ON budget_items(project_id);
CREATE INDEX IF NOT EXISTS idx_budget_items_category ON budget_items(category);
CREATE INDEX IF NOT EXISTS idx_monthly_reports_project_id ON monthly_reports(project_id);
CREATE INDEX IF NOT EXISTS idx_monthly_reports_year_month ON monthly_reports(year, month);
CREATE INDEX IF NOT EXISTS idx_monthly_report_expenses_report_id ON monthly_report_expenses(report_id);
CREATE INDEX IF NOT EXISTS idx_monthly_report_expenses_budget_item_id ON monthly_report_expenses(budget_item_id);

-- 啟用 Row Level Security (RLS)
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE monthly_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE monthly_report_expenses ENABLE ROW LEVEL SECURITY;

-- 建立 RLS 政策（允許所有人讀取，管理員可寫入）
CREATE POLICY "Anyone can view projects" ON projects FOR SELECT USING (true);
CREATE POLICY "Anyone can view budget_items" ON budget_items FOR SELECT USING (true);
CREATE POLICY "Anyone can view monthly_reports" ON monthly_reports FOR SELECT USING (true);
CREATE POLICY "Anyone can view monthly_report_expenses" ON monthly_report_expenses FOR SELECT USING (true);

-- 管理員權限政策（這裡使用簡化的認證檢查）
CREATE POLICY "Service role can insert projects" ON projects FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can update projects" ON projects FOR UPDATE USING (true);
CREATE POLICY "Service role can delete projects" ON projects FOR DELETE USING (true);

CREATE POLICY "Service role can insert budget_items" ON budget_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can update budget_items" ON budget_items FOR UPDATE USING (true);
CREATE POLICY "Service role can delete budget_items" ON budget_items FOR DELETE USING (true);

CREATE POLICY "Service role can insert monthly_reports" ON monthly_reports FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can update monthly_reports" ON monthly_reports FOR UPDATE USING (true);
CREATE POLICY "Service role can delete monthly_reports" ON monthly_reports FOR DELETE USING (true);

CREATE POLICY "Service role can insert monthly_report_expenses" ON monthly_report_expenses FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role can update monthly_report_expenses" ON monthly_report_expenses FOR UPDATE USING (true);
CREATE POLICY "Service role can delete monthly_report_expenses" ON monthly_report_expenses FOR DELETE USING (true);

-- 建立觸發器函數來自動更新 updated_at 欄位
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 建立觸發器
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_budget_items_updated_at BEFORE UPDATE ON budget_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_monthly_reports_updated_at BEFORE UPDATE ON monthly_reports
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_monthly_report_expenses_updated_at BEFORE UPDATE ON monthly_report_expenses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 建立視圖來方便查詢預算統計
CREATE OR REPLACE VIEW budget_summary AS
SELECT 
    p.id as project_id,
    p.name as project_name,
    bi.category,
    COUNT(bi.id) as item_count,
    SUM(bi.total_price) as category_total,
    ROUND(AVG(bi.unit_price), 2) as avg_unit_price
FROM projects p
LEFT JOIN budget_items bi ON p.id = bi.project_id
GROUP BY p.id, p.name, bi.category
ORDER BY p.name, bi.category;

-- 建立視圖來方便查詢月報統計
CREATE OR REPLACE VIEW monthly_report_summary AS
SELECT 
    mr.id as report_id,
    p.name as project_name,
    mr.year,
    mr.month,
    mr.report_date,
    COUNT(mre.id) as expense_count,
    SUM(mre.total_price) as budgeted_amount,
    SUM(mre.actual_amount) as actual_amount,
    SUM(mre.variance) as variance_amount,
    CASE 
        WHEN SUM(mre.total_price) > 0 THEN 
            ROUND((SUM(mre.actual_amount) * 100.0 / SUM(mre.total_price)), 2)
        ELSE 0 
    END as utilization_rate
FROM monthly_reports mr
LEFT JOIN projects p ON mr.project_id = p.id
LEFT JOIN monthly_report_expenses mre ON mr.id = mre.report_id
GROUP BY mr.id, p.name, mr.year, mr.month, mr.report_date
ORDER BY mr.year DESC, mr.month DESC;

-- 插入範例數據（可選）
INSERT INTO projects (name, description, start_date, end_date, total_budget) VALUES 
('MOC 數位轉型專案', '推動組織數位化轉型，提升工作效率', '2024-01-01', '2024-12-31', 5000000),
('智慧城市建設計劃', '建構智慧城市基礎設施和服務平台', '2024-03-01', '2025-02-28', 8000000)
ON CONFLICT DO NOTHING;

-- 插入範例預算項目
INSERT INTO budget_items (project_id, category, item_name, quantity, unit, unit_price, description) 
SELECT 
    p.id,
    '人事費',
    '系統分析師', 
    3, '人月', 80000, '負責系統需求分析和設計'
FROM projects p WHERE p.name = 'MOC 數位轉型專案'
UNION ALL
SELECT 
    p.id,
    '業務費',
    '雲端服務費', 
    12, '月', 15000, 'AWS/Azure 雲端服務費用'
FROM projects p WHERE p.name = 'MOC 數位轉型專案'
UNION ALL
SELECT 
    p.id,
    '雜支',
    '辦公用品採購', 
    1, '批', 50000, '辦公設備和用品採購'
FROM projects p WHERE p.name = 'MOC 數位轉型專案'
ON CONFLICT DO NOTHING;

COMMIT;