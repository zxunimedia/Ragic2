import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

// 财务仪表板
export function FinancialDashboard() {
  const [dashboardData, setDashboardData] = useState({
    netProfit: 0,
    totalIncome: 0,
    totalExpense: 0,
    unreconciledItems: 0,
    bankBalance: 0,
    cashBalance: 0
  });
  const [topCustomers, setTopCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // 计算总收入（收入类科目）
      const { data: incomeVouchers } = await supabase
        .from('voucher_entries')
        .select('credit_amount, subject_code')
        .like('subject_code', '6%');
      
      const totalIncome = incomeVouchers?.reduce((sum, v) => sum + (Number(v.credit_amount) || 0), 0) || 0;

      // 计算总支出（费用类科目）
      const { data: expenseVouchers } = await supabase
        .from('voucher_entries')
        .select('debit_amount, subject_code')
        .like('subject_code', '6%');
      
      const totalExpense = expenseVouchers?.reduce((sum, v) => sum + (Number(v.debit_amount) || 0), 0) || 0;

      // 获取银行余额
      const { data: bankAccounts } = await supabase
        .from('bank_accounts')
        .select('balance');
      
      const bankBalance = bankAccounts?.reduce((sum, b) => sum + (Number(b.balance) || 0), 0) || 0;

      // 获取现金余额（从会计科目）
      const { data: cashAccount } = await supabase
        .from('chart_of_accounts')
        .select('*')
        .eq('code', '1001')
        .single();

      // 计算未对账项目
      const { count: unreconciledCount } = await supabase
        .from('accounting_vouchers')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'draft');

      // 获取前10大客户（从发票）
      const { data: customerData } = await supabase
        .from('invoices')
        .select('customer_name, total_amount')
        .eq('invoice_type', 'customer_invoice')
        .order('total_amount', { ascending: false })
        .limit(10);

      // 聚合客户数据
      const customerMap = new Map();
      customerData?.forEach(inv => {
        const current = customerMap.get(inv.customer_name) || 0;
        customerMap.set(inv.customer_name, current + Number(inv.total_amount));
      });

      const topCustomersList = Array.from(customerMap.entries())
        .map(([name, amount]) => ({ name, amount }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 10);

      setDashboardData({
        netProfit: totalIncome - totalExpense,
        totalIncome,
        totalExpense,
        unreconciledItems: unreconciledCount || 0,
        bankBalance,
        cashBalance: 0 // 需要从凭证计算
      });

      setTopCustomers(topCustomersList);
    } catch (error) {
      console.error('加载仪表板数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">加载中...</div>;
  }

  return (
    <div className="p-8 space-y-6">
      <h2 className="text-2xl font-bold mb-6">财务仪表板</h2>

      {/* 核心指标卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-sm text-gray-600 mb-2">净利润/亏损</div>
          <div className={`text-3xl font-bold ${dashboardData.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            ¥{dashboardData.netProfit.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-sm text-gray-600 mb-2">总收入</div>
          <div className="text-3xl font-bold text-blue-600">
            ¥{dashboardData.totalIncome.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-sm text-gray-600 mb-2">总支出</div>
          <div className="text-3xl font-bold text-orange-600">
            ¥{dashboardData.totalExpense.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-sm text-gray-600 mb-2">未对账项目</div>
          <div className="text-3xl font-bold text-gray-700">
            {dashboardData.unreconciledItems}
          </div>
        </div>
      </div>

      {/* 银行和现金余额 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">银行余额</h3>
          <div className="text-2xl font-bold text-green-600">
            ¥{dashboardData.bankBalance.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">现金余额</h3>
          <div className="text-2xl font-bold text-green-600">
            ¥{dashboardData.cashBalance.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {/* 前10大客户 */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">前10大客户</h3>
        {topCustomers.length > 0 ? (
          <div className="space-y-2">
            {topCustomers.map((customer, index) => (
              <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="font-medium">{customer.name || '未命名客户'}</span>
                <span className="text-green-600 font-semibold">
                  ¥{customer.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 py-4">暂无客户数据</div>
        )}
      </div>

      {/* 刷新按钮 */}
      <div className="flex justify-end">
        <button
          onClick={loadDashboardData}
          className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          刷新数据
        </button>
      </div>
    </div>
  );
}

// 会计凭证管理
export function AccountingVouchersPage() {
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<any>(null);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [entries, setEntries] = useState<any[]>([
    { subject_id: '', subject_code: '', subject_name: '', debit_amount: 0, credit_amount: 0, summary: '' }
  ]);

  useEffect(() => {
    loadVouchers();
    loadAccounts();
  }, []);

  const loadVouchers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('accounting_vouchers')
        .select('*')
        .order('voucher_date', { ascending: false });

      if (error) throw error;
      setVouchers(data || []);
    } catch (error) {
      console.error('加载凭证失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAccounts = async () => {
    try {
      const { data, error } = await supabase
        .from('chart_of_accounts')
        .select('*')
        .eq('status', 'active')
        .order('code');

      if (error) throw error;
      setAccounts(data || []);
    } catch (error) {
      console.error('加载会计科目失败:', error);
    }
  };

  const generateVoucherNo = async () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    
    const { data } = await supabase
      .from('accounting_vouchers')
      .select('voucher_no')
      .like('voucher_no', `JZ${year}${month}%`)
      .order('voucher_no', { ascending: false })
      .limit(1);

    if (data && data.length > 0) {
      const lastNo = data[0].voucher_no;
      const lastSeq = parseInt(lastNo.slice(-4));
      const newSeq = String(lastSeq + 1).padStart(4, '0');
      return `JZ${year}${month}${newSeq}`;
    } else {
      return `JZ${year}${month}0001`;
    }
  };

  const handleAddEntry = () => {
    setEntries([...entries, { subject_id: '', subject_code: '', subject_name: '', debit_amount: 0, credit_amount: 0, summary: '' }]);
  };

  const handleRemoveEntry = (index: number) => {
    if (entries.length > 1) {
      setEntries(entries.filter((_, i) => i !== index));
    }
  };

  const handleEntryChange = (index: number, field: string, value: any) => {
    const newEntries = [...entries];
    newEntries[index] = { ...newEntries[index], [field]: value };

    // 如果选择了科目，自动填充科目代码和名称
    if (field === 'subject_id' && value) {
      const account = accounts.find(a => a.id === value);
      if (account) {
        newEntries[index].subject_code = account.code;
        newEntries[index].subject_name = account.name;
      }
    }

    setEntries(newEntries);
  };

  const handleSaveVoucher = async () => {
    try {
      // 验证借贷平衡
      const totalDebit = entries.reduce((sum, e) => sum + (Number(e.debit_amount) || 0), 0);
      const totalCredit = entries.reduce((sum, e) => sum + (Number(e.credit_amount) || 0), 0);

      if (Math.abs(totalDebit - totalCredit) > 0.01) {
        alert('借贷不平衡！请检查分录金额。');
        return;
      }

      const voucherNo = await generateVoucherNo();
      const voucherDate = new Date().toISOString().split('T')[0];

      // 插入凭证
      const { data: voucherData, error: voucherError } = await supabase
        .from('accounting_vouchers')
        .insert({
          voucher_no: voucherNo,
          voucher_date: voucherDate,
          total_debit: totalDebit,
          total_credit: totalCredit,
          status: 'draft',
          created_by: '当前用户'
        })
        .select()
        .single();

      if (voucherError) throw voucherError;

      // 插入分录
      const entriesData = entries.map(entry => ({
        voucher_id: voucherData.id,
        subject_id: entry.subject_id,
        subject_code: entry.subject_code,
        subject_name: entry.subject_name,
        debit_amount: Number(entry.debit_amount) || 0,
        credit_amount: Number(entry.credit_amount) || 0,
        summary: entry.summary
      }));

      const { error: entriesError } = await supabase
        .from('voucher_entries')
        .insert(entriesData);

      if (entriesError) throw entriesError;

      alert('凭证保存成功！');
      setShowModal(false);
      setEntries([{ subject_id: '', subject_code: '', subject_name: '', debit_amount: 0, credit_amount: 0, summary: '' }]);
      loadVouchers();
    } catch (error) {
      console.error('保存凭证失败:', error);
      alert('保存失败，请重试。');
    }
  };

  const handleApproveVoucher = async (voucherId: string) => {
    try {
      const { error } = await supabase
        .from('accounting_vouchers')
        .update({
          status: 'approved',
          approved_by: '当前用户',
          approved_at: new Date().toISOString()
        })
        .eq('id', voucherId);

      if (error) throw error;
      alert('凭证已审核！');
      loadVouchers();
    } catch (error) {
      console.error('审核失败:', error);
      alert('审核失败，请重试。');
    }
  };

  const handleDeleteVoucher = async (voucherId: string) => {
    if (!confirm('确定要删除这个凭证吗？')) return;

    try {
      const { error } = await supabase
        .from('accounting_vouchers')
        .delete()
        .eq('id', voucherId);

      if (error) throw error;
      alert('凭证已删除！');
      loadVouchers();
    } catch (error) {
      console.error('删除失败:', error);
      alert('删除失败，请重试。');
    }
  };

  if (loading) {
    return <div className="p-8 text-center">加载中...</div>;
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">会计凭证管理</h2>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          + 新建凭证
        </button>
      </div>

      {/* 凭证列表 */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">凭证号</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">日期</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">类型</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">借方金额</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">贷方金额</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {vouchers.map((voucher) => (
              <tr key={voucher.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">{voucher.voucher_no}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{voucher.voucher_date}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{voucher.voucher_type}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  ¥{Number(voucher.total_debit).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  ¥{Number(voucher.total_credit).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                    voucher.status === 'approved' ? 'bg-green-100 text-green-800' :
                    voucher.status === 'posted' ? 'bg-blue-100 text-blue-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {voucher.status === 'draft' ? '草稿' : voucher.status === 'approved' ? '已审核' : '已过账'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  {voucher.status === 'draft' && (
                    <>
                      <button
                        onClick={() => handleApproveVoucher(voucher.id)}
                        className="text-green-600 hover:text-green-900"
                      >
                        审核
                      </button>
                      <button
                        onClick={() => handleDeleteVoucher(voucher.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        删除
                      </button>
                    </>
                  )}
                  {voucher.status === 'approved' && (
                    <span className="text-gray-400">已审核</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {vouchers.length === 0 && (
          <div className="text-center py-8 text-gray-500">暂无凭证数据</div>
        )}
      </div>

      {/* 新建凭证模态框 */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-xl font-bold mb-6">新建记账凭证</h3>

              {/* 分录表格 */}
              <div className="mb-6 overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">会计科目</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">摘要</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">借方金额</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">贷方金额</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {entries.map((entry, index) => (
                      <tr key={index}>
                        <td className="px-4 py-3">
                          <select
                            value={entry.subject_id}
                            onChange={(e) => handleEntryChange(index, 'subject_id', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">选择科目</option>
                            {accounts.map(account => (
                              <option key={account.id} value={account.id}>
                                {account.code} - {account.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={entry.summary}
                            onChange={(e) => handleEntryChange(index, 'summary', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="摘要"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            value={entry.debit_amount}
                            onChange={(e) => handleEntryChange(index, 'debit_amount', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="0.00"
                            step="0.01"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            value={entry.credit_amount}
                            onChange={(e) => handleEntryChange(index, 'credit_amount', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="0.00"
                            step="0.01"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleRemoveEntry(index)}
                            className="text-red-600 hover:text-red-900"
                            disabled={entries.length === 1}
                          >
                            删除
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <button
                onClick={handleAddEntry}
                className="mb-6 px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition"
              >
                + 添加分录
              </button>

              {/* 借贷合计 */}
              <div className="mb-6 p-4 bg-gray-50 rounded">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="font-medium">借方合计：</span>
                    <span className="text-lg font-bold text-blue-600">
                      ¥{entries.reduce((sum, e) => sum + (Number(e.debit_amount) || 0), 0).toFixed(2)}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">贷方合计：</span>
                    <span className="text-lg font-bold text-green-600">
                      ¥{entries.reduce((sum, e) => sum + (Number(e.credit_amount) || 0), 0).toFixed(2)}
                    </span>
                  </div>
                </div>
                {Math.abs(entries.reduce((sum, e) => sum + (Number(e.debit_amount) || 0), 0) - 
                  entries.reduce((sum, e) => sum + (Number(e.credit_amount) || 0), 0)) > 0.01 && (
                  <div className="mt-2 text-red-600 text-sm">⚠ 借贷不平衡</div>
                )}
              </div>

              {/* 操作按钮 */}
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setEntries([{ subject_id: '', subject_code: '', subject_name: '', debit_amount: 0, credit_amount: 0, summary: '' }]);
                  }}
                  className="px-6 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition"
                >
                  取消
                </button>
                <button
                  onClick={handleSaveVoucher}
                  className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                >
                  保存凭证
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 日记账管理
export function JournalBooksPage() {
  const [journalType, setJournalType] = useState('现金');
  const [journals, setJournals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    loadJournals();
  }, [journalType, dateRange]);

  const loadJournals = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('journal_books')
        .select('*')
        .eq('journal_type', journalType)
        .gte('journal_date', dateRange.start)
        .lte('journal_date', dateRange.end)
        .order('journal_date', { ascending: true });

      if (error) throw error;
      setJournals(data || []);
    } catch (error) {
      console.error('加载日记账失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const journalTypes = ['现金', '银行', '应收', '应付', '转账'];

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-6">日记账管理</h2>

      {/* 筛选区域 */}
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">日记账类型</label>
            <select
              value={journalType}
              onChange={(e) => setJournalType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {journalTypes.map(type => (
                <option key={type} value={type}>{type}日记账</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">开始日期</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">结束日期</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* 日记账表格 */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">日期</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">凭证号</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">科目</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">摘要</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">借方</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">贷方</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">余额</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {journals.map((journal, index) => (
              <tr key={journal.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{journal.journal_date}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600">{journal.voucher_no}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {journal.subject_code} {journal.subject_name}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">{journal.summary}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {Number(journal.debit_amount) > 0 ? `¥${Number(journal.debit_amount).toFixed(2)}` : '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {Number(journal.credit_amount) > 0 ? `¥${Number(journal.credit_amount).toFixed(2)}` : '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  ¥{Number(journal.balance).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {journals.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            {loading ? '加载中...' : '暂无日记账数据'}
          </div>
        )}
      </div>

      {/* 统计信息 */}
      {journals.length > 0 && (
        <div className="mt-6 bg-white p-6 rounded-lg shadow">
          <div className="grid grid-cols-3 gap-6">
            <div>
              <div className="text-sm text-gray-600 mb-1">借方合计</div>
              <div className="text-xl font-bold text-blue-600">
                ¥{journals.reduce((sum, j) => sum + Number(j.debit_amount), 0).toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600 mb-1">贷方合计</div>
              <div className="text-xl font-bold text-green-600">
                ¥{journals.reduce((sum, j) => sum + Number(j.credit_amount), 0).toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600 mb-1">期末余额</div>
              <div className="text-xl font-bold text-gray-900">
                ¥{journals.length > 0 ? Number(journals[journals.length - 1].balance).toFixed(2) : '0.00'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
