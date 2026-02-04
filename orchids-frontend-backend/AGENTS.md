## Project Summary
這是一個為「李孟居」量身打造的產業整合平台，專注於國防科技、無人機供應鏈與碳基複合材料領域。平台提供最新的產業資訊、顧問服務介紹以及媒體報導。

## Tech Stack
- **Frontend**: Next.js (App Router), Tailwind CSS, Framer Motion, Lucide React, Embla Carousel
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Styling**: Tailwind CSS with custom theme variables

## Architecture
- `src/app/api`: 包含輪播圖、服務與新聞的 API 路由。
- `src/components`: 封裝了導覽列、輪播圖、各個區塊（國防、個人簡介、服務、新聞）以及頁腳。
- `src/lib`: 包含 Supabase 客戶端初始化。
- `public/assets/images`: 存放靜態圖片資源（預期路徑）。

## User Preferences
- 使用 Noto Sans TC 作為主要字體。
- 採用深色系主題，輔以金色作為強調色。
- 偏好使用現代化、具備動畫效果的 UI。

## Project Guidelines
- 保持 'use client' 指令的最小化使用，僅在需要互動性的組件中使用。
- 使用 Supabase 作為主要的數據庫與身份驗證工具（預留）。
- 程式碼風格應保持簡潔，並遵循 Next.js 的最佳實踐。

## Common Patterns
- API 路由統一返回 `{ success: boolean, data: any, error?: string }` 格式。
- 組件開發優先考慮響應式設計，確保在不同設備上的視覺效果。
