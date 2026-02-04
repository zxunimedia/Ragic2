-- Migration: add_payment_status_and_notes
-- Created at: 1769319516

ALTER TABLE project_payments 
ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT '',
ADD COLUMN IF NOT EXISTS notes TEXT DEFAULT '';;