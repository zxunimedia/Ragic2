// 基本連接測試
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://xoewgtmxdwglxmallgpf.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhvZXdndG14ZHdnbHhtYWxsZ3BmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTE0NTc1NywiZXhwIjoyMDg0NzIxNzU3fQ.qeopUBVQEH40BgwWwBaLBiGDF7z3Vw1toPxyvQYcaNc';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function basicTest() {
    console.log('🔍 基本資料庫連接測試...\n');
    
    try {
        // 測試基本連接
        console.log('1️⃣ 測試基本連接...');
        const { data, error } = await supabase
            .from('auth.users')
            .select('count(*)', { count: 'exact', head: true });
        
        if (error) {
            console.log('❌ 基本連接失敗:', error.message);
            console.log('錯誤詳情:', JSON.stringify(error, null, 2));
        } else {
            console.log('✅ 基本連接成功');
            console.log('用戶數量:', data);
        }

        // 嘗試查詢一些常見表
        console.log('\n2️⃣ 測試常見表查詢...');
        const commonTables = ['projects', 'users', 'profiles'];
        
        for (const table of commonTables) {
            try {
                const { data, error } = await supabase
                    .from(table)
                    .select('*')
                    .limit(1);
                
                if (error) {
                    console.log(`❌ ${table}: ${error.message}`);
                } else {
                    console.log(`✅ ${table}: 表存在且可查詢`);
                }
            } catch (e) {
                console.log(`❌ ${table}: 查詢異常 - ${e.message}`);
            }
        }

    } catch (error) {
        console.error('❌ 測試過程中發生錯誤:', error.message);
        console.error('堆疊追蹤:', error.stack);
    }
}

basicTest();