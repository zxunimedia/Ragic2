'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Plus, X, Loader2, Edit } from 'lucide-react';
import { supabaseService } from '@/lib/supabase-enhanced';
import { Database } from '@/types/database';

interface MonthlyReportFormProps {
  projectId: string;
  budgetItems: Array<{
    value: string;
    label: string;
    category: string;
    unit_price: number;
    description: string | null;
  }>;
  editingReport?: any;
  onReportCreated: () => void;
  onCancel: () => void;
}

interface ExpenseItem {
  budget_item_id: string | null;
  category: string;
  item_name: string;
  quantity: number;
  unit: string;
  unit_price: number;
  description: string;
  actual_amount: number;
  is_manual_entry: boolean; // 是否為手動輸入
}

export function MonthlyReportForm({ projectId, budgetItems, editingReport, onReportCreated, onCancel }: MonthlyReportFormProps) {
  const [loading, setLoading] = useState(false);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([
    {
      budget_item_id: null,
      category: '',
      item_name: '',
      quantity: 1,
      unit: '個',
      unit_price: 0,
      description: '',
      actual_amount: 0,
      is_manual_entry: false
    }
  ]);

  // 載入編輯數據
  useEffect(() => {
    if (editingReport) {
      // 載入編輯報告的數據
      loadEditingData();
    }
  }, [editingReport]);

  const loadEditingData = async () => {
    if (!editingReport) return;

    try {
      // 獲取月報的支出明細
      const result = await supabaseService.getMonthlyReportExpenses(editingReport.id);
      if (result.success && result.data) {
        // 轉換數據格式
        const expenseItems = result.data.map((expense: any) => ({
          budget_item_id: expense.budget_item_id,
          category: expense.category,
          item_name: expense.item_name,
          quantity: expense.quantity,
          unit: expense.unit,
          unit_price: expense.unit_price,
          description: expense.description || '',
          actual_amount: expense.actual_amount,
          is_manual_entry: !expense.budget_item_id
        }));

        setExpenses(expenseItems.length > 0 ? expenseItems : [{
          budget_item_id: null,
          category: '',
          item_name: '',
          quantity: 1,
          unit: '個',
          unit_price: 0,
          description: '',
          actual_amount: 0,
          is_manual_entry: false
        }]);
      }
    } catch (error) {
      console.error('載入編輯數據失敗:', error);
    }
  };

  const currentDate = new Date();
  const defaultReportDate = currentDate.toISOString().split('T')[0];

  const handleBudgetItemSelect = (index: number, budgetItemId: string) => {
    const newExpenses = [...expenses];
    
    if (budgetItemId === 'manual') {
      // 手動輸入模式
      newExpenses[index] = {
        ...newExpenses[index],
        budget_item_id: null,
        category: '',
        item_name: '',
        unit: '個',
        unit_price: 0,
        description: '',
        actual_amount: 0,
        is_manual_entry: true
      };
    } else {
      // 選擇預算項目
      const selectedItem = budgetItems.find(item => item.value === budgetItemId);
      if (selectedItem) {
        // 解析顯示格式：[分類] 項目名稱 (預算: $xxx)
        const label = selectedItem.label;
        const categoryMatch = label.match(/^\[(.+?)\]/);
        const priceMatch = label.match(/\(預算: \$(\d+)\)/);
        
        newExpenses[index] = {
          ...newExpenses[index],
          budget_item_id: budgetItemId,
          category: selectedItem.category,
          item_name: selectedItem.label.split(' - ')[1] || selectedItem.label,
          unit_price: selectedItem.unit_price,
          description: selectedItem.description || '',
          is_manual_entry: false,
          actual_amount: selectedItem.unit_price * newExpenses[index].quantity // 自動帶入預算金額作為參考
        };
      }
    }
    
    setExpenses(newExpenses);
  };

  const handleExpenseChange = (index: number, field: keyof ExpenseItem, value: any) => {
    const newExpenses = [...expenses];
    newExpenses[index] = {
      ...newExpenses[index],
      [field]: value
    };

    // 如果改變了數量或單價，自動計算總價
    if (field === 'quantity' || field === 'unit_price') {
      newExpenses[index].total_price = newExpenses[index].quantity * newExpenses[index].unit_price;
    }

    setExpenses(newExpenses);
  };

  const addExpenseItem = () => {
    setExpenses([...expenses, {
      budget_item_id: null,
      category: '',
      item_name: '',
      quantity: 1,
      unit: '個',
      unit_price: 0,
      description: '',
      actual_amount: 0,
      is_manual_entry: false
    }]);
  };

  const removeExpenseItem = (index: number) => {
    if (expenses.length > 1) {
      setExpenses(expenses.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 驗證必填項目
    if (expenses.length === 0) {
      alert('請至少新增一個支出項目');
      return;
    }

    for (let i = 0; i < expenses.length; i++) {
      const expense = expenses[i];
      if (!expense.category || !expense.item_name) {
        alert(`第 ${i + 1} 個支出項目的分類和項目名稱為必填項目`);
        return;
      }
    }

    setLoading(true);
    try {
      // 獲取當前年月
      const currentDate = new Date();
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth() + 1;

      // 構建提交數據
      const submitData = {
        project_id: projectId,
        year: year,
        month: month,
        expenses: expenses.map(expense => ({
          budget_item_id: expense.budget_item_id,
          category: expense.category,
          item_name: expense.item_name,
          quantity: expense.quantity,
          unit: expense.unit,
          unit_price: expense.unit_price,
          actual_amount: expense.actual_amount,
          description: expense.description
        })),
        notes: `MOC專案管理系統 - ${year}年${month}月支出報告`
      };

      // 根據是編輯還是新建選擇不同的API端點
      const apiEndpoint = editingReport ? `/api/monthly-reports/${editingReport.id}` : '/api/monthly-reports';
      const httpMethod = editingReport ? 'PUT' : 'POST';

      const response = await fetch(apiEndpoint, {
        method: httpMethod,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || '提交失敗');
      }

      const action = editingReport ? '更新' : '創建';
      alert(`${result.message || `${action}成功`}\n\n預算總額: ${formatCurrency(result.data.total_budget)}\n實際支出: ${formatCurrency(result.data.total_actual)}\n差異: ${formatCurrency(result.data.variance)}`);
      onReportCreated();
    } catch (error: any) {
      console.error('創建月報失敗:', error);
      alert(`創建失敗: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'TWD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const calculateTotal = () => {
    return expenses.reduce((sum, expense) => sum + expense.unit_price * expense.quantity, 0);
  };

  const calculateTotalActual = () => {
    return expenses.reduce((sum, expense) => sum + expense.actual_amount, 0);
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          {editingReport ? <Edit className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
          <span>{editingReport ? '編輯月報' : '新建月報'}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 支出明細 */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-lg font-semibold">支出明細</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addExpenseItem}
                className="border-blue-200 text-blue-700 hover:bg-blue-50"
              >
                <Plus className="h-4 w-4 mr-2" />
                新增項目
              </Button>
            </div>

            <div className="space-y-4">
              {expenses.map((expense, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">項目 {index + 1}</h4>
                    {expenses.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeExpenseItem(index)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* 項目說明（改為下拉選單） */}
                    <div className="space-y-2">
                      <Label>項目說明 *</Label>
                      <Select
                        value={expense.budget_item_id || (expense.is_manual_entry ? 'manual' : '')}
                        onValueChange={(value) => handleBudgetItemSelect(index, value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="請選擇或輸入項目說明" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="manual">手動輸入新項目</SelectItem>
                          {budgetItems.map((item) => {
                            // 格式化顯示：[分類] 項目名稱 (預算: $xxx)
                            const displayText = `[${item.category}] ${item.label} (預算: ${formatCurrency(item.unit_price)})`;
                            return (
                              <SelectItem key={item.value} value={item.value}>
                                {displayText}
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* 分類（僅在手动輸入時顯示） */}
                    {!expense.is_manual_entry && expense.category && (
                      <div className="space-y-2">
                        <Label>分類</Label>
                        <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                          {expense.category}
                        </div>
                      </div>
                    )}

                    {expense.is_manual_entry && (
                      <div className="space-y-2">
                        <Label htmlFor={`category-${index}`}>分類 *</Label>
                        <Select
                          value={expense.category}
                          onValueChange={(value) => handleExpenseChange(index, 'category', value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="請選擇分類" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="人事費">人事費</SelectItem>
                            <SelectItem value="業務費">業務費</SelectItem>
                            <SelectItem value="雜支">雜支</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    {/* 項目名稱（僅在手動輸入時顯示） */}
                    {expense.is_manual_entry && (
                      <div className="space-y-2">
                        <Label htmlFor={`item_name-${index}`}>項目名稱 *</Label>
                        <Input
                          id={`item_name-${index}`}
                          value={expense.item_name}
                          onChange={(e) => handleExpenseChange(index, 'item_name', e.target.value)}
                          placeholder="請輸入項目名稱"
                          required
                        />
                      </div>
                    )}

                    {/* 預算參考（從預算項目選擇時顯示） */}
                    {!expense.is_manual_entry && expense.budget_item_id && (
                      <div className="space-y-2">
                        <Label>預算參考</Label>
                        <div className="text-sm bg-blue-50 p-2 rounded">
                          <div className="font-medium text-blue-700">
                            {formatCurrency(expense.unit_price)}
                          </div>
                          <div className="text-xs text-blue-600">
                            單位：{expense.unit || '個'}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 數量 */}
                    <div className="space-y-2">
                      <Label htmlFor={`quantity-${index}`}>數量</Label>
                      <Input
                        id={`quantity-${index}`}
                        type="number"
                        min="1"
                        value={expense.quantity}
                        onChange={(e) => handleExpenseChange(index, 'quantity', parseInt(e.target.value) || 1)}
                      />
                    </div>

                    {/* 單位 */}
                    <div className="space-y-2">
                      <Label htmlFor={`unit-${index}`}>單位</Label>
                      <Input
                        id={`unit-${index}`}
                        value={expense.unit}
                        onChange={(e) => handleExpenseChange(index, 'unit', e.target.value)}
                        placeholder="請輸入單位"
                      />
                    </div>

                    {/* 單價 */}
                    <div className="space-y-2">
                      <Label htmlFor={`unit_price-${index}`}>單價 (元)</Label>
                      <Input
                        id={`unit_price-${index}`}
                        type="number"
                        min="0"
                        value={expense.unit_price}
                        onChange={(e) => handleExpenseChange(index, 'unit_price', parseInt(e.target.value) || 0)}
                        placeholder="請輸入單價"
                      />
                    </div>

                    {/* 實際支出 */}
                    <div className="space-y-2">
                      <Label htmlFor={`actual_amount-${index}`}>實際支出 (元)</Label>
                      <Input
                        id={`actual_amount-${index}`}
                        type="number"
                        min="0"
                        value={expense.actual_amount}
                        onChange={(e) => handleExpenseChange(index, 'actual_amount', parseInt(e.target.value) || 0)}
                        placeholder="請輸入實際支出"
                      />
                    </div>

                    {/* 預算金額（自動計算） */}
                    <div className="space-y-2">
                      <Label>預算金額</Label>
                      <div className="text-lg font-semibold text-blue-600">
                        {formatCurrency(expense.unit_price * expense.quantity)}
                      </div>
                    </div>

                    {/* 差異（自動計算） */}
                    <div className="space-y-2">
                      <Label>差異</Label>
                      <div className={`text-lg font-semibold ${
                        expense.actual_amount > expense.unit_price * expense.quantity 
                          ? 'text-red-600' 
                          : 'text-green-600'
                      }`}>
                        {formatCurrency(expense.actual_amount - (expense.unit_price * expense.quantity))}
                      </div>
                    </div>
                  </div>

                  {/* 描述 */}
                  <div className="space-y-2">
                    <Label htmlFor={`description-${index}`}>描述</Label>
                    <Textarea
                      id={`description-${index}`}
                      value={expense.description}
                      onChange={(e) => handleExpenseChange(index, 'description', e.target.value)}
                      placeholder="請輸入項目描述（選填）"
                      rows={2}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 總計 */}
          <div className="border-t pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-sm text-blue-600">預算總計</div>
                <div className="text-2xl font-bold text-blue-900">
                  {formatCurrency(calculateTotal())}
                </div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="text-sm text-green-600">實際支出總計</div>
                <div className="text-2xl font-bold text-green-900">
                  {formatCurrency(calculateTotalActual())}
                </div>
              </div>
            </div>
            <div className="mt-4 bg-gray-50 p-4 rounded-lg">
              <div className="text-sm text-gray-600">總差異</div>
              <div className={`text-2xl font-bold ${
                calculateTotalActual() > calculateTotal() ? 'text-red-600' : 'text-green-600'
              }`}>
                {formatCurrency(calculateTotalActual() - calculateTotal())}
              </div>
            </div>
          </div>

          {/* 按鈕 */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={loading}
            >
              取消
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {editingReport ? '更新中...' : '創建中...'}
                </>
              ) : (
                <>
                  <Calendar className="h-4 w-4 mr-2" />
                  {editingReport ? '更新月報' : '創建月報'}
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}