# Supabase 使用指南

## 🚀 快速開始

### 1. 環境變量配置
您的 `.env.local` 文件中已經包含必要的 Supabase 配置：

```env
NEXT_PUBLIC_SUPABASE_URL=https://xoewgtmxdwglxmallgpf.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
DATABASE_URL=postgresql://...
```

### 2. 基本使用

#### 在客戶端組件中使用
```tsx
import { supabase } from '@/lib/supabase';

export default function MyComponent() {
  const [slides, setSlides] = useState([]);
  
  useEffect(() => {
    // 獲取輪播圖數據
    const fetchSlides = async () => {
      const { data, error } = await supabase
        .from('carousel_slides')
        .select('*')
        .eq('active', true)
        .order('sort_order');
      
      if (data) setSlides(data);
    };
    
    fetchSlides();
  }, []);
}
```

#### 在 API 路由中使用
```tsx
import { NextResponse } from 'next/server';
import { supabaseService } from '@/lib/supabase-enhanced';

export async function GET() {
  const result = await supabaseService.getCarouselSlides();
  return NextResponse.json(result);
}
```

### 3. 增強功能使用

#### 使用 SupabaseService 類
```tsx
import { supabaseService } from '@/lib/supabase-enhanced';

// 獲取數據
const result = await supabaseService.getCarouselSlides();
if (result.success) {
  console.log('數據:', result.data);
} else {
  console.error('錯誤:', result.error);
}

// 創建數據
const newSlide = await supabaseService.createCarouselSlide({
  title: '新輪播圖',
  description: '這是一個新的輪播圖',
  image_url: '/images/new-slide.jpg',
  sort_order: 1,
  active: true
});
```

#### 使用類型安全
```tsx
import { Database } from '@/lib/supabase-enhanced';

// 獲取輪播圖類型的數據
type CarouselSlide = Database['public']['Tables']['carousel_slides']['Row'];

const slide: CarouselSlide = {
  id: '1',
  title: '標題',
  description: '描述',
  image_url: '/image.jpg',
  link_url: '/link',
  sort_order: 1,
  active: true,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z'
};
```

## 🛠️ 常用操作

### 認證 (Authentication)
```tsx
// 用戶登錄
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password'
});

// 用戶註冊
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password'
});

// 獲取當前用戶
const { data: { user } } = await supabase.auth.getUser();

// 登出
const { error } = await supabase.auth.signOut();
```

### 數據庫操作 (CRUD)
```tsx
// 創建 (Create)
const { data, error } = await supabase
  .from('table_name')
  .insert([{ name: '新記錄' }])
  .select();

// 讀取 (Read)
const { data, error } = await supabase
  .from('table_name')
  .select('*')
  .eq('active', true)
  .order('created_at', { ascending: false });

// 更新 (Update)
const { data, error } = await supabase
  .from('table_name')
  .update({ name: '更新後的名稱' })
  .eq('id', 'record_id');

// 刪除 (Delete)
const { error } = await supabase
  .from('table_name')
  .delete()
  .eq('id', 'record_id');
```

### 實時訂閱
```tsx
// 訂閱數據變化
const subscription = supabase
  .channel('table_changes')
  .on('postgres_changes', 
    { 
      event: '*', 
      schema: 'public', 
      table: 'carousel_slides' 
    },
    (payload) => {
      console.log('數據變化:', payload);
    }
  )
  .subscribe();

// 取消訂閱
subscription.unsubscribe();
```

### 文件存儲
```tsx
// 上傳文件
const { data, error } = await supabase.storage
  .from('bucket_name')
  .upload('path/to/file.jpg', file);

// 獲取文件 URL
const { data } = supabase.storage
  .from('bucket_name')
  .getPublicUrl('path/to/file.jpg');

// 下載文件
const { data, error } = await supabase.storage
  .from('bucket_name')
  .download('path/to/file.jpg');
```

## ⚠️ 安全最佳實踐

### 1. Row Level Security (RLS)
確保您的 Supabase 表啟用了 RLS 政策：

```sql
-- 啟用 RLS
ALTER TABLE carousel_slides ENABLE ROW LEVEL SECURITY;

-- 創建政策
CREATE POLICY "Anyone can view active slides" ON carousel_slides
  FOR SELECT USING (active = true);

CREATE POLICY "Only admins can modify slides" ON carousel_slides
  FOR ALL USING (auth.role() = 'authenticated');
```

### 2. 環境變量安全
- 永遠不要在前端代碼中暴露 Service Role Key
- 使用環境變量管理敏感信息
- 在生產環境中使用不同的密鑰

### 3. API 路由安全
```tsx
// 在 API 路由中驗證用戶
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';

export async function GET(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return NextResponse.json({ error: '未授權' }, { status: 401 });
  }
  
  // 處理業務邏輯
}
```

## 🔧 調試和監控

### 1. 錯誤處理
```tsx
try {
  const { data, error } = await supabase.from('table').select();
  if (error) throw error;
  return data;
} catch (error) {
  console.error('Supabase 錯誤:', error);
  throw error;
}
```

### 2. 性能監控
```tsx
// 使用 Supabase 的內置監控
const startTime = performance.now();
// ... 執行操作
const endTime = performance.now();
console.log(`操作耗時: ${endTime - startTime}ms`);
```

## 📝 常用表結構示例

### carousel_slides 表
```sql
CREATE TABLE carousel_slides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  link_url TEXT,
  sort_order INTEGER DEFAULT 0,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 添加索引
CREATE INDEX idx_carousel_slides_active ON carousel_slides(active);
CREATE INDEX idx_carousel_slides_sort_order ON carousel_slides(sort_order);
```

## 🚀 部署檢查清單

- [ ] 環境變量正確設置
- [ ] RLS 政策已配置
- [ ] 數據庫連接正常
- [ ] API 路由測試通過
- [ ] 錯誤處理完善
- [ ] 性能優化完成
- [ ] 安全檢查通過

## 📞 獲取幫助

如果您在使用過程中遇到問題，可以：

1. 檢查 Supabase Dashboard 中的日誌
2. 使用瀏覽器的開發者工具查看網絡請求
3. 檢查 Next.js 的服務器日誌
4. 查看 Supabase 官方文檔

祝您使用愉快！🎉