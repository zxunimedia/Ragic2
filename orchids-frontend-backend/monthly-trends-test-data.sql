-- 月度趨勢圖表測試數據
-- 此腳本用於創建月度支出數據以測試圖表功能

-- 1. 創建測試月報數據
INSERT INTO monthly_reports (id, project_id, report_year, report_month, total_budget, total_actual, variance, notes, created_at, updated_at) VALUES

-- 2024年1月
('monthly-2024-01', '550e8400-e29b-41d4-a716-446655440001', 2024, 1, 120000, 115000, -5000, '2024年1月執行報告', '2024-01-31 23:59:59', NOW()),

-- 2024年2月
('monthly-2024-02', '550e8400-e29b-41d4-a716-446655440001', 2024, 2, 120000, 125000, 5000, '2024年2月執行報告', '2024-02-29 23:59:59', NOW()),

-- 2024年3月
('monthly-2024-03', '550e8400-e29b-41d4-a716-446655440001', 2024, 3, 120000, 98000, -22000, '2024年3月執行報告', '2024-03-31 23:59:59', NOW()),

-- 2024年4月
('monthly-2024-04', '550e8400-e29b-41d4-a716-446655440001', 2024, 4, 120000, 110000, -10000, '2024年4月執行報告', '2024-04-30 23:59:59', NOW()),

-- 2024年5月
('monthly-2024-05', '550e8400-e29b-41d4-a716-446655440001', 2024, 5, 120000, 135000, 15000, '2024年5月執行報告', '2024-05-31 23:59:59', NOW()),

-- 2024年6月
('monthly-2024-06', '550e8400-e29b-41d4-a716-446655440001', 2024, 6, 120000, 105000, -15000, '2024年6月執行報告', '2024-06-30 23:59:59', NOW()),

-- 2024年7月
('monthly-2024-07', '550e8400-e29b-41d4-a716-446655440001', 2024, 7, 120000, 142000, 22000, '2024年7月執行報告', '2024-07-31 23:59:59', NOW()),

-- 2024年8月
('monthly-2024-08', '550e8400-e29b-41d4-a716-446655440001', 2024, 8, 120000, 88000, -32000, '2024年8月執行報告', '2024-08-31 23:59:59', NOW()),

-- 2024年9月
('monthly-2024-09', '550e8400-e29b-41d4-a716-446655440001', 2024, 9, 120000, 118000, -2000, '2024年9月執行報告', '2024-09-30 23:59:59', NOW()),

-- 2024年10月
('monthly-2024-10', '550e8400-e29b-41d4-a716-446655440001', 2024, 10, 120000, 132000, 12000, '2024年10月執行報告', '2024-10-31 23:59:59', NOW()),

-- 2024年11月
('monthly-2024-11', '550e8400-e29b-41d4-a716-446655440001', 2024, 11, 120000, 95000, -25000, '2024年11月執行報告', '2024-11-30 23:59:59', NOW()),

-- 2024年12月
('monthly-2024-12', '550e8400-e29b-41d4-a716-446655440001', 2024, 12, 120000, 128000, 8000, '2024年12月執行報告', '2024-12-31 23:59:59', NOW());

-- 2. 為每個月的月報創建詳細的支出明細
-- 2024年1月
INSERT INTO monthly_report_expenses (id, monthly_report_id, budget_item_id, quantity, actual_amount, notes, created_at) VALUES
('expense-2024-01-01', 'monthly-2024-01', '660e8400-e29b-41d4-a716-446655440001', 1, 80000, '1月專案經理薪資', '2024-01-31 10:00:00'),
('expense-2024-01-02', 'monthly-2024-01', '660e8400-e29b-41d4-a716-446655440002', 1, 35000, '1月前端工程師薪資', '2024-01-31 10:00:00'),
('expense-2024-01-03', 'monthly-2024-01', '660e8400-e29b-41d4-a716-446655440003', 0, 0, '1月後端工程師（暫停）', '2024-01-31 10:00:00'),
('expense-2024-01-04', 'monthly-2024-01', '660e8400-e29b-41d4-a716-446655440020', 1, 0, '1月辦公用品', '2024-01-31 10:00:00');

-- 2024年2月
INSERT INTO monthly_report_expenses (id, monthly_report_id, budget_item_id, quantity, actual_amount, notes, created_at) VALUES
('expense-2024-02-01', 'monthly-2024-02', '660e8400-e29b-41d4-a716-446655440001', 1, 85000, '2月專案經理薪資（調薪）', '2024-02-29 10:00:00'),
('expense-2024-02-02', 'monthly-2024-02', '660e8400-e29b-41d4-a716-446655440002', 1, 40000, '2月前端工程師薪資', '2024-02-29 10:00:00'),
('expense-2024-02-03', 'monthly-2024-02', NULL, 1, 0, '2月額外支出', '2024-02-29 10:00:00');

