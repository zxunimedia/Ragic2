import { useEffect, useState } from 'react';
import { supabase, Project } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface ProjectSummary {
  project: Project;
  totalBudget: number;
  totalActual: number;
  avgProgress: number;
  keyResultCount: number;
}

export default function Summary() {
  const { profile } = useAuth();
  const [summaries, setSummaries] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [profile]);

  async function loadData() {
    let projectQuery = supabase.from('projects').select('*');
    if (profile?.role === 'external') {
      projectQuery = projectQuery.eq('assigned_user_id', profile.user_id);
    }
    const { data: projects } = await projectQuery;

    const summaryData: ProjectSummary[] = [];

    for (const project of projects || []) {
      // 取得該計畫最新月報
      const { data: latestReport } = await supabase
        .from('monthly_reports')
        .select('id')
        .eq('project_id', project.id)
        .order('report_month', { ascending: false })
        .limit(1)
        .single();

      let totalBudget = 0;
      let totalActual = 0;
      let totalProgress = 0;
      let keyResultCount = 0;

      // 取得關鍵結果預算
      const { data: objectives } = await supabase
        .from('objectives')
        .select('id')
        .eq('project_id', project.id);

      for (const obj of objectives || []) {
        const { data: krs } = await supabase
          .from('key_results')
          .select('budget_amount')
          .eq('objective_id', obj.id);
        for (const kr of krs || []) {
          totalBudget += Number(kr.budget_amount) || 0;
          keyResultCount++;
        }
      }

      // 取得最新月報進度
      if (latestReport) {
        const { data: items } = await supabase
          .from('monthly_report_items')
          .select('progress_percentage, actual_amount')
          .eq('monthly_report_id', latestReport.id);

        for (const item of items || []) {
          totalActual += Number(item.actual_amount) || 0;
          totalProgress += item.progress_percentage || 0;
        }
      }

      const avgProgress = keyResultCount > 0 ? Math.round(totalProgress / keyResultCount) : 0;

      summaryData.push({
        project,
        totalBudget,
        totalActual,
        avgProgress,
        keyResultCount,
      });
    }

    setSummaries(summaryData);
    setLoading(false);
  }

  function getWarningLight(progress: number, budgetRate: number): { color: string; label: string } {
    if (progress >= 80 && budgetRate <= 100) {
      return { color: 'bg-green-500', label: '正常' };
    } else if (progress >= 50 || budgetRate <= 80) {
      return { color: 'bg-yellow-500', label: '注意' };
    } else {
      return { color: 'bg-red-500', label: '警告' };
    }
  }

  if (loading) return <div className="p-6">載入中...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">彙總報表</h1>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">計畫名稱</th>
              <th className="px-4 py-3 text-left">執行單位</th>
              <th className="px-4 py-3 text-center">關鍵結果數</th>
              <th className="px-4 py-3 text-right">預算金額</th>
              <th className="px-4 py-3 text-right">已執行金額</th>
              <th className="px-4 py-3 text-center">達成率</th>
              <th className="px-4 py-3 text-center">經費執行率</th>
              <th className="px-4 py-3 text-center">預警燈號</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {summaries.map(summary => {
              const budgetRate = summary.totalBudget > 0 
                ? Math.round((summary.totalActual / summary.totalBudget) * 100) 
                : 0;
              const warning = getWarningLight(summary.avgProgress, budgetRate);
              
              return (
                <tr key={summary.project.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{summary.project.project_name}</td>
                  <td className="px-4 py-3">{summary.project.organization}</td>
                  <td className="px-4 py-3 text-center">{summary.keyResultCount}</td>
                  <td className="px-4 py-3 text-right">{summary.totalBudget.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right">{summary.totalActual.toLocaleString()}</td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${Math.min(summary.avgProgress, 100)}%` }}
                        />
                      </div>
                      <span>{summary.avgProgress}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full" 
                          style={{ width: `${Math.min(budgetRate, 100)}%` }}
                        />
                      </div>
                      <span>{budgetRate}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-white text-xs ${warning.color}`}>
                      <span className="w-2 h-2 rounded-full bg-white opacity-80" />
                      {warning.label}
                    </span>
                  </td>
                </tr>
              );
            })}
            {summaries.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚無計畫資料</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 說明 */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg text-sm text-gray-600">
        <h3 className="font-semibold mb-2">預警燈號說明：</h3>
        <ul className="space-y-1">
          <li><span className="inline-block w-3 h-3 bg-green-500 rounded-full mr-2" />正常：達成率 ≥ 80% 且經費執行率 ≤ 100%</li>
          <li><span className="inline-block w-3 h-3 bg-yellow-500 rounded-full mr-2" />注意：達成率 ≥ 50% 或經費執行率 ≤ 80%</li>
          <li><span className="inline-block w-3 h-3 bg-red-500 rounded-full mr-2" />警告：達成率 &lt; 50% 且經費執行率 &gt; 80%</li>
        </ul>
      </div>
    </div>
  );
}
