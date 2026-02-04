-- Migration: fix_coaching_photos_storage_policy
-- Created at: 1769319067

-- 删除旧的 RLS 策略（如果存在）
DROP POLICY IF EXISTS "coaching-photos public select" ON storage.objects;
DROP POLICY IF EXISTS "coaching-photos public insert" ON storage.objects;
DROP POLICY IF EXISTS "coaching-photos public update" ON storage.objects;
DROP POLICY IF EXISTS "coaching-photos public delete" ON storage.objects;

-- 创建新的公开访问策略
CREATE POLICY "coaching-photos public select" ON storage.objects FOR SELECT USING (bucket_id = 'coaching-photos');
CREATE POLICY "coaching-photos public insert" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'coaching-photos');
CREATE POLICY "coaching-photos public update" ON storage.objects FOR UPDATE USING (bucket_id = 'coaching-photos');
CREATE POLICY "coaching-photos public delete" ON storage.objects FOR DELETE USING (bucket_id = 'coaching-photos');

-- 确保 bucket 是公开的
UPDATE storage.buckets SET public = true WHERE id = 'coaching-photos';;