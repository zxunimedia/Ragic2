-- Migration: rls_implementation_locations
-- Created at: 1769251504


ALTER TABLE project_implementation_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "locations_select" ON project_implementation_locations FOR SELECT USING (
  EXISTS (SELECT 1 FROM projects WHERE projects.id = project_implementation_locations.project_id 
    AND (projects.assigned_user_id = auth.uid() OR is_admin_or_manager()))
);

CREATE POLICY "locations_insert" ON project_implementation_locations FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM projects WHERE projects.id = project_implementation_locations.project_id 
    AND (projects.assigned_user_id = auth.uid() OR is_admin_or_manager()))
);

CREATE POLICY "locations_update" ON project_implementation_locations FOR UPDATE USING (
  EXISTS (SELECT 1 FROM projects WHERE projects.id = project_implementation_locations.project_id 
    AND (projects.assigned_user_id = auth.uid() OR is_admin_or_manager()))
);

CREATE POLICY "locations_delete" ON project_implementation_locations FOR DELETE USING (
  EXISTS (SELECT 1 FROM projects WHERE projects.id = project_implementation_locations.project_id 
    AND (projects.assigned_user_id = auth.uid() OR is_admin_or_manager()))
);
;