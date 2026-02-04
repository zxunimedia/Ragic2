# MOC 專案管理系統 - 預算表格功能

這是一個為 MOC 專案管理系統新增的預算表格功能模組，提供了完整的預算管理和月報系統。

## 📋 功能概述

### 🏗️ 核心功能
1. **專案管理** - 建立和管理專案
2. **預算項目管理** - 類似 Excel 的預算表格
3. **預算分類** - 按「人事費」「業務費」「雜支」分類
4. **自動計算** - 數量 × 單價 = 小計
5. **月報系統** - 支出明細與預算連動
6. **下拉選單** - 月報項目從預算表獲取

### 📊 資料庫結構

#### projects 表
```sql
- id (uuid, primary key)
- name (text, not null)
- description (text)
- start_date (date)
- end_date (date)
- status (text: 'active'|'completed'|'suspended')
- total_budget (integer)
- created_at, updated_at (timestamp)
```

#### budget_items 表
```sql
- id (uuid, primary key)
- project_id (uuid, references projects)
- category (text: '人事費'|'業務費'|'雜支')
- item_name (text, not null)
- quantity (integer)
- unit (text)
- unit_price (integer)
- total_price (integer, generated: quantity * unit_price)
- description (text)
- created_at, updated_at (timestamp)
```

#### monthly_reports 表
```sql
- id (uuid, primary key)
- project_id (uuid, references projects)
- year (integer)
- month (integer)
- report_date (date)
- created_at, updated_at (timestamp)
```

#### monthly_report_expenses 表
```sql
- id (uuid, primary key)
- report_id (uuid, references monthly_reports)
- budget_item_id (uuid, references budget_items)
- category (text: '人事費'|'業務費'|'雜支')
- item_name (text)
- quantity (integer)
- unit (text)
- unit_price (integer)
- total_price (integer, generated)
- description (text)
- actual_amount (integer)
- variance (integer, generated: total_price - actual_amount)
- created_at, updated_at (timestamp)
```

## 🚀 安裝和設置

### 1. 資料庫設置
執行 `database-setup.sql` 腳本來建立資料庫表：

```sql
-- 在 Supabase SQL Editor 中執行
-- 檔案: database-setup.sql
```

