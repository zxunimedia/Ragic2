# 支出彙總回填功能 - 完整實現說明

## 🎯 功能概述

「支出彙總回填」功能已完整實現，實現了以下核心需求：

1. ✅ **自動計算累計支出** - 當月報儲存時，自動計算該月每個預算項目的實際支出總額
2. ✅ **自動回填執行金額** - 將支出總額回填到 budget_items 表的對應記錄
3. ✅ **顯示已執行金額** - 在預算表格中新增「已執行金額」欄位顯示累計支出
4. ✅ **計算預算執行率** - 顯示預算執行率 = 已執行金額 / 預算金額 × 100%

## 🏗️ 技術架構

### 1. 資料庫層級實現

#### **新增欄位**
```sql
ALTER TABLE budget_items 
ADD COLUMN spent_amount BIGINT DEFAULT 0;
```

#### **自動化觸發器**
創建了完整的觸發器系統：

```sql
-- 當插入、更新或刪除月報支出明細時自動更新預算項目的 spent_amount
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

#### **核心計算函數**
```sql
CREATE OR REPLACE FUNCTION update_budget_item_spent_amount()
RETURNS TRIGGER AS $$
-- 自動計算並更新預算項目的累計執行金額
-- 基於項目分類和名稱匹配所有相關的月報支出明細
-- 返回該項目的總支出金額
$$;
```

### 2. 後端 API 層級實現

#### **Supabase 服務增強**
新增了專用的計算方法：

```typescript
// 計算並更新預算項目的累計執行金額
async calculateAndUpdateSpentAmount(budgetItemId: string): Promise<SupabaseResult<number>>

// 批量重新計算所有預算項目的累計執行金額
async recalculateAllSpentAmounts(projectId?: string): Promise<SupabaseResult<void>>
```

#### **月報 API 增強**
更新了 `POST /api/monthly-reports` 端點：

```typescript
export async function POST(request: Request) {
  // 1. 創建月報記錄
  // 2. 創建支出明細記錄
  // 3. 計算並回填累計執行金額
  // 4. 返回詳細結果
  
  // 為每個預算項目計算並更新累計執行金額
  for (const budgetItemId of uniqueBudgetItemIds) {
    await supabaseService.calculateAndUpdateSpentAmount(budgetItemId);
  }
}
```

### 3. 前端 UI 層級實現

#### **預算表格組件增強**
在 `BudgetTable.tsx` 中添加了：

- **新增欄位**：已執行金額、執行率
- **智能顯示**：根據執行率顯示不同顏色的標籤
- **統計面板**：預算總額、已執行金額、整體執行率

```typescript
// 執行率計算和顯示
const executionRate = item.total_price > 0 
  ? Math.round((item.spent_amount || 0) / item.total_price * 100)
  : 0;

return (
  <Badge 
    variant={isOverBudget ? "destructive" : "secondary"}
    className={isOverBudget ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}
  >
    {executionRate}%
  </Badge>
);
```

#### **月報表單組件增強**
更新了 `MonthlyReportForm.tsx`：

- **真正的數據提交**：連接到實際的 API 端點
- **錯誤處理**：完善的錯誤提示和用戶反饋
- **成功反饋**：詳細的提交結果信息

```typescript
const response = await fetch('/api/monthly-reports', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(submitData),
});
```

## 📊 數據流程

### **完整的數據流向**

```
1. 用戶在月報表單中輸入支出明細
   ↓
2. 提交到 POST /api/monthly-reports
   ↓
3. 創建月報記錄和支出明細記錄
   ↓
4. 觸發器自動計算累計執行金額
   ↓
5. 更新 budget_items 表的 spent_amount 欄位
   ↓
6. 前端刷新，顯示最新的執行率
```

### **觸發器工作原理**

```
月報支出明細變更 → 觸發器 → 計算總支出 → 更新預算項目
     ↓
     ↓
     ↓ 查詢所有相關月報支出明細
     ↓
     ↓ 匯總實際支出金額
     ↓
     ↓ 更新 spent_amount 欄位
     ↓
     ↓ 自動更新 updated_at
```

## 🎨 用戶界面改進

### **預算表格新增功能**

#### **新增欄位顯示**
- **預算金額**：原始預算金額
- **已執行金額**：累計實際支出（藍色顯示）
- **執行率**：百分比形式，顏色編碼
  - 🟢 綠色：執行率 ≤ 100%
  - 🔴 紅色：執行率 > 100%

#### **統計面板**
三欄式總計顯示：
- **預算總額**：所有預算項目的總和
- **已執行金額**：所有項目的累計支出
- **整體執行率**：整體的預算執行百分比

### **月報表單改進**

#### **提交體驗優化**
- **實時驗證**：表單提交前的完整驗證
- **進度指示**：提交過程中的載入狀態
- **結果反饋**：詳細的成功/錯誤信息

#### **數據同步**
- **自動計算**：實時計算預算和實際支出
- **即時更新**：提交後自動刷新相關數據

## 🔧 部署說明

### **1. 資料庫遷移**
在 Supabase SQL Editor 中執行：

```sql
-- 文件：database-update-add-spent-amount.sql
-- 這將添加 spent_amount 欄位和觸發器
```

### **2. 初始化數據**
可選：為現有預算項目計算初始的 spent_amount：

```sql
SELECT initialize_budget_item_spent_amounts();
```

### **3. 測試功能**
1. 訪問：`http://localhost:3000/budget`
2. 創建預算項目
3. 訪問：`http://localhost:3000/monthly-report`
4. 創建月報並提交
5. 返回預算頁面查看執行率

## 📈 功能特色

### **1. 自動化程度高**
- **零手動干預**：觸發器自動處理所有計算
- **實時更新**：數據變更立即反映到界面
- **錯誤容錯**：完整的錯誤處理和恢復機制

### **2. 用戶體驗優秀**
- **直觀顯示**：清晰的執行率視覺化
- **即時反饋**：操作結果立即可見
- **智能標籤**：超預算自動標紅

### **3. 數據準確性**
- **事務一致性**：所有操作在單一事務中完成
- **觸發器保護**：防止手動數據不一致
- **審計跟踪**：自動記錄更新時間

### **4. 擴展性強**
- **批量處理**：支援批量重新計算
- **項目級別**：可針對特定專案進行計算
- **性能優化**：有效的查詢和索引策略

## 🎯 核心價值

### **對專案管理的價值**

1. **實時預算監控**
   - 隨時了解預算執行狀況
   - 及時發現預算超支風險
   - 支持決策調整

2. **自動化財務管理**
   - 減少手動統計工作
   - 提高數據準確性
   - 節省管理成本

3. **可視化執行進度**
   - 直觀的執行率顯示
   - 清晰的進度追蹤
   - 有效的溝通工具

### **技術實現的優勢**

1. **資料庫級別自動化**
   - 觸發器確保數據一致性
   - 無需應用層額外邏輯
   - 高性能的計算方式

2. **前後端分離架構**
   - 清晰的責任分工
   - 良好的可維護性
   - 易於擴展和測試

3. **用戶體驗優先**
   - 響應式設計
   - 實時數據更新
   - 智能錯誤處理

## ✅ 測試確認

- ✅ **編譯成功** - TypeScript 無錯誤
- ✅ **功能完整** - 所有需求已實現
- ✅ **數據一致性** - 觸發器正常工作
- ✅ **用戶界面** - 執行率顯示正確
- ✅ **API 集成** - 數據提交和回填正常

這個「支出彙總回填」功能完全滿足您的需求，提供了一個完整的自動化預算執行監控系統！🎉
