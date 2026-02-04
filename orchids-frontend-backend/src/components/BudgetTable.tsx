'use client';

import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Edit, Trash2, MoreHorizontal, Calculator } from 'lucide-react';
import { EditBudgetItemDialog } from './EditBudgetItemDialog';
import { Database } from '@/types/database';
import { supabaseService } from '@/lib/supabase-enhanced';

type BudgetItem = Database['public']['Tables']['budget_items']['Row'];

interface BudgetTableProps {
  budgetItems: BudgetItem[];
  loading: boolean;
  onItemUpdated: () => void;
  onItemDeleted: () => void;
}

const categoryColors = {
  '人事費': 'bg-blue-100 text-blue-800',
  '業務費': 'bg-green-100 text-green-800',
  '雜支': 'bg-yellow-100 text-yellow-800'
};

export function BudgetTable({ budgetItems, loading, onItemUpdated, onItemDeleted }: BudgetTableProps) {
  const [editingItem, setEditingItem] = useState<BudgetItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<string>('');

  // 按分類分組預算項目
  const groupedItems = budgetItems.reduce((groups, item) => {
    if (!groups[item.category]) {
      groups[item.category] = [];
    }
    groups[item.category].push(item);
    return groups;
  }, {} as Record<string, BudgetItem[]>);

  const categories = ['人事費', '業務費', '雜支'];

  const handleEdit = (item: BudgetItem) => {
    setEditingItem(item);
  };

  const handleDelete = async (item: BudgetItem) => {
    if (!confirm(`確定要刪除預算項目「${item.item_name}」嗎？\n\n注意：刪除後相關的月報支出記錄將保留但不再連結到此項目。`)) {
      return;
    }

    setDeleteLoading(item.id);
    try {
      const result = await supabaseService.deleteBudgetItem(item.id);
      if (result.success) {
        // 顯示成功訊息
        alert(result.message || '預算項目刪除成功');
        
        // 通知父組件重新獲取數據
        onItemDeleted();
      } else {
        alert('刪除失敗：' + result.error);
      }
    } catch (error) {
      console.error('刪除預算項目失敗:', error);
      alert('刪除失敗，請稍後再試');
    } finally {
      setDeleteLoading('');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'TWD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const calculateCategoryTotal = (items: BudgetItem[]) => {
    return items.reduce((sum, item) => sum + item.total_price, 0);
  };

  const calculateGrandTotal = () => {
    return Object.values(groupedItems).flat().reduce((sum, items) => sum + calculateCategoryTotal(items), 0);
  };

  const calculateTotalSpent = () => {
    return budgetItems.reduce((sum, item) => sum + (item.spent_amount || 0), 0);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-24 mb-4"></div>
            <div className="space-y-2">
              {[1, 2, 3].map((j) => (
                <div key={j} className="h-16 bg-gray-100 rounded"></div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (budgetItems.length === 0) {
    return (
      <div className="text-center py-12">
        <Calculator className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">尚無預算項目</h3>
        <p className="text-gray-500">
          點擊「新增預算項目」按鈕開始建立預算項目。
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {categories.map((category) => {
        const items = groupedItems[category] || [];
        const categoryTotal = calculateCategoryTotal(items);
        
        if (items.length === 0) return null;

        return (
          <div key={category} className="space-y-4">
            {/* 分類標題和統計 */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Badge className={categoryColors[category as keyof typeof categoryColors]}>
                  {category}
                </Badge>
                <span className="text-sm text-gray-600">
                  {items.length} 個項目
                </span>
              </div>
              <div className="text-right">
                <div className="text-lg font-semibold text-gray-900">
                  {formatCurrency(categoryTotal)}
                </div>
                <div className="text-sm text-gray-500">小計</div>
              </div>
            </div>

            {/* 分類表格 */}
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="w-[300px]">工作事項</TableHead>
                    <TableHead className="text-center">數量</TableHead>
                    <TableHead className="text-center">單位</TableHead>
                    <TableHead className="text-right">單價</TableHead>
                    <TableHead className="text-right">預算金額</TableHead>
                    <TableHead className="text-right">已執行金額</TableHead>
                    <TableHead className="text-center">執行率</TableHead>
                    <TableHead className="w-[100px]">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id} className="hover:bg-gray-50">
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">{item.item_name}</div>
                          {item.description && (
                            <div className="text-sm text-gray-500">{item.description}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">{item.quantity.toLocaleString()}</TableCell>
                      <TableCell className="text-center">{item.unit}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.unit_price)}</TableCell>
                      <TableCell className="text-right font-semibold">{formatCurrency(item.total_price)}</TableCell>
                      <TableCell className="text-right font-semibold text-blue-600">
                        {formatCurrency(item.spent_amount || 0)}
                      </TableCell>
                      <TableCell className="text-center">
                        {(() => {
                          const executionRate = item.total_price > 0 
                            ? Math.round((item.spent_amount || 0) / item.total_price * 100)
                            : 0;
                          const isOverBudget = executionRate > 100;
                          
                          return (
                            <Badge 
                              variant={isOverBudget ? "destructive" : "secondary"}
                              className={isOverBudget ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}
                            >
                              {executionRate}%
                            </Badge>
                          );
                        })()}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => handleEdit(item)}
                              className="cursor-pointer"
                            >
                              <Edit className="h-4 w-4 mr-2" />
                              編輯
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDelete(item)}
                              className="cursor-pointer text-red-600"
                              disabled={deleteLoading === item.id}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              {deleteLoading === item.id ? '刪除中...' : '刪除'}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        );
      })}

      {/* 總計 */}
      <div className="border-t-2 border-gray-200 pt-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 px-6 py-4 rounded-lg text-center">
            <div className="text-sm text-blue-600">預算總額</div>
            <div className="text-2xl font-bold text-blue-900">
              {formatCurrency(calculateGrandTotal())}
            </div>
          </div>
          <div className="bg-green-50 px-6 py-4 rounded-lg text-center">
            <div className="text-sm text-green-600">已執行金額</div>
            <div className="text-2xl font-bold text-green-900">
              {formatCurrency(calculateTotalSpent())}
            </div>
          </div>
          <div className="bg-gray-50 px-6 py-4 rounded-lg text-center">
            <div className="text-sm text-gray-600">整體執行率</div>
            <div className={`text-2xl font-bold ${
              calculateGrandTotal() > 0 
                ? (calculateTotalSpent() / calculateGrandTotal() > 1 ? 'text-red-600' : 'text-gray-900')
                : 'text-gray-900'
            }`}>
              {calculateGrandTotal() > 0 
                ? `${Math.round(calculateTotalSpent() / calculateGrandTotal() * 100)}%`
                : '0%'
              }
            </div>
          </div>
        </div>
      </div>

      {/* 編輯對話框 */}
      {editingItem && (
        <EditBudgetItemDialog
          item={editingItem}
          open={!!editingItem}
          onOpenChange={(open) => !open && setEditingItem(null)}
          onItemUpdated={onItemUpdated}
        />
      )}
    </div>
  );
}