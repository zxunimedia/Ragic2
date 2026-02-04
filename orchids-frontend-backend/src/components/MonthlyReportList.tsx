'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, TrendingUp, FileText, Eye, Edit } from 'lucide-react';
import { supabaseService } from '@/lib/supabase-enhanced';
import { Database } from '@/types/database';

interface MonthlyReportListProps {
  projectId: string;
  year: number;
  month: number;
  onReportEdit?: (report: MonthlyReport) => void;
}

type MonthlyReport = Database['public']['Tables']['monthly_reports']['Row'];

export function MonthlyReportList({ projectId, year, month }: MonthlyReportListProps) {
  const [reports, setReports] = useState<MonthlyReport[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (projectId) {
      fetchMonthlyReports();
    }
  }, [projectId, year, month]);

  const fetchMonthlyReports = async () => {
    setLoading(true);
    try {
      const result = await supabaseService.getMonthlyReports(projectId);
      if (result.success && result.data) {
        // 過濾指定年份和月份的報告
        const filteredReports = result.data.filter(report => 
          report.year === year && report.month === month
        );
        setReports(filteredReports);
      }
    } catch (error) {
      console.error('獲取月報列表失敗:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-TW');
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-500">載入中...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (reports.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">尚無月報</h3>
            <p className="text-gray-500 mb-4">
              {year} 年 {month} 月尚未建立月報。
            </p>
            <Button 
              onClick={() => window.location.reload()} 
              variant="outline"
              className="border-blue-200 text-blue-700 hover:bg-blue-50"
            >
              重新整理
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>月報列表</span>
            <Badge variant="secondary">
              {year} 年 {month} 月
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reports.map((report) => (
              <div
                key={report.id}
                className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {year} 年 {month} 月月報
                      </h3>
                      <Badge className="bg-green-100 text-green-800">
                        已建立
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4" />
                        <span>報告日期: {formatDate(report.report_date)}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <TrendingUp className="h-4 w-4" />
                        <span>建立時間: {formatDate(report.created_at)}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <FileText className="h-4 w-4" />
                        <span>ID: {report.id.slice(0, 8)}...</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="border-blue-200 text-blue-700 hover:bg-blue-50"
                      onClick={() => window.open(`/monthly-report/${report.id}`, '_blank')}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      查看詳情
                    </Button>
                    {onReportEdit && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="border-green-200 text-green-700 hover:bg-green-50"
                        onClick={() => onReportEdit(report)}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        編輯
                      </Button>
                    )}
                  </div>
                </div>

                {/* 這裡可以添加月報的詳細信息 */}
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">狀態:</span>
                      <Badge className="ml-2 bg-green-100 text-green-800">
                        已完成
                      </Badge>
                    </div>
                    <div>
                      <span className="text-gray-500">項目數量:</span>
                      <span className="ml-2 font-medium">0</span>
                    </div>
                    <div>
                      <span className="text-gray-500">預算總額:</span>
                      <span className="ml-2 font-medium text-blue-600">NT$ 0</span>
                    </div>
                    <div>
                      <span className="text-gray-500">實際支出:</span>
                      <span className="ml-2 font-medium text-green-600">NT$ 0</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 統計信息 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>月報統計</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {reports.length}
              </div>
              <div className="text-sm text-gray-600">本月月報數量</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {reports.filter(r => new Date(r.created_at).getMonth() === new Date().getMonth()).length}
              </div>
              <div className="text-sm text-gray-600">本月新建月報</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {reports.length > 0 ? '100%' : '0%'}
              </div>
              <div className="text-sm text-gray-600">完成率</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}