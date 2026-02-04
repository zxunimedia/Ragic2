# 支出彙總回填功能 - 快速測試指南

## 🚀 快速開始

### **步驟 1：資料庫設置**

在 Supabase SQL Editor 中執行以下腳本：

```sql
-- 1. 添加 spent_amount 欄位
ALTER TABLE budget_items 
ADD COLUMN IF NOT EXISTS spent_amount BIGINT DEFAULT 0;

-- 2. 創建觸發器函數
CREATE OR REPLACE FUNCTION update_budget_item_spent_amount()
RETURNS TRIGGER AS $$
DECLARE
    project_id_var UUID;
    category_var TEXT;
    item_name_var TEXT;
    total_spent BIGINT;
BEGIN
    SELECT bi.project_id, bi.category, bi.item_name
    INTO project_id_var, category_var, item_name_var
    FROM budget_items bi
    WHERE bi.id = NEW.budget_item_id;
    
    SELECT COALESCE(SUM(mre.actual_amount), 0)
    INTO total_spent
    FROM monthly_report_expenses mre
    JOIN monthly_reports mr ON mre.monthly_report_id = mr.id
    JOIN budget_items bi ON mre.budget_item_id = bi.id
    WHERE bi.project_id = project_id_var
      AND bi.category = category_var
      AND bi.item_name = item_name_var;
    
    UPDATE budget_items 
    SET spent_amount = total_spent,
        updated_at = NOW()
    WHERE project_id = project_id_var
      AND category = category_var
      AND item_name = item_name_var;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. 創建觸發器
CREATE TRIGGER trigger_update_spent_amount_on_insert
    AFTER INSERT ON monthly_report_expenses
    FOR EACH ROW
    EXECUTE FUNCTION update_budget_item_spent_amount();

CREATE TRIGGER trigger_update_spent_amount_on_update
    AFTER UPDATE ON monthly_report_expenses
    FOR EACH ROW
    EXECUTE FUNCTION update_budget_item_spent_amount();

CREATE TRIGGER trigger_update_spent_amount_on_delete
    AFTER DELETE ON monthly_report_expenses
    FOR EACH ROW
    EXECUTE FUNCTION update_budget_item_spent_amount();
```

### **步驟 2：啟動專案**

```bash
cd orchids-projects/orchids-frontend-backend
npm install
npm run dev
```

### **步驟 3：添加演示數據（可選）**

在 Supabase SQL Editor 中執行 `demo-data.sql` 文件內容。

## 🧪 功能測試

### **測試場景 1：創建預算項目**

1. 訪問：`http://localhost:3000/budget`
2. 點擊「新增預算項目」
3. 填寫以下信息：
   - 分類：人事費
   - 工作事項：測試工程師
   - 數量：1
   - 單位：個月
   - 單價：50000
4. 點擊「儲存」

**預期結果**：
- ✅ 新項目出現在預算表格中
- ✅ 預算金額：$50,000
- ✅ 已執行金額：$0
- ✅ 執行率：0%

### **測試場景 2：創建月報**

1. 訪問：`http://localhost:3000/monthly-report`
2. 選擇專案（例如：「MOC 專案管理系統」）
3. 點擊「新建月報」
4. 在項目說明下拉選單中選擇剛才創建的預算項目
5. 填寫實際支出：45000
6. 點擊「創建月報」

**預期結果**：
- ✅ 月報創建成功提示
- ✅ 顯示更新了多少個預算項目
- ✅ 自動跳轉回月報列表

### **測試場景 3：驗證執行率回填**

1. 返回：`http://localhost:3000/budget`
2. 刷新頁面（F5）

**預期結果**：
- ✅ 測試工程師項目顯示已執行金額：$45,000
- ✅ 執行率顯示：90%
- ✅ 執行率標籤為綠色（未超預算）
- ✅ 統計面板更新：
  - 預算總額包含新項目
  - 已執行金額顯示總支出
  - 整體執行率更新

