'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Calendar, FileText, TrendingUp, ArrowLeft } from 'lucide-react';
import { MonthlyReportForm } from '@/components/MonthlyReportForm';
import { MonthlyReportList } from '@/components/MonthlyReportList';
import { supabaseService } from '@/lib/supabase-enhanced';
import { Database } from '@/types/database';
import { useRouter } from 'next/navigation';

interface Project {
  id: string;
  name: string;
  description: string | null;
}

interface BudgetItemDropdown {
  value: string;
  label: string;
  category: string;
  unit_price: number;
  description: string | null;
}

// 內部組件，使用 useSearchParams
function MonthlyReportContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [budgetItems, setBudgetItems] = useState<BudgetItemDropdown[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingReport, setEditingReport] = useState<any>(null);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);

  // 從 URL 參數獲取專案 ID
  useEffect(() => {
    const projectId = searchParams.get('projectId');
    if (projectId) {
      setSelectedProjectId(projectId);
    }
  }, [searchParams]);

  // 獲取專案列表
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const result = await supabaseService.getProjects();
        if (result.success && result.data) {
          setProjects(result.data);
        }
      } catch (error) {
        console.error('獲取專案列表失敗:', error);
      }
    };

    fetchProjects();
  }, []);

  // 當選擇專案時，獲取預算項目
  useEffect(() => {
    if (selectedProjectId) {
      fetchBudgetItemsForDropdown();
    }
  }, [selectedProjectId]);

  const fetchBudgetItemsForDropdown = async () => {
    if (!selectedProjectId) return;
    
    setLoading(true);
    try {
      const result = await supabaseService.getBudgetItemsForDropdown(selectedProjectId);
      if (result.success && result.data) {
        setBudgetItems(result.data);
      }
    } catch (error) {
      console.error('獲取預算項目下拉選單失敗:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProjectChange = (projectId: string) => {
    setSelectedProjectId(projectId);
    // 更新 URL
    const url = new URL(window.location.href);
    url.searchParams.set('projectId', projectId);
    router.push(url.pathname + url.search);
  };

  const handleCreateReport = () => {
    setEditingReport(null);
    setShowForm(true);
  };

  const handleReportEdit = (report: any) => {
    setEditingReport(report);
    setShowForm(true);
  };

  const handleReportCreated = () => {
    setShowForm(false);
    setEditingReport(null);
    // 這裡可以添加重新獲取月報列表的邏輯
  };

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  // 生成年份選項（當前年份前後5年）
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

  // 生成月份選項
  const monthOptions = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 頁面標題 */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <Button 
                variant="ghost" 
                onClick={() => router.push('/budget')}
                className="mr-2"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <Calendar className="h-8 w-8 text-green-600" />
              <h1 className="text-2xl font-bold text-gray-900">月報管理系統</h1>
            </div>
            {selectedProject && (
              <Button onClick={handleCreateReport} className="bg-green-600 hover:bg-green-700">
                <Plus className="h-4 w-4 mr-2" />
                新建月報
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 專案和時間選擇 */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>月報查詢</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* 專案選擇 */}
              <div className="space-y-2">
                <Label htmlFor="project">專案</Label>
                <Select value={selectedProjectId} onValueChange={handleProjectChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="請選擇專案" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        <div className="flex flex-col">
                          <span className="font-medium">{project.name}</span>
                          {project.description && (
                            <span className="text-sm text-gray-500">{project.description}</span>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 年份選擇 */}
              <div className="space-y-2">
                <Label htmlFor="year">年份</Label>
                <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(parseInt(value))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {yearOptions.map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year} 年
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 月份選擇 */}
              <div className="space-y-2">
                <Label htmlFor="month">月份</Label>
                <Select value={selectedMonth.toString()} onValueChange={(value) => setSelectedMonth(parseInt(value))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {monthOptions.map((month) => (
                      <SelectItem key={month} value={month.toString()}>
                        {month} 月
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {selectedProject ? (
          <>
            {/* 專案信息 */}
            <Card className="mb-6">
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{selectedProject.name}</h3>
                    {selectedProject.description && (
                      <p className="text-gray-600">{selectedProject.description}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500">查詢期間</div>
                    <div className="text-lg font-semibold text-gray-900">
                      {selectedYear} 年 {selectedMonth} 月
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 月報表單 */}
            {showForm && (
              <MonthlyReportForm
                projectId={selectedProjectId}
                budgetItems={budgetItems}
                editingReport={editingReport}
                onReportCreated={handleReportCreated}
                onCancel={() => {
                  setShowForm(false);
                  setEditingReport(null);
                }}
              />
            )}

            {/* 月報列表 */}
            {!showForm && (
              <MonthlyReportList
                projectId={selectedProjectId}
                year={selectedYear}
                month={selectedMonth}
                onReportEdit={handleReportEdit}
              />
            )}
          </>
        ) : (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">請選擇專案</h3>
                <p className="text-gray-500">
                  請從上方下拉選單選擇一個專案來查看和管理月報。
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

// 主頁面組件，使用 Suspense 包裝
export default function MonthlyReportPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-2 text-gray-500">載入中...</p>
        </div>
      </div>
    }>
      <MonthlyReportContent />
    </Suspense>
  );
}