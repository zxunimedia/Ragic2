import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://mtgengdfcipytcxkbjvp.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im10Z2VuZ2RmY2lweXRjeGtianZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg4NDk5OTgsImV4cCI6MjA4NDQyNTk5OH0.QCkApdiMNEn_r4uSxGt-GvpQbXbZZ-AJKbFwJy_6Eb0';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'admin' | 'manager' | 'external';

export interface UserProfile {
  id: string;
  user_id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface Project {
  id: string;
  project_code: string;
  project_name: string;
  organization: string;
  execution_year: string;
  project_period: string;
  start_date: string;
  end_date: string;
  category: string;
  representative_name: string;
  representative_title: string;
  representative_phone: string;
  representative_email: string;
  contact_name: string;
  contact_title: string;
  contact_phone: string;
  contact_email: string;
  registered_address: string;
  contact_address: string;
  implementation_type: string;
  implementation_location: string;
  requested_amount: number;
  approved_amount: number;
  assigned_user_id: string | null;
  vision: string;
  advisor_name: string;
  advisor_title: string;
  advisor_phone: string;
  advisor_mobile: string;
  advisor_email: string;
  manager_name: string;
  manager_title: string;
  manager_phone: string;
  manager_mobile: string;
  manager_email: string;
  created_at: string;
}

export interface Objective {
  id: string;
  project_id: string;
  vision: string;
  objective_name: string;
  weight_percentage: number;
  sort_order: number;
  created_at: string;
}

export interface KeyResult {
  id: string;
  project_id: string;
  objective_id: string;
  objective: string;
  key_result_code: string;
  key_result_desc: string;
  deadline: string;
  status: string;
  execution_notes: string;
  budget_amount: number;
  actual_amount: number;
  report_month: string;
  created_at: string;
}

export interface ProjectPayment {
  id: string;
  project_id: string;
  payment_phase: string;
  // 第一期
  doc_contract_confirmed: boolean;
  doc_pledge_confirmed: boolean;
  doc_receipt_confirmed: boolean;
  // 第二期
  doc_revision_table: boolean;
  doc_revised_plan: boolean;
  doc_self_check: boolean;
  doc_receipt_2: boolean;
  // 第三期
  doc_midterm_report: boolean;
  doc_expense_1_2: boolean;
  doc_receipt_3: boolean;
  // 第四期
  doc_final_report: boolean;
  doc_total_expense: boolean;
  doc_expense_3_4: boolean;
  doc_receipt_4: boolean;
  document_sent_date: string;
  received_date: string;
  status: string;
  notes: string;
  created_at: string;
}

export interface MonthlyReport {
  id: string;
  project_id: string;
  report_no: string;
  report_month: string;
  created_at: string;
}

export interface MonthlyReportItem {
  id: string;
  monthly_report_id: string;
  key_result_id: string;
  result_description: string;
  progress_percentage: number;
  actual_amount: number;
}

export interface CoachingLog {
  id: string;
  project_id: string;
  seq_no: number;
  visit_date: string;
  visit_method: string;
  visit_method_other: string;
  attendee_advisor: boolean;
  attendee_manager: boolean;
  attendee_representative: boolean;
  attendee_other: boolean;
  attendee_other_desc: string;
  focus_points: string;
  photos_url: string;
  modified_by: string;
  modified_by_name: string;
  modified_at: string;
  created_at: string;
}

export interface ImplementationLocation {
  id?: string;
  project_id?: string;
  location_type: string;
  location_text: string;
  sort_order?: number;
}