### **測試場景 4：測試超預算**

1. 創建另一個預算項目：單價 30000
2. 創建月報，實際支出：35000（超預算 5000）
3. 返回預算頁面查看

**預期結果**：
- ✅ 該項目執行率：117%（紅色標籤）
- ✅ 統計面板顯示整體執行率可能超過 100%

### **測試場景 5：驗證觸發器**

1. 在資料庫中手動修改 `monthly_report_expenses` 表的實際支出金額
2. 返回預算頁面查看是否自動更新

**預期結果**：
- ✅spent_amount 自動重新計算
- ✅執行率自動更新

## 🔍 調試技巧

### **檢查資料庫觸發器**

```sql
-- 查看觸發器是否存在
SELECT trigger_name, event_manipulation, event_object_table
FROM information_schema.triggers
WHERE trigger_name LIKE '%spent_amount%';
```

### **手動觸發計算**

```sql
-- 為特定項目手動計算spent_amount
UPDATE budget_items 
SET spent_amount = (
    SELECT COALESCE(SUM(actual_amount), 0)
    FROM monthly_report_expenses mre
    JOIN budget_items bi ON mre.budget_item_id = bi.id
    WHERE bi.id = 'your-budget-item-id'
)
WHERE id = 'your-budget-item-id';
```

### **查看執行日誌**

在瀏覽器開發者工具的 Console 中查看：
- API 請求和響應
- 錯誤信息
- 數據流轉過程

### **API 測試**

使用 Postman 或 curl 測試 API：

```bash
# 測試月報創建
curl -X POST http://localhost:3000/api/monthly-reports \
  -H "Content-Type: application/json" \
  -d '{
    "project_id": "your-project-id",
    "year": 2024,
    "month": 12,
    "expenses": [
      {
        "budget_item_id": "your-budget-item-id",
        "category": "人事費",
        "item_name": "測試工程師",
        "quantity": 1,
        "unit": "個月",
        "unit_price": 50000,
        "actual_amount": 45000,
        "description": "測試支出"
      }
    ],
    "notes": "測試月報"
  }'
```

## ⚠️ 常見問題解決

### **問題 1：執行率不更新**

**原因**：觸發器未正確創建
**解決**：
```sql
-- 重新創建觸發器
DROP TRIGGER IF EXISTS trigger_update_spent_amount_on_insert ON monthly_report_expenses;
-- 重新執行觸發器創建腳本
```

### **問題 2：API 提交失敗**

**檢查項目**：
- 專案 ID 是否正確
- 預算項目是否存在
- 網路連接是否正常
- 瀏覽器 Console 錯誤信息

### **問題 3：界面顯示異常**

**解決方法**：
- 清除瀏覽器快取
- 重新啟動開發服務器
- 檢查瀏覽器開發者工具錯誤

### **問題 4：數據不同步**

**原因**：前端快取問題
**解決**：刷新頁面（F5）

## 📊 測試檢查清單

- [ ] 資料庫觸發器創建成功
- [ ] 預算項目創建正常
- [ ] 月報創建成功
- [ ] 執行率正確計算
- [ ] 顏色編碼正常（綠色≤100%，紅色>100%）
- [ ] 統計面板數據正確
- [ ] 超預算項目正確標示
- [ ] 數據持久化正常
- [ ] 頁面響應式設計正常

## 🎯 測試成功標準

**基礎功能**：
- ✅ 能夠創建預算項目
- ✅ 能夠創建月報
- ✅ 執行率正確計算
- ✅ 數據正確回填

**進階功能**：
- ✅ 超預算項目正確標示
- ✅ 統計數據準確
- ✅ 觸發器自動工作
- ✅ 用戶體驗流暢

**性能要求**：
- ✅ 頁面載入快速（<3秒）
- ✅ API 響應迅速（<1秒）
- ✅ 數據更新即時

完成以上測試後，「支出彙總回填」功能即可正式投入使用！🎉
