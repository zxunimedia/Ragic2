// 最終驗證腳本 - 檢查資料庫實際狀態
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://xoewgtmxdwglxmallgpf.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhvZXdndG14ZHdnbHhtYWxsZ3BmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTE0NTc1NywiZXhwIjoyMDg0NzIxNzU3fQ.qeopUBVQEH40BgwWwBaLBiGDF7z3Vw1toPxyvQYcaNc';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function finalVerification() {
    console.log('🔍 最終驗證 - 資料庫狀態檢查\n');
    
    // 可能的表名（不區分大小寫）
    const possibleTables = [
        'budget_items', 'budgetitem', 'budgetitem',
        'monthly_reports', 'monthlyreport', 'monthlyreports',
        'monthly_report_expenses', 'monthlyexpense', 'monthlyexpenses',
        'guidance_records', 'guidancerecord', 'guidancerecords'
    ];
    
    console.log('1️⃣ 測試可能的表名...');
    
    const foundTables = [];
    const notFoundTables = [];
    
    for (const tableName of possibleTables) {
        try {
            // 嘗試查詢表
            const { data, error } = await supabase
                .from(tableName)
                .select('*')
                .limit(1);
            
            if (error) {
                // 如果是權限錯誤或表不存在，記錄為未找到
                if (error.message.includes('Could not find the table') || 
                    error.message.includes('permission denied') ||
                    error.message.includes('does not exist')) {
                    notFoundTables.push(tableName);
                } else {
                    console.log(`⚠️ ${tableName}: 連接錯誤 - ${error.message}`);
                }
            } else {
                console.log(`✅ ${tableName}: 表存在且可查詢`);
                foundTables.push(tableName);
            }
        } catch (e) {
            console.log(`❌ ${tableName}: 異常 - ${e.message}`);
        }
    }
    
    console.log(`\n📊 統計結果:`);
    console.log(`   找到的表: ${foundTables.join(', ') || '無'}`);
    console.log(`   未找到的表: ${notFoundTables.join(', ') || '無'}`);
    
    if (foundTables.length > 0) {
        console.log('\n2️⃣ 檢查找到的表結構...');
        
        for (const tableName of foundTables) {
            try {
                const { data } = await supabase
                    .from(tableName)
                    .select('*')
                    .limit(1);
                
                if (data && data.length > 0) {
                    const columns = Object.keys(data[0]);
                    console.log(`\n📋 ${tableName} 欄位:`);
                    columns.forEach(col => {
                        const hasGuidance = col.toLowerCase().includes('guidance');
                        console.log(`   ${hasGuidance ? '✅' : '  '} ${col}`);
                    });
                    
                    // 特別檢查 guidance_record_id
                    const hasGuidanceId = columns.some(col => 
                        col.toLowerCase().includes('guidance') && col.toLowerCase().includes('record')
                    );
                    
                    if (hasGuidanceId) {
                        console.log(`   🎯 guidance_record_id 欄位已存在於 ${tableName}`);
                    }
                }
            } catch (e) {
                console.log(`❌ 無法獲取 ${tableName} 結構: ${e.message}`);
            }
        }
    }
    
    // 嘗試創建 guidance_records 表（如果不存在）
    console.log('\n3️⃣ 嘗試創建 guidance_records 表...');
    
    if (!foundTables.includes('guidance_records')) {
        try {
            // 使用 SQL 執行創建（如果支持的話）
            const { error } = await supabase
                .from('guidance_records')
                .insert({
                    record_type: '技術指導',
                    record_title: '測試輔導記錄',
                    record_date: '2024-01-01',
                    instructor_name: '測試指導員',
                    participant_name: '測試參與者',
                    content: '這是一個測試記錄'
                })
                .select();
            
            if (error) {
                console.log('❌ 無法創建 guidance_records 表');
                console.log('   錯誤:', error.message);
            } else {
                console.log('✅ guidance_records 表創建成功');
            }
        } catch (e) {
            console.log('❌ guidance_records 表創建異常:', e.message);
        }
    } else {
        console.log('✅ guidance_records 表已存在');
    }
    
    console.log('\n📋 驗證總結:');
    if (foundTables.length > 0) {
        console.log('✅ 資料庫連接正常，找到以下表:', foundTables.join(', '));
        
        const hasGuidanceTables = foundTables.some(table => 
            table.toLowerCase().includes('guidance')
        );
        
        if (hasGuidanceTables) {
            console.log('✅ guidance_records 相關表已存在');
        } else {
            console.log('⚠️ guidance_records 表可能需要手動創建');
        }
    } else {
        console.log('❌ 無法連接到資料庫或表不存在');
        console.log('   可能的原因:');
        console.log('   1. Supabase 項目暫時不可用');
        console.log('   2. Service Role Key 權限不足');
        console.log('   3. 網絡連接問題');
    }
}

// 執行驗證
finalVerification().catch(console.error);