'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Customer, CustomerCategory, CustomerListFilters } from '@/types/customers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, Plus, Edit, Trash2, Eye } from 'lucide-react';
import { toast } from 'sonner';

export default function CustomersPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [categories, setCategories] = useState<CustomerCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<CustomerListFilters>({});
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 20;

  useEffect(() => {
    fetchCategories();
    fetchCustomers();
  }, [filters, page]);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('customer_categories')
        .select('*')
        .order('category_name');

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('載入客戶類別失敗:', error);
      toast.error('載入客戶類別失敗');
    }
  };

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('customers')
        .select('*, category:customer_categories(*)', { count: 'exact' });

      // 套用篩選條件
      if (filters.search) {
        query = query.or(`company_name.ilike.%${filters.search}%,customer_code.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`);
      }
      if (filters.category_id) {
        query = query.eq('category_id', filters.category_id);
      }
      if (filters.status) {
        query = query.eq('status', filters.status);
      }
      if (filters.invoice_type) {
        query = query.eq('invoice_type', filters.invoice_type);
      }

      // 分頁
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to).order('created_at', { ascending: false });

      const { data, error, count } = await query;

      if (error) throw error;
      setCustomers(data || []);
      setTotalCount(count || 0);
    } catch (error) {
      console.error('載入客戶資料失敗:', error);
      toast.error('載入客戶資料失敗');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此客戶嗎？')) return;

    try {
      const { error } = await supabase
        .from('customers')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('客戶已刪除');
      fetchCustomers();
    } catch (error) {
      console.error('刪除客戶失敗:', error);
      toast.error('刪除客戶失敗');
    }
  };

  const handleSuspend = async (customer: Customer) => {
    const newStatus = customer.status === 'suspended' ? 'active' : 'suspended';
    
    try {
      const { error } = await supabase
        .from('customers')
        .update({ status: newStatus })
        .eq('id', customer.id);

      if (error) throw error;
      toast.success(newStatus === 'suspended' ? '客戶已暫停往來' : '客戶已恢復往來');
      fetchCustomers();
    } catch (error) {
      console.error('更新客戶狀態失敗:', error);
      toast.error('更新客戶狀態失敗');
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      active: 'default',
      suspended: 'destructive',
      inactive: 'secondary',
    };
    const labels: Record<string, string> = {
      active: '正常',
      suspended: '暫停',
      inactive: '停用',
    };
    return <Badge variant={variants[status]}>{labels[status]}</Badge>;
  };

  const getInvoiceTypeBadge = (type: string | null) => {
    if (!type) return <Badge variant="secondary">無</Badge>;
    const labels: Record<string, string> = {
      B2B: '二聯式',
      B2C: '三聯式',
      None: '免開發票',
    };
    return <Badge variant="outline">{labels[type]}</Badge>;
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="container mx-auto py-8 px-4">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-2xl">客戶管理</CardTitle>
              <CardDescription>管理客戶資料、類別與聯絡人</CardDescription>
            </div>
            <Button onClick={() => router.push('/customers/new')}>
              <Plus className="w-4 h-4 mr-2" />
              新增客戶
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* 篩選區 */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="搜尋客戶名稱、編號、電話..."
                value={filters.search || ''}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="pl-10"
              />
            </div>
            <Select
              value={filters.category_id || 'all'}
              onValueChange={(value) => setFilters({ ...filters, category_id: value === 'all' ? undefined : value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="客戶類別" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部類別</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.category_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={filters.status || 'all'}
              onValueChange={(value) => setFilters({ ...filters, status: value === 'all' ? undefined : value as any })}
            >
              <SelectTrigger>
                <SelectValue placeholder="狀態" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部狀態</SelectItem>
                <SelectItem value="active">正常</SelectItem>
                <SelectItem value="suspended">暫停</SelectItem>
                <SelectItem value="inactive">停用</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={filters.invoice_type || 'all'}
              onValueChange={(value) => setFilters({ ...filters, invoice_type: value === 'all' ? undefined : value as any })}
            >
              <SelectTrigger>
                <SelectValue placeholder="發票類型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部類型</SelectItem>
                <SelectItem value="B2B">二聯式</SelectItem>
                <SelectItem value="B2C">三聯式</SelectItem>
                <SelectItem value="None">免開發票</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 客戶列表 */}
          {loading ? (
            <div className="text-center py-8">載入中...</div>
          ) : customers.length === 0 ? (
            <div className="text-center py-8 text-gray-500">尚無客戶資料</div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>客戶編號</TableHead>
                    <TableHead>公司名稱</TableHead>
                    <TableHead>聯絡人</TableHead>
                    <TableHead>電話</TableHead>
                    <TableHead>客戶類別</TableHead>
                    <TableHead>發票類型</TableHead>
                    <TableHead>狀態</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell className="font-medium">{customer.customer_code}</TableCell>
                      <TableCell>{customer.company_name}</TableCell>
                      <TableCell>{customer.contact_name || '-'}</TableCell>
                      <TableCell>{customer.phone || '-'}</TableCell>
                      <TableCell>
                        {customer.category ? customer.category.category_name : '-'}
                      </TableCell>
                      <TableCell>{getInvoiceTypeBadge(customer.invoice_type)}</TableCell>
                      <TableCell>{getStatusBadge(customer.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.push(`/customers/${customer.id}`)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.push(`/customers/${customer.id}/edit`)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSuspend(customer)}
                          >
                            {customer.status === 'suspended' ? '恢復' : '暫停'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(customer.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* 分頁 */}
              <div className="flex justify-between items-center mt-6">
                <div className="text-sm text-gray-500">
                  共 {totalCount} 筆，第 {page} / {totalPages} 頁
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                  >
                    上一頁
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page + 1)}
                    disabled={page >= totalPages}
                  >
                    下一頁
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
