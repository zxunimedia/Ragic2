-- 修正版：為相關資料表添加 guidance_record_id 外鍵欄位
-- 此腳本為預留輔導記錄功能而設計
-- 修正：確保 guidance_records 表先創建，再添加外鍵約束

-- 1. 創建 guidance_records 表（優先執行）
CREATE TABLE IF NOT EXISTS guidance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    record_type VARCHAR(50) NOT NULL, -- 輔導記錄類型
    record_title VARCHAR(255) NOT NULL, -- 輔導記錄標題
    record_date DATE NOT NULL, -- 輔導日期
    instructor_name VARCHAR(100), -- 指導人員姓名
    participant_name VARCHAR(100), -- 參與人員姓名
    location VARCHAR(255), -- 輔導地點
    content TEXT, -- 輔導內容
    result TEXT, -- 輔導結果
    recommendations TEXT, -- 建議事項
    attachments JSONB, -- 附件（文件路徑等）
    status VARCHAR(20) DEFAULT 'active', -- 狀態：active, archived, deleted
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 為 guidance_records 表添加註釋
COMMENT ON TABLE guidance_records IS '輔導記錄表，預留功能用於管理各種輔導活動記錄';
COMMENT ON COLUMN guidance_records.record_type IS '輔導記錄類型，如：技術指導、財務輔導、經營諮詢等';
COMMENT ON COLUMN guidance_records.content IS '輔導內容的詳細描述';
COMMENT ON COLUMN guidance_records.attachments IS '附件信息，JSON格式存儲文件路徑等';

-- 創建更新時間觸發器
CREATE OR REPLACE FUNCTION update_guidance_records_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_guidance_records_updated_at
    BEFORE UPDATE ON guidance_records
    FOR EACH ROW
    EXECUTE FUNCTION update_guidance_records_updated_at();

-- 2. 為 budget_items 表添加 guidance_record_id 欄位（現在 guidance_records 已存在）
ALTER TABLE budget_items 
ADD COLUMN IF NOT EXISTS guidance_record_id UUID REFERENCES guidance_records(id) ON DELETE SET NULL;

-- 為 budget_items 表添加註釋
COMMENT ON COLUMN budget_items.guidance_record_id IS '輔導記錄ID，預留功能用於連結外部輔導記錄表';

-- 3. 為 monthly_reports 表添加 guidance_record_id 欄位
ALTER TABLE monthly_reports 
ADD COLUMN IF NOT EXISTS guidance_record_id UUID REFERENCES guidance_records(id) ON DELETE SET NULL;

-- 為 monthly_reports 表添加註釋
COMMENT ON COLUMN monthly_reports.guidance_record_id IS '輔導記錄ID，預留功能用於連結外部輔導記錄表';

-- 4. 為 monthly_report_expenses 表添加 guidance_record_id 欄位
ALTER TABLE monthly_report_expenses 
ADD COLUMN IF NOT EXISTS guidance_record_id UUID REFERENCES guidance_records(id) ON DELETE SET NULL;

-- 為 monthly_report_expenses 表添加註釋
COMMENT ON COLUMN monthly_report_expenses.guidance_record_id IS '輔導記錄ID，預留功能用於連結外部輔導記錄表';

-- 5. 創建索引以提高查詢性能
CREATE INDEX IF NOT EXISTS idx_budget_items_guidance_record_id ON budget_items(guidance_record_id);
CREATE INDEX IF NOT EXISTS idx_monthly_reports_guidance_record_id ON monthly_reports(guidance_record_id);
CREATE INDEX IF NOT EXISTS idx_monthly_report_expenses_guidance_record_id ON monthly_report_expenses(guidance_record_id);

-- 6. 創建視圖以方便查詢關聯數據
CREATE OR REPLACE VIEW budget_items_with_guidance AS
SELECT 
    bi.*,
    gr.record_type,
    gr.record_title,
    gr.instructor_name,
    gr.record_date
FROM budget_items bi
LEFT JOIN guidance_records gr ON bi.guidance_record_id = gr.id;

CREATE OR REPLACE VIEW monthly_reports_with_guidance AS
SELECT 
    mr.*,
    gr.record_type,
    gr.record_title,
    gr.instructor_name,
    gr.record_date
FROM monthly_reports mr
LEFT JOIN guidance_records gr ON mr.guidance_record_id = gr.id;

CREATE OR REPLACE VIEW monthly_report_expenses_with_guidance AS
SELECT 
    mre.*,
    gr.record_type,
    gr.record_title,
    gr.instructor_name,
    gr.record_date
FROM monthly_report_expenses mre
LEFT JOIN guidance_records gr ON mre.guidance_record_id = gr.id;

-- 為視圖添加註釋
COMMENT ON VIEW budget_items_with_guidance IS '預算項目視圖，包含關聯的輔導記錄信息';
COMMENT ON VIEW monthly_reports_with_guidance IS '月報視圖，包含關聯的輔導記錄信息';
COMMENT ON VIEW monthly_report_expenses_with_guidance IS '月報支出明細視圖，包含關聯的輔導記錄信息';

-- 7. 創建RLS（行級安全）策略
-- 啟用RLS
ALTER TABLE guidance_records ENABLE ROW LEVEL SECURITY;

-- 創建RLS策略
CREATE POLICY "Enable read access for all users" ON guidance_records
    FOR SELECT USING (true);

CREATE POLICY "Enable insert for authenticated users only" ON guidance_records
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable update for authenticated users only" ON guidance_records
    FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Enable delete for authenticated users only" ON guidance_records
    FOR DELETE USING (auth.role() = 'authenticated');

-- 8. 插入示例數據（僅供測試使用）
INSERT INTO guidance_records (record_type, record_title, record_date, instructor_name, participant_name, location, content, result, recommendations) VALUES
('技術指導', '有機蔬菜種植技術輔導', '2024-01-15', '張技術員', '王農戶', '農場A區', '指導有機蔬菜的種植技術，包括土壤改良、病蟲害防治等', '農戶掌握了基本的有機種植技術', '建議定期追蹤輔導，加強病蟲害監測'),
('財務輔導', '農業財務管理培訓', '2024-02-20', '李會計師', '農業合作社', '會議室', '培訓農業財務管理知識，包括成本核算、利潤分析等', '合作社成員財務管理能力提升', '建議建立定期財務報告制度'),
('經營諮詢', '農業經營策略諮詢', '2024-03-10', '陳顧問', '劉農場主', '農場主辦公室', '討論農業經營策略，市場分析，產品定位等', '制定了新的經營發展計劃', '建議密切關注市場變化，靈活調整經營策略')
ON CONFLICT DO NOTHING;

-- 顯示操作結果
SELECT 
    'Database schema update completed successfully!' as status,
    'Added guidance_record_id columns to budget_items, monthly_reports, and monthly_report_expenses tables' as description,
    'Created guidance_records table and related views for future functionality' as additional_info;