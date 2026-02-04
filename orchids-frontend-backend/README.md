# MOC 專案管理系統

這是一個基於 Next.js 15 的 MOC（變更管理訂單）專案管理系統，集成了預算管理和月度報告功能。

## 系統功能

### 📊 核心功能模組

#### 1. 專案管理
- 專案基本資訊管理
- 專案生命週期追蹤
- 多專案並存管理

#### 2. 預算管理系統
- 預算項目建立與管理
- 預算執行率計算
- 預算 vs 實際支出對比
- 預算餘額即時顯示
- Excel 風格的預算表格界面

#### 3. 月度報告系統
- 月度支出記錄
- 支出明細管理
- 預算項目下拉選單整合
- 支出彙總自動回填
- 月度執行摘要

#### 4. 預算執行報表
- 綜合預算執行分析
- 分類統計（人事成本、設備成本、其他支出）
- 超預算項目警示
- **月度執行趨勢圖表**
  - 交互式折線圖顯示月度支出趨勢
  - 累計支出計算
  - 預算參考線
  - 統計摘要（平均值、最高、最低支出）
  - 滑鼠懸停詳細資訊

### 🎨 技術特色

- **響應式設計**：適配各種設備尺寸
- **現代化 UI**：使用 shadcn/ui 組件庫
- **類型安全**：完整的 TypeScript 支援
- **資料視覺化**：使用 Recharts 進行圖表展示
- **即時更新**：基於 Supabase 的即時資料同步

### 🛠️ 技術棧

- **前端**：Next.js 15 + TypeScript + Tailwind CSS
- **UI 組件**：shadcn/ui + Radix UI
- **圖表庫**：Recharts
- **後端**：Supabase（PostgreSQL + Row Level Security）
- **即時功能**：Supabase Realtime

### 🗄️ 資料庫架構

#### 主要資料表
- `projects`：專案基本資訊
- `budget_items`：預算項目
- `monthly_reports`：月度報告
- `monthly_report_expenses`：月度報告支出明細

#### 核心特性
- 自動計算觸發器
- Row Level Security (RLS)
- 資料完整性約束
- 複合主鍵設計

## 開始使用

### 環境準備

1. 複製專案
```bash
git clone [repository-url]
cd orchids-frontend-backend
```

2. 安裝依賴
```bash
npm install
```

3. 環境變數配置
```bash
# 複製環境變數範例
cp .env.example .env.local

# 設定 Supabase 配置
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. 資料庫設置
```bash
# 執行資料庫結構腳本
# 1. 資料庫結構
supabase db reset

# 2. 基本數據
psql -h your-host -U postgres -d postgres -f database-setup.sql

# 3. 支出計算功能
psql -h your-host -U postgres -d postgres -f database-update-add-spent-amount.sql

# 4. 測試數據（可選）
psql -h your-host -U postgres -d postgres -f monthly-trends-test-data.sql
```

### 開發伺服器

```bash
npm run dev
```

在 [http://localhost:3000](http://localhost:3000) 開啟瀏覽器查看結果。

### 構建生產版本

```bash
npm run build
npm run start
```

## 系統使用指南

### 預算管理

1. **建立專案**：在首頁點擊「建立新專案」
2. **新增預算項目**：在預算頁面點擊「新增項目」
3. **執行率追蹤**：系統自動計算預算執行率
4. **月度報告**：前往月報頁面記錄實際支出

### 報表分析

1. **預算執行報表**：查看綜合執行分析
2. **月度趨勢**：分析12個月支出趨勢
3. **分類統計**：查看不同類別支出分布
4. **超預算警示**：及時發現預算風險

### 月度趨勢圖表功能

#### 圖表特色
- **雙線顯示**：月度支出線 + 累計支出線
- **預算參考**：預算總額參考線
- **交互體驗**：滑鼠懸停顯示詳細數據
- **統計摘要**：平均、最高、最低支出統計

#### 使用方法
1. 進入「預算執行報表」頁面
2. 選擇要分析的專案
3. 滾動到「月度執行趨勢」區塊
4. 查看圖表和統計資訊
5. 使用滑鼠與圖表互動

## API 端點

### 專案管理
- `GET /api/projects` - 獲取專案列表
- `POST /api/projects` - 創建新專案
- `PUT /api/projects/[id]` - 更新專案資訊
- `DELETE /api/projects/[id]` - 刪除專案

### 預算管理
- `GET /api/budget-items` - 獲取預算項目
- `POST /api/budget-items` - 新增預算項目
- `PUT /api/budget-items/[id]` - 更新預算項目
- `DELETE /api/budget-items/[id]` - 刪除預算項目

### 月度報告
- `GET /api/monthly-reports` - 獲取月度報告
- `POST /api/monthly-reports` - 創建月度報告
- `PUT /api/monthly-reports/[id]` - 更新月度報告

### 預算報表
- `GET /api/budget-report` - 獲取預算執行報表
- `GET /api/budget-dropdown` - 獲取預算項目下拉選單

## 部署指南

### Vercel 部署（推薦）

```bash
# 安裝 Vercel CLI
npm i -g vercel

# 部署
vercel

# 設定環境變數
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
```

### Docker 部署

```bash
# 建置容器
docker build -t moc-management .

# 運行容器
docker run -p 3000:3000 -e NEXT_PUBLIC_SUPABASE_URL=your_url -e NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key moc-management
```

## 開發規範

### 程式碼風格
- 使用 TypeScript 嚴格模式
- 遵循 ESLint 規則
- 組件命名採用 PascalCase
- 文件命名採用 kebab-case

### 提交規範
- feat：新功能
- fix：錯誤修復
- docs：文件更新
- style：格式調整
- refactor：重構
- test：測試相關

## 故障排除

### 常見問題

1. **Supabase 連接失敗**
   - 檢查環境變數設定
   - 確認 Supabase 項目狀態
   - 驗證 API 金鑰有效性

2. **圖表不顯示**
   - 檢查瀏覽器控制台錯誤
   - 確認資料格式正確
   - 驗證 Recharts 依賴安裝

3. **資料計算錯誤**
   - 執行資料庫觸發器重建
   - 檢查資料完整性
   - 驗證 RLS 政策

### 效能優化

1. **圖表效能**：大量數據使用資料分頁
2. **查詢效能**：適當使用資料庫索引
3. **渲染效能**：使用 React.memo 優化組件

## 貢獻指南

1. Fork 專案
2. 建立功能分支
3. 提交變更
4. 發起 Pull Request

## 授權

本專案採用 MIT 授權條款。