// 簡化版驗證腳本
const { createClient } = require('@supabase/supabase-js');

// 初始化 Supabase 客戶端
const supabaseUrl = 'https://xoewgtmxdwglxmallgpf.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhvZXdndG14ZHdnbHhtYWxsZ3BmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTE0NTc1NywiZXhwIjoyMDg0NzIxNzU3fQ.qeopUBVQEH40BgwWwBaLBiGDF7z3Vw1toPxyvQYcaNc';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function simpleVerify() {
    console.log('🔍 簡化驗證遷移結果...\n');
    
    try {
        // 1. 測試是否存在現有表
        console.log('1️⃣ 檢查現有表...');
        
        const tables = ['budget_items', 'monthly_reports', 'monthly_report_expenses', 'guidance_records'];
        
        for (const tableName of tables) {
            try {
                const { data, error } = await supabase
                    .from(tableName)
                    .select('*')
                    .limit(1);
                
                if (error) {
                    console.log(`❌ ${tableName}: ${error.message}`);
                } else {
                    console.log(`✅ ${tableName}: 表存在`);
                }
            } catch (e) {
                console.log(`❌ ${tableName}: 查詢失敗 - ${e.message}`);
            }
        }

        // 2. 檢查 budget_items 表的欄位
        console.log('\n2️⃣ 檢查 budget_items 表結構...');
        try {
            const { data } = await supabase
                .from('budget_items')
                .select('*')
                .limit(1);
            
            if (data && data.length > 0) {
                const columns = Object.keys(data[0]);
                if (columns.includes('guidance_record_id')) {
                    console.log('✅ guidance_record_id 欄位存在於 budget_items');
                } else {
                    console.log('❌ guidance_record_id 欄位不存在於 budget_items');
                    console.log('可用欄位:', columns.join(', '));
                }
            }
        } catch (e) {
            console.log('❌ budget_items 表查詢失敗:', e.message);
        }

        // 3. 檢查 monthly_reports 表的欄位
        console.log('\n3️⃣ 檢查 monthly_reports 表結構...');
        try {
            const { data } = await supabase
                .from('monthly_reports')
                .select('*')
                .limit(1);
            
            if (data && data.length > 0) {
                const columns = Object.keys(data[0]);
                if (columns.includes('guidance_record_id')) {
                    console.log('✅ guidance_record_id 欄位存在於 monthly_reports');
                } else {
                    console.log('❌ guidance_record_id 欄位不存在於 monthly_reports');
                    console.log('可用欄位:', columns.join(', '));
                }
            }
        } catch (e) {
            console.log('❌ monthly_reports 表查詢失敗:', e.message);
        }

        // 4. 檢查 monthly_report_expenses 表的欄位
        console.log('\n4️⃣ 檢查 monthly_report_expenses 表結構...');
        try {
            const { data } = await supabase
                .from('monthly_report_expenses')
                .select('*')
                .limit(1);
            
            if (data && data.length > 0) {
                const columns = Object.keys(data[0]);
                if (columns.includes('guidance_record_id')) {
                    console.log('✅ guidance_record_id 欄位存在於 monthly_report_expenses');
                } else {
                    console.log('❌ guidance_record_id 欄位不存在於 monthly_report_expenses');
                    console.log('可用欄位:', columns.join(', '));
                }
            }
        } catch (e) {
            console.log('❌ monthly_report_expenses 表查詢失敗:', e.message);
        }

        // 5. 檢查 guidance_records 表結構
        console.log('\n5️⃣ 檢查 guidance_records 表結構...');
        try {
            const { data } = await supabase
                .from('guidance_records')
                .select('*')
                .limit(1);
            
            if (data && data.length > 0) {
                const columns = Object.keys(data[0]);
                console.log('✅ guidance_records 表存在');
                console.log('欄位:', columns.join(', '));
            } else {
                console.log('⚠️ guidance_records 表存在但無數據');
                // 嘗試插入測試記錄
                const { data: insertData, error: insertError } = await supabase
                    .from('guidance_records')
                    .insert({
                        record_type: '測試',
                        record_title: '測試輔導記錄',
                        record_date: '2024-01-01',
                        instructor_name: '測試指導員',
                        participant_name: '測試參與者',
                        content: '這是一個測試記錄'
                    })
                    .select();
                
                if (insertError) {
                    console.log('❌ 無法插入測試數據:', insertError.message);
                } else {
                    console.log('✅ 測試數據插入成功');
                }
            }
        } catch (e) {
            console.log('❌ guidance_records 表操作失敗:', e.message);
        }

        console.log('\n📋 驗證完成！');
        
    } catch (error) {
        console.error('❌ 驗證過程中發生錯誤:', error.message);
    }
}

// 執行驗證
simpleVerify();