### 2. 環境變量
確保以下環境變量已設置：
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
DATABASE_URL=your_database_url
```

### 3. 啟動專案
```bash
cd orchids-projects/orchids-frontend-backend
npm install
npm run dev
```

## 📱 使用說明

### 1. 預算管理頁面 (`/budget`)

#### 功能特色：
- **專案選擇** - 從下拉選單選擇專案
- **分類顯示** - 按「人事費」「業務費」「雜支」分組
- **類似 Excel** - 清晰的表格格式
- **自動計算** - 實時計算小計和總計
- **CRUD 操作** - 新增、編輯、刪除預算項目

#### 操作步驟：
1. 選擇專案
2. 查看預算統計
3. 點擊「新增預算項目」
4. 填寫表單：
   - 分類（人事費/業務費/雜支）
   - 工作事項名稱
   - 數量和單位
   - 單價（自動計算總計）
   - 描述（選填）
5. 儲存項目

### 2. 月報管理頁面 (`/monthly-report`)

#### 功能特色：
- **預算連動** - 支出項目從預算表獲取
- **下拉選單** - 可從預算項目選擇
- **實際支出** - 記錄實際支出金額
- **差異分析** - 預算 vs 實際支出
- **年月篩選** - 查看特定月份的月報

#### 操作步驟：
1. 選擇專案和年月
2. 點擊「新建月報」
3. 在支出明細中：
   - 從下拉選單選擇預算項目（可選）
   - 或手動輸入項目
   - 填寫實際支出
4. 系統自動計算差異
5. 創建月報

## 🔧 API 端點

### 專案管理
- `GET /api/projects` - 獲取所有專案
- `POST /api/projects` - 創建新專案

### 預算項目管理
- `GET /api/budget-items?projectId={id}` - 獲取專案預算項目
- `POST /api/budget-items` - 創建預算項目
- `PUT /api/budget-items/{id}` - 更新預算項目
- `DELETE /api/budget-items/{id}` - 刪除預算項目
- `PUT /api/budget-items?action=summary&projectId={id}` - 獲取預算統計

### 月報管理
- `GET /api/monthly-reports?projectId={id}` - 獲取專案月報
- `POST /api/monthly-reports` - 創建月報

### 下拉選單
- `GET /api/budget-dropdown?projectId={id}` - 獲取預算項目下拉選單數據

## 🎨 UI 組件

### 主要組件
- `BudgetTable` - 預算表格組件
- `AddBudgetItemDialog` - 新增預算項目對話框
- `EditBudgetItemDialog` - 編輯預算項目對話框
- `BudgetSummary` - 預算統計組件
- `MonthlyReportButton` - 月報按鈕
- `MonthlyReportForm` - 月報表單
- `MonthlyReportList` - 月報列表

### UI 庫
- 使用 shadcn/ui 組件庫
- Tailwind CSS 樣式
- 響應式設計
- 深色模式支持

## 📊 功能特色

### 1. 預算管理
- ✅ 分類顯示（人事費/業務費/雜支）
- ✅ 類似 Excel 的表格格式
- ✅ 自動計算（數量 × 單價）
- ✅ 小計和總計
- ✅ CRUD 操作
- ✅ 預算統計圖表

### 2. 月報系統
- ✅ 支出明細記錄
- ✅ 預算項目下拉選單
- ✅ 實際支出追蹤
- ✅ 差異分析
- ✅ 年月篩選
- ✅ 月報列表

### 3. 資料庫功能
- ✅ Row Level Security (RLS)
- ✅ 自動計算欄位
- ✅ 外鍵約束
- ✅ 索引優化
- ✅ 觸發器自動更新時間

## 🔐 安全特性

### Row Level Security (RLS)
- 所有表都啟用了 RLS
- 公開讀取政策
- 管理員寫入權限
- 數據隔離和保護

### 環境變量
- 敏感資訊通過環境變量管理
- 前端只暴露必要的公開金鑰
- 服務端使用 Service Role Key

## 🧪 測試

### 手動測試步驟：
1. **資料庫設置**
   - 執行 `database-setup.sql`
   - 檢查表是否正確創建

2. **專案功能**
   - 訪問 `/budget`
   - 創建測試專案
   - 添加預算項目

3. **月報功能**
   - 訪問 `/monthly-report`
   - 創建月報
   - 測試下拉選單功能

4. **API 測試**
   ```bash
   # 獲取專案列表
   curl http://localhost:3000/api/projects

   # 獲取預算項目
   curl "http://localhost:3000/api/budget-items?projectId={projectId}"

   # 獲取下拉選單
   curl "http://localhost:3000/api/budget-dropdown?projectId={projectId}"
   ```

## 🚀 部署

### Vercel 部署
1. 連接 GitHub 倉庫
2. 設置環境變量
3. 自動部署

### Supabase 配置
1. 確保 RLS 政策正確
2. 設置環境變量
3. 測試 API 連接

## 📞 支援

如有問題，請檢查：
1. Supabase 連接狀態
2. 環境變量設置
3. 資料庫表結構
4. API 端點響應

## 🎯 下一步開發

### 待實現功能：
1. **月報創建 API** - 完成月報創建邏輯
2. **月報詳情頁** - 查看月報詳細信息
3. **圖表分析** - 預算vs實際支出圖表
4. **匯出功能** - Excel/PDF 匯出
5. **權限管理** - 用戶角色和權限
6. **審計日誌** - 操作記錄追蹤

### 優化建議：
1. **緩存策略** - API 響應緩存
2. **分頁** - 大數據集分頁處理
3. **搜索** - 預算項目搜索功能
4. **驗證** - 前端表單驗證增強
5. **錯誤處理** - 更好的錯誤提示

---

## 📄 文件結構

```
orchids-projects/orchids-frontend-backend/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── projects/
│   │   │   ├── budget-items/
│   │   │   ├── monthly-reports/
│   │   │   └── budget-dropdown/
│   │   ├── budget/
│   │   │   └── page.tsx
│   │   └── monthly-report/
│   │       └── page.tsx
│   ├── components/
│   │   ├── BudgetTable.tsx
│   │   ├── AddBudgetItemDialog.tsx
│   │   ├── EditBudgetItemDialog.tsx
│   │   ├── BudgetSummary.tsx
│   │   ├── MonthlyReportButton.tsx
│   │   ├── MonthlyReportForm.tsx
│   │   └── MonthlyReportList.tsx
│   ├── lib/
│   │   └── supabase-enhanced.ts
│   └── types/
│       └── database.ts
├── database-setup.sql
└── README.md
```

這個預算管理系統為 MOC 專案管理提供了完整的預算規劃和月報追蹤功能，實現了預算表格與月報支出明細的無縫整合！🎉