import React, { useEffect, useState } from 'react';
import { supabase, Project } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface BudgetItem {
  id: string;
  category: string;
  item_name: string;
  total_price: number;
  spent_amount: number;
}

interface ProjectSummary {
  project: Project;
  totalBudget: number;
  totalSpent: number;
  executionRate: number;
  remaining: number;
  items: BudgetItem[];
}

interface MonthlyData {
  month: string;
  monthNum: number;
  amount: number;
  cumulative: number;
}

export default function BudgetReport() {
  const { profile } = useAuth();
  const [summaries, setSummaries] = useState<ProjectSummary[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [monthlyTrend, setMonthlyTrend] = useState<MonthlyData[]>([]);

  useEffect(() => {
    loadData();
  }, [profile]);

  useEffect(() => {
    if (selectedProject) {
      loadMonthlyTrend(selectedProject);
    }
  }, [selectedProject]);

  async function loadData() {
    let query = supabase.from('projects').select('*');
    if (profile?.role === 'external') {
      query = query.eq('assigned_user_id', profile.user_id);
    }
    const { data: projects } = await query;

    const results: ProjectSummary[] = [];
    for (const project of projects || []) {
      const { data: items } = await supabase
        .from('budget_items')
        .select('*')
        .eq('project_id', project.id);

      const totalBudget = (items || []).reduce((sum, i) => sum + (i.total_price || 0), 0);
      const totalSpent = (items || []).reduce((sum, i) => sum + (i.spent_amount || 0), 0);
      const executionRate = totalBudget > 0 ? Math.round(totalSpent / totalBudget * 100) : 0;

      results.push({
        project,
        totalBudget,
        totalSpent,
        executionRate,
        remaining: totalBudget - totalSpent,
        items: items || [],
      });
    }

    setSummaries(results);
    if (results.length > 0) setSelectedProject(results[0].project.id);
    setLoading(false);
  }

  async function loadMonthlyTrend(projectId: string) {
    // 獲取該專案的所有月報
    const { data: reports } = await supabase
      .from('monthly_reports')
      .select('id, report_month')
      .eq('project_id', projectId);

    // 獲取每個月報的支出總額
    const monthlyAmounts: { [key: string]: number } = {};
    
    for (const report of reports || []) {
      const { data: items } = await supabase
        .from('monthly_report_items')
        .select('actual_amount')
        .eq('monthly_report_id', report.id);
      
      const totalAmount = (items || []).reduce((sum, i) => sum + (i.actual_amount || 0), 0);
      const month = report.report_month; // 格式: "2024-01"
      monthlyAmounts[month] = (monthlyAmounts[month] || 0) + totalAmount;
    }

    // 生成12個月的數據
    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    const currentYear = new Date().getFullYear();
    let cumulative = 0;
    
    const trendData: MonthlyData[] = months.map((month, idx) => {
      const monthKey = `${currentYear}-${String(idx + 1).padStart(2, '0')}`;
      const amount = monthlyAmounts[monthKey] || 0;
      cumulative += amount;
      return {
        month,
        monthNum: idx + 1,
        amount,
        cumulative,
      };
    });

    setMonthlyTrend(trendData);
  }

  const getWarningLevel = (rate: number) => {
    if (rate > 100) return { color: 'red', text: '超支', bg: 'bg-red-100 border-red-500' };
    if (rate > 80) return { color: 'yellow', text: '警告', bg: 'bg-yellow-100 border-yellow-500' };
    return { color: 'green', text: '正常', bg: 'bg-green-100 border-green-500' };
  };

  const currentSummary = summaries.find(s => s.project.id === selectedProject);

  if (loading) return <div className="p-6">載入中...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">預算執行報表</h1>

      {/* 專案概況卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {summaries.map(s => {
          const warning = getWarningLevel(s.executionRate);
          return (
            <div
              key={s.project.id}
              onClick={() => setSelectedProject(s.project.id)}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-lg ${
                selectedProject === s.project.id ? warning.bg : 'bg-white border-gray-200'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-gray-800 truncate">{s.project.project_name}</h3>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  warning.color === 'red' ? 'bg-red-500 text-white' :
                  warning.color === 'yellow' ? 'bg-yellow-500 text-white' :
                  'bg-green-500 text-white'
                }`}>
                  {warning.text}
                </span>
              </div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">預算總額</span>
                  <span className="font-medium">{s.totalBudget.toLocaleString()} 元</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">已執行</span>
                  <span className="font-medium text-blue-600">{s.totalSpent.toLocaleString()} 元</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">餘額</span>
                  <span className={`font-medium ${s.remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {s.remaining.toLocaleString()} 元
                  </span>
                </div>
              </div>
              <div className="mt-3">
                <div className="flex justify-between text-xs mb-1">
                  <span>執行率</span>
                  <span className={`font-bold ${
                    s.executionRate > 100 ? 'text-red-600' : s.executionRate > 80 ? 'text-yellow-600' : 'text-green-600'
                  }`}>{s.executionRate}%</span>
                </div>
                <div className="bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      s.executionRate > 100 ? 'bg-red-500' : s.executionRate > 80 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${Math.min(s.executionRate, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {currentSummary && (
        <>
          {/* 月度趨勢圖表 */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">📈 月度支出趨勢</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTrend} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(v) => `${(v/1000).toFixed(0)}K`} />
                  <Tooltip 
                    formatter={(value: number, name: string) => [
                      `${value.toLocaleString()} 元`,
                      name === 'amount' ? '當月支出' : '累計支出'
                    ]}
                    labelFormatter={(label) => `${label}`}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="amount" 
                    name="當月支出"
                    stroke="#3B82F6" 
                    strokeWidth={2}
                    dot={{ fill: '#3B82F6' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="cumulative" 
                    name="累計支出"
                    stroke="#10B981" 
                    strokeWidth={2}
                    dot={{ fill: '#10B981' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 詳細報表 */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">{currentSummary.project.project_name} - 預算明細</h2>

            {/* 分類統計 */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {['人事費', '業務費', '雜支'].map(cat => {
                const items = currentSummary.items.filter(i => i.category === cat);
                const budget = items.reduce((s, i) => s + (i.total_price || 0), 0);
                const spent = items.reduce((s, i) => s + (i.spent_amount || 0), 0);
                const rate = budget > 0 ? Math.round(spent / budget * 100) : 0;

                return (
                  <div key={cat} className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-semibold text-gray-700 mb-2">{cat}</h4>
                    <div className="text-sm space-y-1">
                      <div className="flex justify-between">
                        <span>預算</span>
                        <span className="font-medium">{budget.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>已執行</span>
                        <span className="text-blue-600">{spent.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>執行率</span>
                        <span className={rate > 100 ? 'text-red-600' : 'text-green-600'}>{rate}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 項目明細表 */}
            <table className="w-full text-sm border-collapse">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border px-3 py-2 text-left">分類</th>
                  <th className="border px-3 py-2 text-left">項目</th>
                  <th className="border px-3 py-2 text-right">預算金額</th>
                  <th className="border px-3 py-2 text-right">已執行</th>
                  <th className="border px-3 py-2 text-right">餘額</th>
                  <th className="border px-3 py-2 text-center">執行率</th>
                </tr>
              </thead>
              <tbody>
                {currentSummary.items.map(item => {
                  const rate = item.total_price > 0 ? Math.round((item.spent_amount || 0) / item.total_price * 100) : 0;
                  const remaining = item.total_price - (item.spent_amount || 0);
                  return (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="border px-3 py-2">{item.category}</td>
                      <td className="border px-3 py-2">{item.item_name}</td>
                      <td className="border px-3 py-2 text-right">{item.total_price.toLocaleString()}</td>
                      <td className="border px-3 py-2 text-right text-blue-600">{(item.spent_amount || 0).toLocaleString()}</td>
                      <td className={`border px-3 py-2 text-right ${remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {remaining.toLocaleString()}
                      </td>
                      <td className="border px-3 py-2 text-center">
                        <span className={`px-2 py-1 rounded text-xs ${
                          rate > 100 ? 'bg-red-100 text-red-800' : rate > 80 ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {rate}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