-- 2024年3月
INSERT INTO monthly_report_expenses (id, monthly_report_id, budget_item_id, quantity, actual_amount, notes, created_at) VALUES
('expense-2024-03-01', 'monthly-2024-03', '660e8400-e29b-41d4-a716-446655440001', 1, 78000, '3月專案經理薪資', '2024-03-31 10:00:00'),
('expense-2024-03-02', 'monthly-2024-03', '660e8400-e29b-41d4-a716-446655440002', 1, 20000, '3月前端工程師（部分時間）', '2024-03-31 10:00:00'),
('expense-2024-03-03', 'monthly-2024-03', NULL, 1, 0, '3月額外支出', '2024-03-31 10:00:00');

-- 2024年4月
INSERT INTO monthly_report_expenses (id, monthly_report_id, budget_item_id, quantity, actual_amount, notes, created_at) VALUES
('expense-2024-04-01', 'monthly-2024-04', '660e8400-e29b-41d4-a716-446655440001', 1, 80000, '4月專案經理薪資', '2024-04-30 10:00:00'),
('expense-2024-04-02', 'monthly-2024-04', '660e8400-e29b-41d4-a716-446655440002', 1, 30000, '4月前端工程師薪資', '2024-04-30 10:00:00');

-- 2024年5月
INSERT INTO monthly_report_expenses (id, monthly_report_id, budget_item_id, quantity, actual_amount, notes, created_at) VALUES
('expense-2024-05-01', 'monthly-2024-05', '660e8400-e29b-41d4-a716-446655440001', 1, 85000, '5月專案經理薪資', '2024-05-31 10:00:00'),
('expense-2024-05-02', 'monthly-2024-05', '660e8400-e29b-41d4-a716-446655440002', 1, 50000, '5月前端工程師（加班費）', '2024-05-31 10:00:00');

-- 2024年6月
INSERT INTO monthly_report_expenses (id, monthly_report_id, budget_item_id, quantity, actual_amount, notes, created_at) VALUES
('expense-2024-06-01', 'monthly-2024-06', '660e8400-e29b-41d4-a716-446655440001', 1, 80000, '6月專案經理薪資', '2024-06-30 10:00:00'),
('expense-2024-06-02', 'monthly-2024-06', '660e8400-e29b-41d4-a716-446655440002', 1, 25000, '6月前端工程師（兼職）', '2024-06-30 10:00:00');

-- 2024年7月
INSERT INTO monthly_report_expenses (id, monthly_report_id, budget_item_id, quantity, actual_amount, notes, created_at) VALUES
('expense-2024-07-01', 'monthly-2024-07', '660e8400-e29b-41d4-a716-446655440001', 1, 90000, '7月專案經理薪資（獎金）', '2024-07-31 10:00:00'),
('expense-2024-07-02', 'monthly-2024-07', '660e8400-e29b-41d4-a716-446655440002', 1, 52000, '7月前端工程師薪資', '2024-07-31 10:00:00');

-- 2024年8月
INSERT INTO monthly_report_expenses (id, monthly_report_id, budget_item_id, quantity, actual_amount, notes, created_at) VALUES
('expense-2024-08-01', 'monthly-2024-08', '660e8400-e29b-41d4-a716-446655440001', 1, 70000, '8月專案經理薪資', '2024-08-31 10:00:00'),
('expense-2024-08-02', 'monthly-2024-08', '660e8400-e29b-41d4-a716-446655440002', 1, 18000, '8月前端工程師（實習生）', '2024-08-31 10:00:00');

-- 2024年9月
INSERT INTO monthly_report_expenses (id, monthly_report_id, budget_item_id, quantity, actual_amount, notes, created_at) VALUES
('expense-2024-09-01', 'monthly-2024-09', '660e8400-e29b-41d4-a716-446655440001', 1, 80000, '9月專案經理薪資', '2024-09-30 10:00:00'),
('expense-2024-09-02', 'monthly-2024-09', '660e8400-e29b-41d4-a716-446655440002', 1, 38000, '9月前端工程師薪資', '2024-09-30 10:00:00');

-- 2024年10月
INSERT INTO monthly_report_expenses (id, monthly_report_id, budget_item_id, quantity, actual_amount, notes, created_at) VALUES
('expense-2024-10-01', 'monthly-2024-10', '660e8400-e29b-41d4-a716-446655440001', 1, 82000, '10月專案經理薪資', '2024-10-31 10:00:00'),
('expense-2024-10-02', 'monthly-2024-10', '660e8400-e29b-41d4-a716-446655440002', 1, 50000, '10月前端工程師（績效獎金）', '2024-10-31 10:00:00');

