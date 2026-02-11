'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Customer } from '@/types/customers';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function CustomerDetailPage() {
  const router = useRouter();
  const params = useParams();
  const customerId = params.id as string;

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomer();
  }, [customerId]);

  const fetchCustomer = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('customers')
        .select('*, category:customer_categories(*)')
        .eq('id', customerId)
        .single();

      if (error) throw error;

      if (!data) {
        toast.error('找不到客戶資料');
        router.push('/customers');
        return;
      }

      setCustomer(data);
    } catch (error) {
      console.error('載入客戶資料失敗:', error);
      toast.error('載入客戶資料失敗');
      router.push('/customers');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('確定要刪除此客戶嗎？')) return;

    try {
      const { error } = await supabase
        .from('customers')
        .delete()
        .eq('id', customerId);

      if (error) throw error;

      toast.success('客戶已刪除');
      router.push('/customers');
    } catch (error) {
      console.error('刪除客戶失敗:', error);
      toast.error('刪除客戶失敗');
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

  const getInvoiceTypeLabel = (type: string | null) => {
    if (!type) return '無';
    const labels: Record<string, string> = {
      B2B: '二聯式',
      B2C: '三聯式',
      None: '免開發票',
    };
    return labels[type] || type;
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Card>
          <CardContent className="py-8">
            <div className="text-center">載入中...</div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!customer) {
    return null;
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.back()}
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <CardTitle className="text-2xl">{customer.company_name}</CardTitle>
                <CardDescription>客戶編號：{customer.customer_code}</CardDescription>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push(`/customers/${customerId}/edit`)}
              >
                <Edit className="w-4 h-4 mr-2" />
                編輯
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                刪除
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 基本資料 */}
          <div>
            <h3 className="text-lg font-semibold mb-4">基本資料</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">狀態</p>
                <div className="mt-1">{getStatusBadge(customer.status)}</div>
              </div>
              <div>
                <p className="text-sm text-gray-500">客戶類別</p>
                <p className="mt-1">{customer.category?.category_name || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">聯絡人</p>
                <p className="mt-1">{customer.contact_name || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">電話</p>
                <p className="mt-1">{customer.phone || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">手機</p>
                <p className="mt-1">{customer.mobile || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">傳真</p>
                <p className="mt-1">{customer.fax || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="mt-1">{customer.email || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">網址</p>
                <p className="mt-1">
                  {customer.website_url ? (
                    <a href={customer.website_url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                      {customer.website_url}
                    </a>
                  ) : '-'}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* 地址資訊 */}
          <div>
            <h3 className="text-lg font-semibold mb-4">地址資訊</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">公司地址</p>
                <p className="mt-1">
                  {customer.company_zip_code && `${customer.company_zip_code} `}
                  {customer.company_city && `${customer.company_city}`}
                  {customer.company_district && `${customer.company_district}`}
                  {customer.company_address || '-'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">送貨地址</p>
                <p className="mt-1">
                  {customer.delivery_zip_code && `${customer.delivery_zip_code} `}
                  {customer.delivery_city && `${customer.delivery_city}`}
                  {customer.delivery_district && `${customer.delivery_district}`}
                  {customer.delivery_address || '-'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">發票地址</p>
                <p className="mt-1">
                  {customer.invoice_zip_code && `${customer.invoice_zip_code} `}
                  {customer.invoice_city && `${customer.invoice_city}`}
                  {customer.invoice_district && `${customer.invoice_district}`}
                  {customer.invoice_address || '-'}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* 商業資訊 */}
          <div>
            <h3 className="text-lg font-semibold mb-4">商業資訊</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">統一編號</p>
                <p className="mt-1">{customer.tax_id || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">發票類型</p>
                <p className="mt-1">{getInvoiceTypeLabel(customer.invoice_type)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">發票抬頭</p>
                <p className="mt-1">{customer.invoice_title || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">結帳日</p>
                <p className="mt-1">{customer.payment_due_day || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">出貨方式</p>
                <p className="mt-1">{customer.shipping_method || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">價格等級</p>
                <p className="mt-1">{customer.price_level || '-'}</p>
              </div>
            </div>
          </div>

          {customer.notes && (
            <>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold mb-4">備註</h3>
                <p className="whitespace-pre-wrap">{customer.notes}</p>
              </div>
            </>
          )}

          <Separator />

          {/* 系統資訊 */}
          <div>
            <h3 className="text-lg font-semibold mb-4">系統資訊</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">建立時間</p>
                <p className="mt-1">{new Date(customer.created_at).toLocaleString('zh-TW')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">最後更新</p>
                <p className="mt-1">{new Date(customer.updated_at).toLocaleString('zh-TW')}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
