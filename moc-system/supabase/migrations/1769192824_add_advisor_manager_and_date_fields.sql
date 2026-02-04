-- Migration: add_advisor_manager_and_date_fields
-- Created at: 1769192824

-- 新增開始日期和結束日期欄位，移除舊的 project_period
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS start_date DATE,
ADD COLUMN IF NOT EXISTS end_date DATE;

-- 新增輔導委員欄位
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS advisor_name VARCHAR(100),
ADD COLUMN IF NOT EXISTS advisor_title VARCHAR(100),
ADD COLUMN IF NOT EXISTS advisor_phone VARCHAR(50),
ADD COLUMN IF NOT EXISTS advisor_mobile VARCHAR(50),
ADD COLUMN IF NOT EXISTS advisor_email VARCHAR(100);

-- 新增主責人員欄位
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS manager_name VARCHAR(100),
ADD COLUMN IF NOT EXISTS manager_title VARCHAR(100),
ADD COLUMN IF NOT EXISTS manager_phone VARCHAR(50),
ADD COLUMN IF NOT EXISTS manager_mobile VARCHAR(50),
ADD COLUMN IF NOT EXISTS manager_email VARCHAR(100);;