'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { CustomerCategory } from '@/types/customers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ArrowLeft, Plus, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function CustomerCategoriesPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<CustomerCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CustomerCategory | null>(null);
  const [formData, setFormData] = useState({
    category_name: '',
    discount_percentage: '',
    description: '',
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('customer_categories')
        .select('*')
        .order('category_name');

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('載入客戶類別失敗:', error);
      toast.error('載入客戶類別失敗');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (category?: CustomerCategory) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        category_name: category.category_name,
        discount_percentage: category.discount_percentage?.toString() || '',
        description: category.description || '',
      });
    } else {
      setEditingCategory(null);
      setFormData({
        category_name: '',
        discount_percentage: '',
        description: '',
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingCategory(null);
    setFormData({
      category_name: '',
      discount_percentage: '',
      description: '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.category_name.trim()) {
      toast.error('請輸入類別名稱');
      return;
    }

    try {
      const data = {
        category_name: formData.category_name.trim(),
        discount_percentage: formData.discount_percentage ? parseFloat(formData.discount_percentage) : null,
        description: formData.description.trim() || null,
      };

      if (editingCategory) {
        // 更新
        const { error } = await supabase
          .from('customer_categories')
          .update(data)
          .eq('id', editingCategory.id);

        if (error) throw error;
        toast.success('客戶類別已更新');
      } else {
        // 新增
        const { error } = await supabase
          .from('customer_categories')
          .insert([data]);

        if (error) throw error;
        toast.success('客戶類別已新增');
      }

      handleCloseDialog();
      fetchCategories();
    } catch (error) {
      console.error('儲存客戶類別失敗:', error);
      toast.error('儲存客戶類別失敗');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此客戶類別嗎？')) return;

    try {
      const { error } = await supabase
        .from('customer_categories')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('客戶類別已刪除');
      fetchCategories();
    } catch (error: any) {
      console.error('刪除客戶類別失敗:', error);
      if (error.code === '23503') {
        toast.error('無法刪除：此類別仍有客戶使用中');
      } else {
        toast.error('刪除客戶類別失敗');
      }
    }
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push('/customers')}
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <CardTitle className="text-2xl">客戶類別管理</CardTitle>
                <CardDescription>管理客戶類別與折扣設定</CardDescription>
              </div>
            </div>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="w-4 h-4 mr-2" />
              新增類別
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">載入中...</div>
          ) : categories.length === 0 ? (
            <div className="text-center py-8 text-gray-500">尚無客戶類別</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>類別名稱</TableHead>
                  <TableHead>折扣百分比</TableHead>
                  <TableHead>說明</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell className="font-medium">{category.category_name}</TableCell>
                    <TableCell>
                      {category.discount_percentage ? `${category.discount_percentage}%` : '-'}
                    </TableCell>
                    <TableCell>{category.description || '-'}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(category)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(category.id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* 新增/編輯對話框 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{editingCategory ? '編輯客戶類別' : '新增客戶類別'}</DialogTitle>
              <DialogDescription>
                設定客戶類別名稱、折扣百分比與說明
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="category_name">類別名稱 *</Label>
                <Input
                  id="category_name"
                  value={formData.category_name}
                  onChange={(e) => setFormData({ ...formData, category_name: e.target.value })}
                  placeholder="例如：VIP客戶、一般客戶"
                  required
                />
              </div>
              <div>
                <Label htmlFor="discount_percentage">折扣百分比 (%)</Label>
                <Input
                  id="discount_percentage"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={formData.discount_percentage}
                  onChange={(e) => setFormData({ ...formData, discount_percentage: e.target.value })}
                  placeholder="例如：5, 10, 15"
                />
              </div>
              <div>
                <Label htmlFor="description">說明</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="類別說明"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                取消
              </Button>
              <Button type="submit">
                {editingCategory ? '更新' : '新增'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
