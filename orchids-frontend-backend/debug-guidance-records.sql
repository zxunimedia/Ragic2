-- 調試 guidance_records 錯誤的查詢腳本

-- 1. 檢查當前的搜尋路徑
SELECT current_schema() as current_schema, 
       current_schemas(true) as search_path;

-- 2. 檢查 public schema 中的所有表格
SELECT table_schema, table_name, table_type
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;

-- 3. 查找 guidance_records 相關的表格（不區分大小寫）
SELECT table_schema, table_name, table_type
FROM information_schema.tables 
WHERE table_name ILIKE '%guidance%'
ORDER BY table_schema, table_name;

-- 4. 檢查 budget_items 表是否存在及其結構
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'budget_items' AND table_schema = 'public'
ORDER BY ordinal_position;

-- 5. 檢查 monthly_reports 表是否存在及其結構
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'monthly_reports' AND table_schema = 'public'
ORDER BY ordinal_position;

-- 6. 檢查 monthly_report_expenses 表是否存在及其結構
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'monthly_report_expenses' AND table_schema = 'public'
ORDER BY ordinal_position;

-- 7. 查找外鍵約束
SELECT
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name 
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

-- 8. 檢查是否有 guidance_records 類型的數據
SELECT 'guidance_records' as table_name, COUNT(*) as record_count
FROM information_schema.tables 
WHERE table_name = 'guidance_records' AND table_schema = 'public'
UNION ALL
SELECT 'Total tables in public' as table_name, COUNT(*) as record_count
FROM information_schema.tables 
WHERE table_schema = 'public';