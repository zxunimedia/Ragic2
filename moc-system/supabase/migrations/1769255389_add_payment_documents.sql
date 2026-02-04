-- Migration: add_payment_documents
-- Created at: 1769255389

-- 添加第二期到第四期的檢核文件欄位
ALTER TABLE project_payments 
ADD COLUMN IF NOT EXISTS doc_revision_table boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS doc_revised_plan boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS doc_self_check boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS doc_receipt_2 boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS doc_midterm_report boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS doc_expense_1_2 boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS doc_receipt_3 boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS doc_final_report boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS doc_total_expense boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS doc_expense_3_4 boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS doc_receipt_4 boolean DEFAULT false;;