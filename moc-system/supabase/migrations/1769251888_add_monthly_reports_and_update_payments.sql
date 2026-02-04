-- Migration: add_monthly_reports_and_update_payments
-- Created at: 1769251888

-- 1. 建立月報表
CREATE TABLE monthly_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  report_no VARCHAR(50) NOT NULL,
  report_month VARCHAR(10) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. 月報關鍵結果進度
CREATE TABLE monthly_report_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  monthly_report_id UUID NOT NULL REFERENCES monthly_reports(id) ON DELETE CASCADE,
  key_result_id UUID NOT NULL REFERENCES key_results(id) ON DELETE CASCADE,
  result_description TEXT,
  progress_percentage INTEGER DEFAULT 0,
  actual_amount NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 撥付進度新增檢核文件欄位
ALTER TABLE project_payments ADD COLUMN IF NOT EXISTS doc_contract_confirmed BOOLEAN DEFAULT FALSE;
ALTER TABLE project_payments ADD COLUMN IF NOT EXISTS doc_pledge_confirmed BOOLEAN DEFAULT FALSE;
ALTER TABLE project_payments ADD COLUMN IF NOT EXISTS doc_receipt_confirmed BOOLEAN DEFAULT FALSE;

-- RLS
ALTER TABLE monthly_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE monthly_report_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all for authenticated" ON monthly_reports FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow all for authenticated" ON monthly_report_items FOR ALL USING (auth.role() = 'authenticated');

CREATE INDEX idx_monthly_reports_project ON monthly_reports(project_id);
CREATE INDEX idx_monthly_report_items_report ON monthly_report_items(monthly_report_id);;