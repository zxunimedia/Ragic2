# Ragic2 客戶管理系統 - Vercel 部署指南

## 目前狀況

您的 Vercel 部署出現 404 錯誤（DEPLOYMENT_NOT_FOUND），這表示部署已被刪除或需要重新建立。

## 解決方案：透過 Vercel 控制台重新部署（最簡單）

### 步驟 1：登入 Vercel

1. 前往 [Vercel 控制台](https://vercel.com/dashboard)
2. 使用您的帳號登入

### 步驟 2：匯入 GitHub 專案

1. 點擊右上角的「Add New...」→「Project」
2. 在「Import Git Repository」區域，點擊「Continue with GitHub」
3. 如果是第一次使用，需要授權 Vercel 存取您的 GitHub 帳號
4. 找到並選擇 `zxunimedia/Ragic2` 儲存庫
5. 點擊「Import」

### 步驟 3：設定專案

在專案設定頁面，進行以下設定：

#### 基本設定
- **Project Name**: `ragic2-orchids-frontend-backend`（或您喜歡的名稱）
- **Framework Preset**: Next.js
- **Root Directory**: `orchids-frontend-backend`（⚠️ 重要！必須設定）

#### Build 設定
- **Build Command**: `pnpm run build`（應該會自動偵測）
- **Output Directory**: `.next`（應該會自動偵測）
- **Install Command**: `pnpm install`（應該會自動偵測）

#### 環境變數（Environment Variables）

點擊「Environment Variables」展開，新增以下變數：

| Name | Value | Environment |
|------|-------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | 您的 Supabase 專案 URL | Production |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 您的 Supabase Anon Key | Production |

**如何取得 Supabase 環境變數**：
1. 登入 [Supabase 控制台](https://supabase.com/dashboard)
2. 選擇您的專案
3. 點擊左側選單的「Settings」→「API」
4. 複製「Project URL」和「anon public」金鑰

### 步驟 4：部署

1. 確認所有設定正確後，點擊「Deploy」
2. 等待部署完成（通常需要 2-5 分鐘）
3. 部署成功後，您會看到一個網址，例如：`https://ragic2-orchids-frontend-backend.vercel.app`

### 步驟 5：測試

1. 點擊部署網址
2. 應該會看到首頁
3. 前往 `/customers` 測試客戶管理功能

---

## 方案二：使用 Vercel CLI（進階）

如果您偏好使用指令列，可以按照以下步驟：

### 1. 安裝 Vercel CLI

```bash
npm install -g vercel
```

### 2. 登入 Vercel

```bash
vercel login
```

### 3. 切換到專案目錄

```bash
cd /path/to/Ragic2/orchids-frontend-backend
```

**Windows 範例**：
```bash
cd C:\Users\User\Documents\Ragic2\orchids-frontend-backend
```

### 4. 設定環境變數

建立 `.env.local` 檔案：

```bash
NEXT_PUBLIC_SUPABASE_URL=您的_Supabase_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=您的_Supabase_Anon_Key
```

### 5. 部署到 Vercel

```bash
vercel --prod
```

按照提示完成設定：
- Set up and deploy? **Y**
- Which scope? 選擇您的帳號
- Link to existing project? **N**
- What's your project's name? `ragic2-orchids-frontend-backend`
- In which directory is your code located? `./`
- Want to override the settings? **N**

---

## 方案三：使用 GitHub Actions 自動部署（已設定）

我已經為您建立了 GitHub Actions 工作流程（`.github/workflows/deploy.yml`），但需要先設定 Vercel Token：

### 1. 取得 Vercel Token

1. 登入 [Vercel 控制台](https://vercel.com/dashboard)
2. 點擊右上角頭像 → 「Settings」
3. 點擊左側選單的「Tokens」
4. 點擊「Create Token」
5. 輸入 Token 名稱（例如：`GitHub Actions`）
6. 選擇 Scope：`Full Account`
7. 點擊「Create」
8. **立即複製 Token**（只會顯示一次！）

### 2. 設定 GitHub Secret

1. 前往您的 GitHub 儲存庫：https://github.com/zxunimedia/Ragic2
2. 點擊「Settings」→「Secrets and variables」→「Actions」
3. 點擊「New repository secret」
4. Name: `VERCEL_TOKEN`
5. Secret: 貼上剛才複製的 Vercel Token
6. 點擊「Add secret」

### 3. 觸發部署

設定完成後，每次您推送程式碼到 `main` 分支，GitHub Actions 就會自動部署到 Vercel。

您也可以手動觸發：
1. 前往 GitHub 儲存庫的「Actions」頁面
2. 選擇「Deploy to Vercel」工作流程
3. 點擊「Run workflow」

---

## 常見問題

### Q1: 部署後出現 500 錯誤

**原因**：環境變數未設定或設定錯誤。

**解決方案**：
1. 前往 Vercel 專案設定
2. 點擊「Settings」→「Environment Variables」
3. 確認 `NEXT_PUBLIC_SUPABASE_URL` 和 `NEXT_PUBLIC_SUPABASE_ANON_KEY` 已正確設定
4. 重新部署

### Q2: 客戶列表無法載入

**原因**：Supabase 資料庫連線問題。

**解決方案**：
1. 檢查 Supabase 專案是否正常運作
2. 確認環境變數是否正確
3. 檢查瀏覽器 Console 的錯誤訊息

### Q3: 部署成功但頁面是空白的

**原因**：Root Directory 設定錯誤。

**解決方案**：
1. 前往 Vercel 專案設定
2. 點擊「Settings」→「General」
3. 在「Root Directory」欄位輸入：`orchids-frontend-backend`
4. 點擊「Save」
5. 重新部署

---

## 建議

我**強烈建議使用方案一**（透過 Vercel 控制台），因為：

1. ✅ 最簡單、最直覺
2. ✅ 不需要安裝任何工具
3. ✅ 可以直接在網頁上設定所有參數
4. ✅ 設定完成後，每次推送程式碼到 GitHub 都會自動部署

---

## 需要協助？

如果您在部署過程中遇到任何問題，請提供：

1. 錯誤訊息截圖
2. Vercel 部署日誌
3. 您使用的方案（方案一、二或三）

我會立即協助您解決！
