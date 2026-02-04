-- 為 budget_items 表添加累計執行金額欄位
-- 此腳本用於添加支出彙總回填功能

-- 1. 為 budget_items 表添加新欄位
ALTER TABLE budget_items 
ADD COLUMN IF NOT EXISTS spent_amount BIGINT DEFAULT 0;

-- 2. 為 spent_amount 欄位添加註釋
COMMENT ON COLUMN budget_items.spent_amount IS '累計執行金額（從月報支出明細自動計算並回填）';

-- 3. 創建觸發器函數，當插入、更新或刪除月報支出明細時自動更新預算項目的 spent_amount
CREATE OR REPLACE FUNCTION update_budget_item_spent_amount()
RETURNS TRIGGER AS $$
DECLARE
    project_id_var UUID;
    category_var TEXT;
    item_name_var TEXT;
    total_spent BIGINT;
BEGIN
    -- 獲取相關預算項目的基本信息
    SELECT bi.project_id, bi.category, bi.item_name
    INTO project_id_var, category_var, item_name_var
    FROM budget_items bi
    WHERE bi.id = NEW.budget_item_id;
    
    -- 計算該預算項目的總支出金額
    SELECT COALESCE(SUM(mre.actual_amount), 0)
    INTO total_spent
    FROM monthly_report_expenses mre
    JOIN monthly_reports mr ON mre.monthly_report_id = mr.id
    JOIN budget_items bi ON mre.budget_item_id = bi.id
    WHERE bi.project_id = project_id_var
      AND bi.category = category_var
      AND bi.item_name = item_name_var;
    
    -- 更新預算項目的 spent_amount
    UPDATE budget_items 
    SET spent_amount = total_spent,
        updated_at = NOW()
    WHERE project_id = project_id_var
      AND category = category_var
      AND item_name = item_name_var;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. 創建觸發器（INSERT）
DROP TRIGGER IF EXISTS trigger_update_spent_amount_on_insert ON monthly_report_expenses;
CREATE TRIGGER trigger_update_spent_amount_on_insert
    AFTER INSERT ON monthly_report_expenses
    FOR EACH ROW
    EXECUTE FUNCTION update_budget_item_spent_amount();

-- 5. 創建觸發器（UPDATE）
DROP TRIGGER IF EXISTS trigger_update_spent_amount_on_update ON monthly_report_expenses;
CREATE TRIGGER trigger_update_spent_amount_on_update
    AFTER UPDATE ON monthly_report_expenses
    FOR EACH ROW
    EXECUTE FUNCTION update_budget_item_spent_amount();

-- 6. 創建觸發器（DELETE）
DROP TRIGGER IF EXISTS trigger_update_spent_amount_on_delete ON monthly_report_expenses;
CREATE TRIGGER trigger_update_spent_amount_on_delete
    AFTER DELETE ON monthly_report_expenses
    FOR EACH ROW
    EXECUTE FUNCTION update_budget_item_spent_amount();

-- 7. 創建初始化函數，為現有預算項目計算 spent_amount
CREATE OR REPLACE FUNCTION initialize_budget_item_spent_amounts()
RETURNS void AS $$
DECLARE
    budget_item RECORD;
    total_spent BIGINT;
BEGIN
    -- 遍歷所有預算項目
    FOR budget_item IN SELECT * FROM budget_items LOOP
        -- 計算該預算項目的總支出金額
        SELECT COALESCE(SUM(mre.actual_amount), 0)
        INTO total_spent
        FROM monthly_report_expenses mre
        JOIN budget_items bi ON mre.budget_item_id = bi.id
        WHERE bi.project_id = budget_item.project_id
          AND bi.category = budget_item.category
          AND bi.item_name = budget_item.item_name;
        
        -- 更新預算項目的 spent_amount
        UPDATE budget_items 
        SET spent_amount = total_spent,
            updated_at = NOW()
        WHERE id = budget_item.id;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- 8. 執行初始化（可選）
-- SELECT initialize_budget_item_spent_amounts();

-- 完成
SELECT '資料庫更新完成：已添加 spent_amount 欄位和觸發器' as status;
