'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Calculator, PieChart } from 'lucide-react';

interface BudgetSummaryProps {
  summary: {
    by_category: Array<{
      category: string;
      total_amount: number;
      item_count: number;
      total_quantity: number;
    }>;
    total_budget: number;
    total_items: number;
  };
  projectName: string;
}

const categoryColors = {
  '人事費': 'bg-blue-500',
  '業務費': 'bg-green-500',
  '雜支': 'bg-yellow-500'
};

const categoryBadgeColors = {
  '人事費': 'bg-blue-100 text-blue-800',
  '業務費': 'bg-green-100 text-green-800',
  '雜支': 'bg-yellow-100 text-yellow-800'
};

export function BudgetSummary({ summary, projectName }: BudgetSummaryProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'TWD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getCategoryPercentage = (categoryAmount: number) => {
    if (summary.total_budget === 0) return 0;
    return (categoryAmount / summary.total_budget) * 100;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {/* 總覽卡片 */}
      <Card className="md:col-span-3">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calculator className="h-5 w-5" />
            <span>預算總覽</span>
            <span className="text-sm font-normal text-gray-500">- {projectName}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 總預算 */}
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {formatCurrency(summary.total_budget)}
              </div>
              <div className="text-sm text-gray-600">總預算</div>
            </div>

            {/* 項目數量 */}
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {summary.total_items}
              </div>
              <div className="text-sm text-gray-600">預算項目</div>
            </div>

            {/* 分類數量 */}
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {summary.by_category.length}
              </div>
              <div className="text-sm text-gray-600">預算分類</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 分類統計 */}
      {summary.by_category.map((category) => {
        const percentage = getCategoryPercentage(category.total_amount);
        
        return (
          <Card key={category.category}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <PieChart className="h-5 w-5" />
                  <span>{category.category}</span>
                </div>
                <Badge className={categoryBadgeColors[category.category as keyof typeof categoryBadgeColors]}>
                  {category.item_count} 項
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 金額 */}
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900 mb-1">
                  {formatCurrency(category.total_amount)}
                </div>
                <div className="text-sm text-gray-500">
                  {percentage.toFixed(1)}% 的總預算
                </div>
              </div>

              {/* 進度條 */}
              <div className="space-y-2">
                <Progress 
                  value={percentage} 
                  className="h-3"
                  style={{
                    '--progress-background': categoryColors[category.category as keyof typeof categoryColors]
                  } as React.CSSProperties}
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>0</span>
                  <span>{formatCurrency(summary.total_budget)}</span>
                </div>
              </div>

              {/* 詳細信息 */}
              <div className="pt-2 border-t border-gray-100">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">項目數量</span>
                  <span className="font-medium">{category.item_count} 個</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-gray-600">總數量</span>
                  <span className="font-medium">{category.total_quantity.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-gray-600">平均單價</span>
                  <span className="font-medium">
                    {formatCurrency(category.total_quantity > 0 ? category.total_amount / category.total_quantity : 0)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}

      {/* 預算分配圖表（簡化版） */}
      {summary.by_category.length > 0 && (
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>預算分配圖表</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {summary.by_category.map((category) => {
                const percentage = getCategoryPercentage(category.total_amount);
                
                return (
                  <div key={category.category} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-4 h-4 rounded"
                          style={{ backgroundColor: categoryColors[category.category as keyof typeof categoryColors] }}
                        ></div>
                        <span className="font-medium">{category.category}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">{formatCurrency(category.total_amount)}</div>
                        <div className="text-sm text-gray-500">{percentage.toFixed(1)}%</div>
                      </div>
                    </div>
                    <Progress 
                      value={percentage} 
                      className="h-2"
                      style={{
                        '--progress-background': categoryColors[category.category as keyof typeof categoryColors]
                      } as React.CSSProperties}
                    />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}