-- 2024年11月
INSERT INTO monthly_report_expenses (id, monthly_report_id, budget_item_id, quantity, actual_amount, notes, created_at) VALUES
('expense-2024-11-01', 'monthly-2024-11', '660e8400-e29b-41d4-a716-446655440001', 1, 75000, '11月專案經理薪資', '2024-11-30 10:00:00'),
('expense-2024-11-02', 'monthly-2024-11', '660e8400-e29b-41d4-a716-446655440002', 1, 20000, '11月前端工程師（請假扣薪）', '2024-11-30 10:00:00');

-- 2024年12月
INSERT INTO monthly_report_expenses (id, monthly_report_id, budget_item_id, quantity, actual_amount, notes, created_at) VALUES
('expense-2024-12-01', 'monthly-2024-12', '660e8400-e29b-41d4-a716-446655440001', 1, 85000, '12月專案經理薪資', '2024-12-31 10:00:00'),
('expense-2024-12-02', 'monthly-2024-12', '660e8400-e29b-41d4-a716-446655440002', 1, 43000, '12月前端工程師薪資', '2024-12-31 10:00:00');

-- 3. 更新 budget_items 表的 spent_amount（觸發器應該會自動更新，但手動更新確保一致性）
-- 首先觸發手動更新以確保 spent_amount 正確
UPDATE budget_items 
SET spent_amount = (
    SELECT COALESCE(SUM(actual_amount), 0)
    FROM monthly_report_expenses mre
    WHERE mre.budget_item_id = budget_items.id
),
updated_at = NOW()
WHERE id IN (
    SELECT DISTINCT budget_item_id 
    FROM monthly_report_expenses 
    WHERE budget_item_id IS NOT NULL
);

-- 4. 為另一個專案也創建一些測試數據（官網改版專案）
INSERT INTO monthly_reports (id, project_id, report_year, report_month, total_budget, total_actual, variance, notes, created_at, updated_at) VALUES
('monthly-web-2024-06', '550e8400-e29b-41d4-a716-446655440002', 2024, 6, 80000, 75000, -5000, '官網改版6月報告', '2024-06-30 23:59:59', NOW()),
('monthly-web-2024-07', '550e8400-e29b-41d4-a716-446655440002', 2024, 7, 80000, 82000, 2000, '官網改版7月報告', '2024-07-31 23:59:59', NOW()),
('monthly-web-2024-08', '550e8400-e29b-41d4-a716-446655440002', 2024, 8, 80000, 68000, -12000, '官網改版8月報告', '2024-08-31 23:59:59', NOW());

INSERT INTO monthly_report_expenses (id, monthly_report_id, budget_item_id, quantity, actual_amount, notes, created_at) VALUES
('expense-web-2024-06-01', 'monthly-web-2024-06', '770e8400-e29b-41d4-a716-446655440001', 1, 60000, '6月網頁設計師薪資', '2024-06-30 10:00:00'),
('expense-web-2024-06-02', 'monthly-web-2024-06', '770e8400-e29b-41d4-a716-446655440010', 1, 15000, '6月網站託管費', '2024-06-30 10:00:00'),

('expense-web-2024-07-01', 'monthly-web-2024-07', '770e8400-e29b-41d4-a716-446655440001', 1, 65000, '7月網頁設計師薪資', '2024-07-31 10:00:00'),
('expense-web-2024-07-02', 'monthly-web-2024-07', '770e8400-e29b-41d4-a716-446655440010', 1, 17000, '7月網站託管費', '2024-07-31 10:00:00'),

('expense-web-2024-08-01', 'monthly-web-2024-08', '770e8400-e29b-41d4-a716-446655440001', 1, 55000, '8月網頁設計師薪資', '2024-08-31 10:00:00'),
('expense-web-2024-08-02', 'monthly-web-2024-08', '770e8400-e29b-41d4-a716-446655440010', 1, 13000, '8月網站託管費', '2024-08-31 10:00:00');

-- 更新官網專案的 spent_amount
UPDATE budget_items 
SET spent_amount = (
    SELECT COALESCE(SUM(actual_amount), 0)
    FROM monthly_report_expenses mre
    WHERE mre.budget_item_id = budget_items.id
),
updated_at = NOW()
WHERE project_id = '550e8400-e29b-41d4-a716-446655440002';

-- 完成
SELECT '月度趨勢測試數據創建完成！' as status;
