-- Migration: restructure_key_results_and_coaching
-- Created at: 1769194005

-- 創建目標表（含權重）
CREATE TABLE IF NOT EXISTS objectives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL,
    vision TEXT,
    objective_name TEXT NOT NULL,
    weight_percentage INTEGER DEFAULT 0,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 修改 key_results 表增加 objective_id
ALTER TABLE key_results ADD COLUMN IF NOT EXISTS objective_id UUID;

-- 修改 coaching_logs 表
ALTER TABLE coaching_logs ADD COLUMN IF NOT EXISTS visit_method_other TEXT;
ALTER TABLE coaching_logs ADD COLUMN IF NOT EXISTS attendee_advisor BOOLEAN DEFAULT FALSE;
ALTER TABLE coaching_logs ADD COLUMN IF NOT EXISTS attendee_manager BOOLEAN DEFAULT FALSE;
ALTER TABLE coaching_logs ADD COLUMN IF NOT EXISTS attendee_representative BOOLEAN DEFAULT FALSE;
ALTER TABLE coaching_logs ADD COLUMN IF NOT EXISTS attendee_other BOOLEAN DEFAULT FALSE;
ALTER TABLE coaching_logs ADD COLUMN IF NOT EXISTS attendee_other_desc TEXT;
ALTER TABLE coaching_logs ADD COLUMN IF NOT EXISTS seq_no INTEGER;;