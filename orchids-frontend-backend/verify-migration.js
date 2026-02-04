// 驗證遷移結果的 Node.js 腳本
const { createClient } = require('@supabase/supabase-js');

// 初始化 Supabase 客戶端
const supabaseUrl = 'https://xoewgtmxdwglxmallgpf.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhvZXdndG14ZHdnbHhtYWxsZ3BmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTE0NTc1NywiZXhwIjoyMDg0NzIxNzU3fQ.qeopUBVQEH40BgwWwBaLBiGDF7z3Vw1toPxyvQYcaNc';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function verifyMigration() {
    console.log('🔍 開始驗證遷移結果...\n');
    
    try {
        // 1. 檢查 guidance_records 表是否存在
        console.log('1️⃣ 檢查 guidance_records 表...');
        const { data: guidanceTable, error: guidanceError } = await supabase
            .from('information_schema.tables')
            .select('*')
            .eq('table_name', 'guidance_records')
            .eq('table_schema', 'public');
        
        if (guidanceError) {
            console.log('❌ 檢查 guidance_records 表失敗:', guidanceError.message);
        } else if (guidanceTable && guidanceTable.length > 0) {
            console.log('✅ guidance_records 表創建成功');
            console.log(`   表類型: ${guidanceTable[0].table_type}`);
        } else {
            console.log('❌ guidance_records 表不存在');
        }

        // 2. 檢查 budget_items 表的 guidance_record_id 欄位
        console.log('\n2️⃣ 檢查 budget_items 表的 guidance_record_id 欄位...');
        const { data: budgetColumns, error: budgetError } = await supabase
            .from('information_schema.columns')
            .select('*')
            .eq('table_name', 'budget_items')
            .eq('column_name', 'guidance_record_id')
            .eq('table_schema', 'public');
        
        if (budgetError) {
            console.log('❌ 檢查 budget_items 欄位失敗:', budgetError.message);
        } else if (budgetColumns && budgetColumns.length > 0) {
            console.log('✅ budget_items.guidance_record_id 欄位存在');
            console.log(`   資料類型: ${budgetColumns[0].data_type}`);
        } else {
            console.log('❌ budget_items.guidance_record_id 欄位不存在');
        }

        // 3. 檢查 monthly_reports 表的 guidance_record_id 欄位
        console.log('\n3️⃣ 檢查 monthly_reports 表的 guidance_record_id 欄位...');
        const { data: reportColumns, error: reportError } = await supabase
            .from('information_schema.columns')
            .select('*')
            .eq('table_name', 'monthly_reports')
            .eq('column_name', 'guidance_record_id')
            .eq('table_schema', 'public');
        
        if (reportError) {
            console.log('❌ 檢查 monthly_reports 欄位失敗:', reportError.message);
        } else if (reportColumns && reportColumns.length > 0) {
            console.log('✅ monthly_reports.guidance_record_id 欄位存在');
            console.log(`   資料類型: ${reportColumns[0].data_type}`);
        } else {
            console.log('❌ monthly_reports.guidance_record_id 欄位不存在');
        }

        // 4. 檢查 monthly_report_expenses 表的 guidance_record_id 欄位
        console.log('\n4️⃣ 檢查 monthly_report_expenses 表的 guidance_record_id 欄位...');
        const { data: expenseColumns, error: expenseError } = await supabase
            .from('information_schema.columns')
            .select('*')
            .eq('table_name', 'monthly_report_expenses')
            .eq('column_name', 'guidance_record_id')
            .eq('table_schema', 'public');
        
        if (expenseError) {
            console.log('❌ 檢查 monthly_report_expenses 欄位失敗:', expenseError.message);
        } else if (expenseColumns && expenseColumns.length > 0) {
            console.log('✅ monthly_report_expenses.guidance_record_id 欄位存在');
            console.log(`   資料類型: ${expenseColumns[0].data_type}`);
        } else {
            console.log('❌ monthly_report_expenses.guidance_record_id 欄位不存在');
        }

        // 5. 檢查示例數據
        console.log('\n5️⃣ 檢查 guidance_records 示例數據...');
        const { data: sampleData, error: sampleError } = await supabase
            .from('guidance_records')
            .select('*')
            .limit(5);
        
        if (sampleError) {
            console.log('❌ 查詢示例數據失敗:', sampleError.message);
        } else if (sampleData && sampleData.length > 0) {
            console.log('✅ guidance_records 示例數據存在');
            console.log(`   總記錄數: ${sampleData.length}`);
            sampleData.forEach((record, index) => {
                console.log(`   記錄 ${index + 1}: ${record.record_title} - ${record.record_type}`);
            });
        } else {
            console.log('⚠️ guidance_records 表存在但無示例數據');
        }

        // 6. 測試基本查詢功能
        console.log('\n6️⃣ 測試查詢功能...');
        try {
            const { count } = await supabase
                .from('guidance_records')
                .select('*', { count: 'exact', head: true });
            
            console.log(`✅ guidance_records 表查詢正常，總記錄數: ${count || 0}`);
        } catch (queryError) {
            console.log('❌ guidance_records 表查詢失敗:', queryError.message);
        }

        console.log('\n📋 驗證完成！');
        
    } catch (error) {
        console.error('❌ 驗證過程中發生錯誤:', error.message);
    }
}

// 執行驗證
verifyMigration();