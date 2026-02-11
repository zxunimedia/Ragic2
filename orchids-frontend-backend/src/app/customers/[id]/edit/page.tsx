'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Customer, CustomerCategory, CustomerFormData } from '@/types/customers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AddressSelector from '@/components/AddressSelector';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function EditCustomerPage() {
  const router = useRouter();
  const params = useParams();
  const customerId = params.id as string;

  const [categories, setCategories] = useState<CustomerCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [formData, setFormData] = useState<CustomerFormData | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchCategories();
    fetchCustomer();
  }, [customerId]);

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

  const fetchCustomer = async () => {
    try {
      setFetching(true);
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .eq('id', customerId)
        .single();

      if (error) throw error;
      
      if (!data) {
        toast.error('找不到客戶資料');
        router.push('/customers');
        return;
      }

      setFormData(data);
    } catch (error) {
      console.error('載入客戶資料失敗:', error);
      toast.error('載入客戶資料失敗');
      router.push('/customers');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (field: string, value: any) => {
    if (!formData) return;
    setFormData((prev) => ({ ...prev!, [field]: value }));
    // 清除該欄位的錯誤訊息
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validate = (): boolean => {
    if (!formData) return false;
    const newErrors: Record<string, string> = {};

    if (!formData.customer_code.trim()) {
      newErrors.customer_code = '客戶編號為必填';
    }
    if (!formData.company_name.trim()) {
      newErrors.company_name = '公司名稱為必填';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      toast.error('請填寫必填欄位');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('customers')
        .update(formData!)
        .eq('id', customerId);

      if (error) throw error;

      toast.success('客戶資料已更新');
      router.push('/customers');
    } catch (error: any) {
      console.error('更新客戶失敗:', error);
      if (error.code === '23505') {
        toast.error('客戶編號已存在');
      } else {
        toast.error('更新客戶失敗');
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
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

  if (!formData) {
    return null;
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.back()}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <CardTitle className="text-2xl">編輯客戶</CardTitle>
              <CardDescription>修改客戶資料</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="basic">基本資料</TabsTrigger>
                <TabsTrigger value="address">地址資訊</TabsTrigger>
                <TabsTrigger value="business">商業資訊</TabsTrigger>
                <TabsTrigger value="other">其他資訊</TabsTrigger>
              </TabsList>

              {/* 基本資料 */}
              <TabsContent value="basic" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="customer_code">客戶編號 *</Label>
                    <Input
                      id="customer_code"
                      value={formData.customer_code}
                      onChange={(e) => handleChange('customer_code', e.target.value)}
                      placeholder="C00001"
                    />
                    {errors.customer_code && (
                      <p className="text-sm text-red-500 mt-1">{errors.customer_code}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="company_name">公司名稱 *</Label>
                    <Input
                      id="company_name"
                      value={formData.company_name}
                      onChange={(e) => handleChange('company_name', e.target.value)}
                      placeholder="請輸入公司名稱"
                    />
                    {errors.company_name && (
                      <p className="text-sm text-red-500 mt-1">{errors.company_name}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="contact_name">聯絡人</Label>
                    <Input
                      id="contact_name"
                      value={formData.contact_name || ''}
                      onChange={(e) => handleChange('contact_name', e.target.value)}
                      placeholder="請輸入聯絡人姓名"
                    />
                  </div>

                  <div>
                    <Label htmlFor="phone">電話</Label>
                    <Input
                      id="phone"
                      value={formData.phone || ''}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder="02-12345678"
                    />
                  </div>

                  <div>
                    <Label htmlFor="mobile">手機</Label>
                    <Input
                      id="mobile"
                      value={formData.mobile || ''}
                      onChange={(e) => handleChange('mobile', e.target.value)}
                      placeholder="0912-345678"
                    />
                  </div>

                  <div>
                    <Label htmlFor="fax">傳真</Label>
                    <Input
                      id="fax"
                      value={formData.fax || ''}
                      onChange={(e) => handleChange('fax', e.target.value)}
                      placeholder="02-12345678"
                    />
                  </div>

                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email || ''}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder="example@company.com"
                    />
                  </div>

                  <div>
                    <Label htmlFor="status">狀態</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) => handleChange('status', value)}
                    >
                      <SelectTrigger id="status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">正常</SelectItem>
                        <SelectItem value="suspended">暫停</SelectItem>
                        <SelectItem value="inactive">停用</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </TabsContent>

              {/* 地址資訊 */}
              <TabsContent value="address" className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">公司地址</h3>
                  <AddressSelector
                    prefix="company"
                    values={{
                      city: formData.company_city || undefined,
                      district: formData.company_district || undefined,
                      zip_code: formData.company_zip_code || undefined,
                      address: formData.company_address || undefined,
                    }}
                    onChange={handleChange}
                    errors={errors}
                  />
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">送貨地址</h3>
                  <AddressSelector
                    prefix="delivery"
                    values={{
                      city: formData.delivery_city || undefined,
                      district: formData.delivery_district || undefined,
                      zip_code: formData.delivery_zip_code || undefined,
                      address: formData.delivery_address || undefined,
                    }}
                    onChange={handleChange}
                    errors={errors}
                  />
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">發票地址</h3>
                  <AddressSelector
                    prefix="invoice"
                    values={{
                      city: formData.invoice_city || undefined,
                      district: formData.invoice_district || undefined,
                      zip_code: formData.invoice_zip_code || undefined,
                      address: formData.invoice_address || undefined,
                    }}
                    onChange={handleChange}
                    errors={errors}
                  />
                </div>
              </TabsContent>

              {/* 商業資訊 */}
              <TabsContent value="business" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="tax_id">統一編號</Label>
                    <Input
                      id="tax_id"
                      value={formData.tax_id || ''}
                      onChange={(e) => handleChange('tax_id', e.target.value)}
                      placeholder="12345678"
                      maxLength={8}
                    />
                  </div>

                  <div>
                    <Label htmlFor="invoice_type">發票類型</Label>
                    <Select
                      value={formData.invoice_type || ''}
                      onValueChange={(value) => handleChange('invoice_type', value)}
                    >
                      <SelectTrigger id="invoice_type">
                        <SelectValue placeholder="選擇發票類型" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="B2B">二聯式</SelectItem>
                        <SelectItem value="B2C">三聯式</SelectItem>
                        <SelectItem value="None">免開發票</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="invoice_title">發票抬頭</Label>
                    <Input
                      id="invoice_title"
                      value={formData.invoice_title || ''}
                      onChange={(e) => handleChange('invoice_title', e.target.value)}
                      placeholder="請輸入發票抬頭"
                    />
                  </div>

                  <div>
                    <Label htmlFor="payment_due_day">結帳日</Label>
                    <Input
                      id="payment_due_day"
                      value={formData.payment_due_day || ''}
                      onChange={(e) => handleChange('payment_due_day', e.target.value)}
                      placeholder="每月 10 日"
                    />
                  </div>

                  <div>
                    <Label htmlFor="shipping_method">出貨方式</Label>
                    <Input
                      id="shipping_method"
                      value={formData.shipping_method || ''}
                      onChange={(e) => handleChange('shipping_method', e.target.value)}
                      placeholder="宅配、貨運等"
                    />
                  </div>

                  <div>
                    <Label htmlFor="category_id">客戶類別</Label>
                    <Select
                      value={formData.category_id || ''}
                      onValueChange={(value) => handleChange('category_id', value)}
                    >
                      <SelectTrigger id="category_id">
                        <SelectValue placeholder="選擇客戶類別" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.category_name}
                            {cat.discount_percentage && ` (折扣 ${cat.discount_percentage}%)`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="price_level">價格等級</Label>
                    <Input
                      id="price_level"
                      value={formData.price_level || ''}
                      onChange={(e) => handleChange('price_level', e.target.value)}
                      placeholder="A, B, C 等"
                    />
                  </div>
                </div>
              </TabsContent>

              {/* 其他資訊 */}
              <TabsContent value="other" className="space-y-4">
                <div>
                  <Label htmlFor="website_url">網址</Label>
                  <Input
                    id="website_url"
                    type="url"
                    value={formData.website_url || ''}
                    onChange={(e) => handleChange('website_url', e.target.value)}
                    placeholder="https://www.example.com"
                  />
                </div>

                <div>
                  <Label htmlFor="notes">備註</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes || ''}
                    onChange={(e) => handleChange('notes', e.target.value)}
                    placeholder="其他備註資訊"
                    rows={5}
                  />
                </div>
              </TabsContent>
            </Tabs>

            {/* 操作按鈕 */}
            <div className="flex justify-end gap-4 mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={loading}
              >
                取消
              </Button>
              <Button type="submit" disabled={loading}>
                <Save className="w-4 h-4 mr-2" />
                {loading ? '儲存中...' : '儲存'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
