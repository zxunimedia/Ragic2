'use client';

import { useState, useEffect, Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  DollarSign, 
  Target,
  Calendar,
  ArrowLeft,
  RefreshCw,
  LineChart as LineChartIcon
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  ReferenceLine
} from 'recharts';
import { supabaseService } from '@/lib/supabase-enhanced';
import { useRouter } from 'next/navigation';
import * as XLSX from 'xlsx';

interface ProjectSummary {
  project: {
    id: string;
    name: string;
    description: string | null;
    status: string;
    start_date: string | null;
    end_date: string | null;
  };
  budget: {
    totalBudget: number;
    totalSpent: number;
    remaining: number;
    executionRate: number;
    isOverBudget: boolean;
    warningLevel: 'normal' | 'warning' | 'danger';
  };
  lastReport: {
    year: number;
    month: number;
    totalActual: number;
    variance: number;
    createdAt: string;
  } | null;
  itemCount: number;
  lastUpdated: string;
}

export default function BudgetReportPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [detailedReport, setDetailedReport] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);

  // 獲取所有專案的預算執行概況
  const fetchProjectSummaries = async () => {
    try {
      setLoading(true);
      const result = await supabaseService.getAllBudgetExecutionSummary();
      if (result.success && result.data) {
        setProjects(result.data);
        
        // 如果有專案且未選中任何專案，自動選中第一個
        if (result.data.length > 0 && !selectedProjectId) {
          setSelectedProjectId(result.data[0].project.id);
        }
      }
    } catch (error) {
      console.error('獲取專案概況失敗:', error);
    } finally {
      setLoading(false);
    }
  };

  // 獲取詳細報表
  const fetchDetailedReport = async (projectId: string) => {
    try {
      setRefreshing(true);
      const result = await supabaseService.getBudgetExecutionReport(projectId);
      if (result.success && result.data) {
        setDetailedReport(result.data);
      }
    } catch (error) {
      console.error('獲取詳細報表失敗:', error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProjectSummaries();
  }, []);

  useEffect(() => {
    if (selectedProjectId) {
      fetchDetailedReport(selectedProjectId);
    }
  }, [selectedProjectId]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'TWD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (rate: number) => {
    return `${rate.toFixed(1)}%`;
  };

  const getStatusBadge = (status: string) => {
    const statusMap = {
      'active': { label: '進行中', variant: 'default' as const },
      'planning': { label: '規劃中', variant: 'secondary' as const },
      'completed': { label: '已完成', variant: 'outline' as const },
      'on_hold': { label: '暫停', variant: 'destructive' as const }
    };
    
    const config = statusMap[status as keyof typeof statusMap] || statusMap.active;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getWarningLevelBadge = (level: string, executionRate: number) => {
    if (level === 'danger') {
      return <Badge variant="destructive">超預算</Badge>;
    } else if (level === 'warning') {
      return <Badge className="bg-yellow-100 text-yellow-800">需注意</Badge>;
    } else {
      return <Badge variant="outline">正常</Badge>;
    }
  };

  const exportToExcel = (reportData: any) => {
    if (!reportData) return;

    // 創建工作簿
    const wb = XLSX.utils.book_new();

    // 工作表1：概況
    const overviewData = [
      ['專案名稱', reportData.project.name],
      ['預算總額', reportData.summary.totalBudget],
      ['已執行金額', reportData.summary.totalSpent],
      ['餘額/超支', Math.abs(reportData.summary.remaining)],
      ['執行率', `${reportData.summary.executionRate.toFixed(1)}%`],
      ['狀態', reportData.summary.warningLevel === 'danger' ? '超預算' : 
               reportData.summary.warningLevel === 'warning' ? '需注意' : '正常'],
      ['創建日期', new Date().toLocaleDateString('zh-TW')]
    ];

    const ws1 = XLSX.utils.aoa_to_sheet([
      ['預算執行報表 - 概況'],
      [''],
      ...overviewData
    ]);

    // 設置列寬
    ws1['!cols'] = [{ wch: 20 }, { wch: 15 }];

    // 工作表2：明細
    const detailData = [
      ['分類', '項目', '預算金額', '已執行', '餘額', '執行率']
    ];

    if (reportData.categoryStats && reportData.categoryStats.length > 0) {
      reportData.categoryStats.forEach((category: any) => {
        detailData.push([
          category.category,
          category.name,
          category.budgetAmount,
          category.spentAmount,
          category.remaining,
          `${category.executionRate.toFixed(1)}%`
        ]);
      });
    }

    const ws2 = XLSX.utils.aoa_to_sheet([
      ['預算執行報表 - 明細'],
      [''],
      ...detailData
    ]);

    // 設置列寬
    ws2['!cols'] = [{ wch: 15 }, { wch: 25 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 12 }];

    // 工作表3：月度趨勢
    const trendData = [
      ['月份', '當月支出', '累計支出']
    ];

    if (reportData.monthlyTrends && reportData.monthlyTrends.length > 0) {
      reportData.monthlyTrends.forEach((trend: any) => {
        trendData.push([
          trend.displayMonth || trend.month,
          trend.amount,
          trend.cumulativeAmount
        ]);
      });
    }

    const ws3 = XLSX.utils.aoa_to_sheet([
      ['預算執行報表 - 月度趨勢'],
      [''],
      ...trendData
    ]);

    // 設置列寬
    ws3['!cols'] = [{ wch: 15 }, { wch: 15 }, { wch: 15 }];

    // 添加工作表到工作簿
    XLSX.utils.book_append_sheet(wb, ws1, '概況');
    XLSX.utils.book_append_sheet(wb, ws2, '明細');
    XLSX.utils.book_append_sheet(wb, ws3, '月度趨勢');

    // 生成檔案名
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const projectName = reportData.project.name.replace(/[^\w\s-]/g, '').replace(/\s+/g, '_');
    const filename = `${projectName}_預算執行報表_${today}.xlsx`;

    // 匯出檔案
    XLSX.writeFile(wb, filename);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-48 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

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
              <BarChart3 className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">預算執行報表</h1>
            </div>
            <Button 
              onClick={fetchProjectSummaries}
              variant="outline"
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              刷新
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {projects.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">尚無專案數據</h3>
                <p className="text-gray-500 mb-4">
                  請先創建專案和預算項目後再查看執行報表。
                </p>
                <Button onClick={() => router.push('/budget')}>
                  前往預算管理
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* 專案選擇器 */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="h-5 w-5" />
                  <span>選擇專案查看詳細報表</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="請選擇專案" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.project.id} value={project.project.id}>
                        <div className="flex items-center justify-between w-full">
                          <span>{project.project.name}</span>
                          <div className="flex items-center space-x-2 ml-4">
                            {getWarningLevelBadge(project.budget.warningLevel, project.budget.executionRate)}
                            <span className="text-sm text-gray-500">
                              {formatPercentage(project.budget.executionRate)}
                            </span>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* 專案概況卡片 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {projects.map((project) => (
                <Card 
                  key={project.project.id} 
                  className={`cursor-pointer transition-all hover:shadow-lg ${
                    selectedProjectId === project.project.id ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => setSelectedProjectId(project.project.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{project.project.name}</CardTitle>
                      {getStatusBadge(project.project.status)}
                    </div>
                    {project.project.description && (
                      <p className="text-sm text-gray-600">{project.project.description}</p>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {/* 預算概況 */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-sm text-gray-500">預算總額</div>
                          <div className="text-lg font-semibold text-blue-600">
                            {formatCurrency(project.budget.totalBudget)}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">已執行</div>
                          <div className="text-lg font-semibold text-green-600">
                            {formatCurrency(project.budget.totalSpent)}
                          </div>
                        </div>
                      </div>
                      
                      {/* 執行率 */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-500">執行率:</span>
                          <span className="font-semibold">{formatPercentage(project.budget.executionRate)}</span>
                        </div>
                        {getWarningLevelBadge(project.budget.warningLevel, project.budget.executionRate)}
                      </div>

                      {/* 餘額 */}
                      <div className="flex items-center justify-between pt-2 border-t">
                        <span className="text-sm text-gray-500">餘額:</span>
                        <span className={`font-semibold ${
                          project.budget.remaining >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {formatCurrency(project.budget.remaining)}
                        </span>
                      </div>

                      {/* 最後更新 */}
                      <div className="flex items-center text-xs text-gray-400">
                        <Calendar className="h-3 w-3 mr-1" />
                        {new Date(project.lastUpdated).toLocaleDateString('zh-TW')}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* 詳細報表 */}
            {selectedProjectId && detailedReport && (
              <div className="space-y-6">
                {/* 專案總覽 */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>{detailedReport.project.name} - 預算執行總覽</span>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => fetchDetailedReport(selectedProjectId)}
                        disabled={refreshing}
                      >
                        <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                        刷新
                      </Button>
                      <Button 
                        variant="default" 
                        size="sm"
                        onClick={() => exportToExcel(detailedReport)}
                        disabled={!detailedReport}
                        className="ml-2"
                      >
                        <LineChartIcon className="h-4 w-4 mr-2" />
                        匯出 Excel
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      {/* 預算總額 */}
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-blue-600">預算總額</p>
                            <p className="text-2xl font-bold text-blue-900">
                              {formatCurrency(detailedReport.summary.totalBudget)}
                            </p>
                          </div>
                          <DollarSign className="h-8 w-8 text-blue-600" />
                        </div>
                      </div>

                      {/* 已執行金額 */}
                      <div className="bg-green-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-green-600">已執行金額</p>
                            <p className="text-2xl font-bold text-green-900">
                              {formatCurrency(detailedReport.summary.totalSpent)}
                            </p>
                          </div>
                          <TrendingUp className="h-8 w-8 text-green-600" />
                        </div>
                      </div>

                      {/* 執行率 */}
                      <div className="bg-purple-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-purple-600">執行率</p>
                            <p className="text-2xl font-bold text-purple-900">
                              {formatPercentage(detailedReport.summary.executionRate)}
                            </p>
                          </div>
                          <Target className="h-8 w-8 text-purple-600" />
                        </div>
                      </div>

                      {/* 餘額 */}
                      <div className={`p-4 rounded-lg ${
                        detailedReport.summary.remaining >= 0 
                          ? 'bg-yellow-50' 
                          : 'bg-red-50'
                      }`}>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className={`text-sm ${
                              detailedReport.summary.remaining >= 0 
                                ? 'text-yellow-600' 
                                : 'text-red-600'
                            }`}>
                              {detailedReport.summary.remaining >= 0 ? '餘額' : '超支金額'}
                            </p>
                            <p className={`text-2xl font-bold ${
                              detailedReport.summary.remaining >= 0 
                                ? 'text-yellow-900' 
                                : 'text-red-900'
                            }`}>
                              {formatCurrency(Math.abs(detailedReport.summary.remaining))}
                            </p>
                          </div>
                          {detailedReport.summary.remaining >= 0 ? (
                            <TrendingUp className="h-8 w-8 text-yellow-600" />
                          ) : (
                            <TrendingDown className="h-8 w-8 text-red-600" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* 警告信息 */}
                    {detailedReport.summary.warningLevel !== 'normal' && (
                      <div className={`mt-4 p-4 rounded-lg ${
                        detailedReport.summary.warningLevel === 'danger' 
                          ? 'bg-red-50 border border-red-200' 
                          : 'bg-yellow-50 border border-yellow-200'
                      }`}>
                        <div className="flex items-center">
                          <AlertTriangle className={`h-5 w-5 mr-2 ${
                            detailedReport.summary.warningLevel === 'danger' 
                              ? 'text-red-600' 
                              : 'text-yellow-600'
                          }`} />
                          <span className={`font-medium ${
                            detailedReport.summary.warningLevel === 'danger' 
                              ? 'text-red-800' 
                              : 'text-yellow-800'
                          }`}>
                            {detailedReport.summary.warningLevel === 'danger' 
                              ? '預算已超支，請立即關注！' 
                              : '預算執行率超過 80%，請注意控制支出。'
                            }
                          </span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* 分類統計 */}
                <Card>
                  <CardHeader>
                    <CardTitle>分類執行統計</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {detailedReport.categoryStats.map((category: any) => (
                        <div key={category.category} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-semibold">{category.category}</h4>
                            <Badge variant="outline">
                              {formatPercentage(category.executionRate)}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                              <span className="text-gray-500">預算:</span>
                              <span className="ml-2 font-medium">{formatCurrency(category.budget)}</span>
                            </div>
                            <div>
                              <span className="text-gray-500">已執行:</span>
                              <span className="ml-2 font-medium text-green-600">
                                {formatCurrency(category.spent)}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">餘額:</span>
                              <span className={`ml-2 font-medium ${
                                category.remaining >= 0 ? 'text-yellow-600' : 'text-red-600'
                              }`}>
                                {formatCurrency(category.remaining)}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* 月度趨勢圖表 */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <LineChartIcon className="h-5 w-5" />
                      <span>月度執行趨勢</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {detailedReport.monthlyTrends && detailedReport.monthlyTrends.length > 0 ? (
                      <div className="space-y-4">
                        {/* 圖表控制 */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-2">
                              <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                              <span className="text-sm text-gray-600">月度支出</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                              <span className="text-sm text-gray-600">累計支出</span>
                            </div>
                          </div>
                          <div className="text-sm text-gray-500">
                            數據範圍：{detailedReport.monthlyTrends.length} 個月
                          </div>
                        </div>

                        {/* 圖表容器 */}
                        <div className="h-80 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                              data={detailedReport.monthlyTrends}
                              margin={{
                                top: 20,
                                right: 30,
                                left: 20,
                                bottom: 20,
                              }}
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                              <XAxis 
                                dataKey="monthName" 
                                stroke="#6b7280"
                                fontSize={12}
                                tick={{ fill: '#6b7280' }}
                              />
                              <YAxis 
                                stroke="#6b7280"
                                fontSize={12}
                                tick={{ fill: '#6b7280' }}
                                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
                              />
                              <Tooltip 
                                formatter={(value: number, name: string) => [
                                  formatCurrency(value), 
                                  name === 'amount' ? '月度支出' : '累計支出'
                                ]}
                                labelFormatter={(label, payload) => {
                                  if (payload && payload[0] && payload[0].payload) {
                                    return payload[0].payload.displayMonth;
                                  }
                                  return label;
                                }}
                                contentStyle={{
                                  backgroundColor: '#f9fafb',
                                  border: '1px solid #d1d5db',
                                  borderRadius: '8px',
                                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                }}
                              />
                              <Legend />
                              
                              {/* 月度支出線 */}
                              <Line 
                                type="monotone" 
                                dataKey="amount" 
                                stroke="#2563eb" 
                                strokeWidth={2}
                                dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }}
                                activeDot={{ r: 6, stroke: '#2563eb', strokeWidth: 2 }}
                                name="月度支出"
                              />
                              
                              {/* 累計支出線 */}
                              <Line 
                                type="monotone" 
                                dataKey="cumulativeAmount" 
                                stroke="#16a34a" 
                                strokeWidth={3}
                                dot={{ fill: '#16a34a', strokeWidth: 2, r: 4 }}
                                activeDot={{ r: 6, stroke: '#16a34a', strokeWidth: 2 }}
                                name="累計支出"
                              />
                              
                              {/* 預算線（參考線） */}
                              {detailedReport.summary.totalBudget > 0 && (
                                <ReferenceLine 
                                  y={detailedReport.summary.totalBudget} 
                                  stroke="#dc2626" 
                                  strokeDasharray="5 5"
                                  label={{ 
                                    value: "預算總額", 
                                    position: "topRight",
                                    fontSize: 12,
                                    fill: '#dc2626'
                                  }}
                                />
                              )}
                            </LineChart>
                          </ResponsiveContainer>
                        </div>

                        {/* 統計摘要 */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-4 border-t">
                          <div className="text-center">
                            <div className="text-sm text-gray-500">平均月支出</div>
                            <div className="text-lg font-semibold text-blue-600">
                              {formatCurrency(
                                detailedReport.monthlyTrends.reduce((sum, item) => sum + item.amount, 0) / 
                                detailedReport.monthlyTrends.length
                              )}
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm text-gray-500">最高月支出</div>
                            <div className="text-lg font-semibold text-red-600">
                              {formatCurrency(
                                Math.max(...detailedReport.monthlyTrends.map(item => item.amount))
                              )}
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm text-gray-500">最低月支出</div>
                            <div className="text-lg font-semibold text-green-600">
                              {formatCurrency(
                                Math.min(...detailedReport.monthlyTrends.map(item => item.amount))
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <LineChartIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">暫無月度數據</h3>
                        <p className="text-gray-500">
                          該專案尚未有月度支出記錄。請先創建月報後再查看趨勢圖表。
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* 超預算項目 */}
                {detailedReport.overBudgetItems.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center text-red-600">
                        <AlertTriangle className="h-5 w-5 mr-2" />
                        超預算項目
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {detailedReport.overBudgetItems.map((item: any) => (
                          <div key={item.id} className="border border-red-200 rounded-lg p-4 bg-red-50">
                            <div className="flex items-center justify-between">
                              <div>
                                <h5 className="font-medium">{item.item_name}</h5>
                                <p className="text-sm text-gray-600">{item.category}</p>
                              </div>
                              <div className="text-right">
                                <div className="text-sm text-gray-500">超支金額</div>
                                <div className="text-lg font-bold text-red-600">
                                  {formatCurrency(item.overBudgetAmount)}
                                </div>
                                <div className="text-xs text-red-500">
                                  超支 {formatPercentage(item.overBudgetRate)}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
