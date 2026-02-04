-- Migration: add_implementation_type
-- Created at: 1769193079

ALTER TABLE projects ADD COLUMN IF NOT EXISTS implementation_type VARCHAR(20);;