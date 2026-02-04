-- Migration: add_status_tracking_fields
-- Created at: 1769253225

-- 輔導紀錄新增修改追蹤欄位
ALTER TABLE coaching_logs ADD COLUMN IF NOT EXISTS modified_by UUID;
ALTER TABLE coaching_logs ADD COLUMN IF NOT EXISTS modified_by_name VARCHAR(255);
ALTER TABLE coaching_logs ADD COLUMN IF NOT EXISTS modified_at TIMESTAMPTZ;

-- 月報新增修改追蹤欄位
ALTER TABLE monthly_reports ADD COLUMN IF NOT EXISTS modified_by UUID;
ALTER TABLE monthly_reports ADD COLUMN IF NOT EXISTS modified_by_name VARCHAR(255);
ALTER TABLE monthly_reports ADD COLUMN IF NOT EXISTS modified_at TIMESTAMPTZ;;