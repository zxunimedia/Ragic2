-- Migration: enable_rls_and_policies
-- Created at: 1769116796


-- 啟用 RLS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE key_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE coaching_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE users_profile ENABLE ROW LEVEL SECURITY;

-- 建立檢查管理員的函數
CREATE OR REPLACE FUNCTION is_admin_or_manager()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM users_profile 
    WHERE user_id = auth.uid() 
    AND role IN ('admin', 'manager')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Projects: 外部用戶只看自己的，管理員看全部
CREATE POLICY "projects_select" ON projects FOR SELECT USING (
  assigned_user_id = auth.uid() OR is_admin_or_manager()
);
CREATE POLICY "projects_insert" ON projects FOR INSERT WITH CHECK (
  is_admin_or_manager()
);
CREATE POLICY "projects_update" ON projects FOR UPDATE USING (
  assigned_user_id = auth.uid() OR is_admin_or_manager()
);

-- Key Results: 跟隨 project 權限
CREATE POLICY "key_results_select" ON key_results FOR SELECT USING (
  EXISTS (SELECT 1 FROM projects WHERE projects.id = key_results.project_id 
    AND (projects.assigned_user_id = auth.uid() OR is_admin_or_manager()))
);
CREATE POLICY "key_results_insert" ON key_results FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM projects WHERE projects.id = key_results.project_id 
    AND (projects.assigned_user_id = auth.uid() OR is_admin_or_manager()))
);
CREATE POLICY "key_results_update" ON key_results FOR UPDATE USING (
  EXISTS (SELECT 1 FROM projects WHERE projects.id = key_results.project_id 
    AND (projects.assigned_user_id = auth.uid() OR is_admin_or_manager()))
);

-- Payments: 跟隨 project 權限
CREATE POLICY "payments_select" ON project_payments FOR SELECT USING (
  EXISTS (SELECT 1 FROM projects WHERE projects.id = project_payments.project_id 
    AND (projects.assigned_user_id = auth.uid() OR is_admin_or_manager()))
);

-- Coaching Logs: 只有管理員可見
CREATE POLICY "coaching_select" ON coaching_logs FOR SELECT USING (is_admin_or_manager());
CREATE POLICY "coaching_insert" ON coaching_logs FOR INSERT WITH CHECK (is_admin_or_manager());

-- Users Profile
CREATE POLICY "profile_select" ON users_profile FOR SELECT USING (
  user_id = auth.uid() OR is_admin_or_manager()
);
CREATE POLICY "profile_update" ON users_profile FOR UPDATE USING (user_id = auth.uid());
;