const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://ykdetcychwlauetseaeo.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlrZGV0Y3ljaHdsYXVldHNlYWVvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0OTE5ODMsImV4cCI6MjA4MDA2Nzk4M30.xHth8iZLr1cOFcqOLaYNrn9gI0gmrUwyWMn4MY-Enys';

const supabase = createClient(supabaseUrl, supabaseKey);

async function executeSql() {
  const fs = require('fs');
  const sql = fs.readFileSync('database-update-customer-fields.sql', 'utf8');
  
  console.log('執行 SQL 腳本...');
  console.log('注意：anon key 無法執行 DDL 語句，需要使用 service_role key');
  console.log('請在 Supabase SQL Editor 中手動執行此腳本');
}

executeSql();
