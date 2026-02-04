'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Loader2 } from 'lucide-react';
import { supabaseService } from '@/lib/supabase-enhanced';
import { Database } from '@/types/database';

interface AddBudgetItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  onItemAdded: () => void;
}

type BudgetCategory = Database['public']['Tables']['budget_items']['Insert']['category'];

export function AddBudgetItemDialog({ open, onOpenChange, projectId, onItemAdded }: AddBudgetItemDialogProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    category: '' as BudgetCategory | '',
    item_name: '',
    quantity: 1,
    unit: '個',
    unit_price: 0,
    description: ''
  });

  const categories: BudgetCategory[] = ['人事費', '業務費', '雜支'];
  const commonUnits = ['個', '人月', '月', '套', '批', '件', '台', '套', '次'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.category || !formData.item_name) {
      alert('請填寫必填項目');
      return;
    }

    setLoading(true);
    try {
      const result = await supabaseService.createBudgetItem({
        project_id: projectId,
        category: formData.category,
        item_name: formData.item_name,
        quantity: formData.quantity,
        unit: formData.unit,
        unit_price: formData.unit_price,
        description: formData.description || null
      });

      if (result.success) {
        // 重置表單
        setFormData({
          category: '' as BudgetCategory | '',
          item_name: '',
          quantity: 1,
          unit: '個',
          unit_price: 0,
          description: ''
        });
        onOpenChange(false);
        onItemAdded();
      } else {
        alert('新增失敗：' + result.error);
      }
    } catch (error) {
      console.error('新增預算項目失敗:', error);
      alert('新增失敗，請稍後再試');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const calculateTotal = () => {
    return formData.quantity * formData.unit_price;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'TWD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Plus className="h-5 w-5" />
            <span>新增預算項目</span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 分類 */}
          <div className="space-y-2">
            <Label htmlFor="category">分類 *</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => handleInputChange('category', value as BudgetCategory)}
            >
              <SelectTrigger>
                <SelectValue placeholder="請選擇分類" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 工作事項名稱 */}
          <div className="space-y-2">
            <Label htmlFor="item_name">工作事項名稱 *</Label>
            <Input
              id="item_name"
              value={formData.item_name}
              onChange={(e) => handleInputChange('item_name', e.target.value)}
              placeholder="請輸入工作事項名稱"
              required
            />
          </div>

          {/* 數量和單位 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">數量</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                value={formData.quantity}
                onChange={(e) => handleInputChange('quantity', parseInt(e.target.value) || 1)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unit">單位</Label>
              <Select
                value={formData.unit}
                onValueChange={(value) => handleInputChange('unit', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {commonUnits.map((unit) => (
                    <SelectItem key={unit} value={unit}>
                      {unit}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* 單價 */}
          <div className="space-y-2">
            <Label htmlFor="unit_price">單價 (元)</Label>
            <Input
              id="unit_price"
              type="number"
              min="0"
              value={formData.unit_price}
              onChange={(e) => handleInputChange('unit_price', parseInt(e.target.value) || 0)}
              placeholder="請輸入單價"
            />
          </div>

          {/* 總計顯示 */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-blue-800">預估總計</span>
              <span className="text-lg font-bold text-blue-900">
                {formatCurrency(calculateTotal())}
              </span>
            </div>
            <div className="text-sm text-blue-600 mt-1">
              {formData.quantity.toLocaleString()} {formData.unit} × {formatCurrency(formData.unit_price)} = {formatCurrency(calculateTotal())}
            </div>
          </div>

          {/* 描述 */}
          <div className="space-y-2">
            <Label htmlFor="description">描述</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="請輸入工作事項描述（選填）"
              rows={3}
            />
          </div>

          {/* 按鈕 */}
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              取消
            </Button>
            <Button
              type="submit"
              disabled={loading || !formData.category || !formData.item_name}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  新增中...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  新增預算項目
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}