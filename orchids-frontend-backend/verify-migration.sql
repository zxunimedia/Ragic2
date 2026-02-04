-- 驗證遷移結果的查詢腳本

-- 1. 檢查 guidance_records 表是否創建成功
SELECT 
    table_name,
    table_type,
    table_schema
FROM information_schema.tables 
WHERE table_name = 'guidance_records' 
    AND table_schema = 'public';

-- 2. 檢查 guidance_records 表的結構
\d guidance_records;

-- 3. 檢查 budget_items 表是否有 guidance_record_id 欄位
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'budget_items' 
    AND table_schema = 'public'
    AND column_name = 'guidance_record_id';

-- 4. 檢查 monthly_reports 表是否有 guidance_record_id 欄位
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'monthly_reports' 
    AND table_schema = 'public'
    AND column_name = 'guidance_record_id';

-- 5. 檢查 monthly_report_expenses 表是否有 guidance_record_id 欄位
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'monthly_report_expenses' 
    AND table_schema = 'public'
    AND column_name = 'guidance_record_id';

-- 6. 檢查外鍵約束是否建立
SELECT
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    tc.constraint_name
FROM 
    information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND tc.table_name IN ('budget_items', 'monthly_reports', 'monthly_report_expenses')
  AND tc.table_schema = 'public';

-- 7. 檢查視圖是否創建成功
SELECT table_name, table_schema
FROM information_schema.views 
WHERE table_name LIKE '%guidance%'
ORDER BY table_schema, table_name;

-- 8. 檢查索引是否創建
SELECT schemaname, tablename, indexname, indexdef
FROM pg_indexes 
WHERE tablename IN ('budget_items', 'monthly_reports', 'monthly_report_expenses')
    AND indexname LIKE '%guidance%';

-- 9. 檢查是否有示例數據
SELECT COUNT(*) as guidance_records_count FROM guidance_records;

-- 10. 測試視圖是否可以查詢
SELECT 'budget_items_with_guidance' as view_name, COUNT(*) as record_count
FROM budget_items_with_guidance
UNION ALL
SELECT 'monthly_reports_with_guidance' as view_name, COUNT(*) as record_count
FROM monthly_reports_with_guidance
UNION ALL
SELECT 'monthly_report_expenses_with_guidance' as view_name, COUNT(*) as record_count
FROM monthly_report_expenses_with_guidance;