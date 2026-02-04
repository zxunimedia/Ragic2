'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Plus, Search, Edit, Trash2, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { zhTW } from 'date-fns/locale';

interface Land {
  id: string;
  land_code: string;
  land_area: number;
  location: string;
  operator_name: string;
  operator_id?: string;
  owner_name?: string;
  owner_id_number?: string;
  same_as_operator: boolean;
  sub_parcel_no?: string;
  block_no?: string;
  first_registration_date?: string;
  expiration_date?: string;
  certification_type?: string;
  products: string[];
  friendly_farming_status?: string;
  last_inspection_date?: string;
  next_inspection_date?: string;
  created_at: string;
  updated_at: string;
}

interface Application {
  id: string;
  cert_type: string;
  application_year: number;
  start_date?: string;
  end_date?: string;
  months_count?: number;
}

interface ChangeLog {
  id: string;
  field_name: string;
  old_value?: string;
  new_value?: string;
  changed_by?: string;
  changed_at: string;
}

interface Product {
  id: string;
  product_name: string;
  product_code?: string;
  category?: string;
}

export default function LandManagement() {
  const [lands, setLands] = useState<Land[]>([]);
  const [applications, setApplications] = useState<{ [key: string]: Application[] }>({});
  const [changeLogs, setChangeLogs] = useState<{ [key: string]: ChangeLog[] }>({});
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [certificationFilter, setCertificationFilter] = useState('');
  const [selectedLand, setSelectedLand] = useState<Land | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;

  // 表單狀態
  const [formData, setFormData] = useState<Partial<Land>>({
    land_code: '',
    land_area: 0,
    location: '',
    operator_name: '',
    operator_id: '',
    owner_name: '',
    owner_id_number: '',
    same_as_operator: false,
    sub_parcel_no: '',
    block_no: '',
    first_registration_date: '',
    expiration_date: '',
    certification_type: '',
    products: [],
    friendly_farming_status: '',
    last_inspection_date: '',
    next_inspection_date: '',
  });

  // 獲取土地列表
  const fetchLands = async () => {
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
        ...(searchTerm && { search: searchTerm }),
        ...(certificationFilter && { certificationType: certificationFilter }),
      });

      const response = await fetch(`/api/lands?${params}`);
      const result = await response.json();
      
      if (result.data) {
        setLands(result.data);
        setTotalPages(result.totalPages);
      }
    } catch (error) {
      console.error('Error fetching lands:', error);
    }
  };

  // 獲取產品列表
  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      const result = await response.json();
      
      if (result.data) {
        setProducts(result.data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  // 獲取土地詳情
  const fetchLandDetail = async (landId: string) => {
    try {
      const response = await fetch(`/api/lands/${landId}`);
      const result = await response.json();
      
      if (result.data) {
        setApplications(prev => ({ ...prev, [landId]: result.data.applications }));
        setChangeLogs(prev => ({ ...prev, [landId]: result.data.changeLogs }));
        setProducts(result.data.products || []);
      }
    } catch (error) {
      console.error('Error fetching land detail:', error);
    }
  };

  useEffect(() => {
    fetchLands();
    fetchProducts();
    setLoading(false);
  }, [currentPage, searchTerm, certificationFilter]);

  // 重置表單
  const resetForm = () => {
    setFormData({
      land_code: '',
      land_area: 0,
      location: '',
      operator_name: '',
      operator_id: '',
      owner_name: '',
      owner_id_number: '',
      same_as_operator: false,
      sub_parcel_no: '',
      block_no: '',
      first_registration_date: '',
      expiration_date: '',
      certification_type: '',
      products: [],
      friendly_farming_status: '',
      last_inspection_date: '',
      next_inspection_date: '',
    });
  };

  // 開啟新增對話框
  const openAddDialog = () => {
    resetForm();
    setIsEditing(false);
    setSelectedLand(null);
    setIsDialogOpen(true);
  };

  // 開啟編輯對話框
  const openEditDialog = (land: Land) => {
    setFormData(land);
    setSelectedLand(land);
    setIsEditing(true);
    setIsDialogOpen(true);
    fetchLandDetail(land.id);
  };

  // 保存土地
  const saveLand = async () => {
    try {
      const url = isEditing ? `/api/lands/${selectedLand?.id}` : '/api/lands';
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setIsDialogOpen(false);
        fetchLands();
        resetForm();
      } else {
        const error = await response.json();
        alert('保存失敗：' + error.error);
      }
    } catch (error) {
      console.error('Error saving land:', error);
      alert('保存失敗，請重試');
    }
  };

  // 刪除土地
  const deleteLand = async (landId: string) => {
    if (!confirm('確定要刪除此土地嗎？')) return;

    try {
      const response = await fetch(`/api/lands/${landId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchLands();
      } else {
        const error = await response.json();
        alert('刪除失敗：' + error.error);
      }
    } catch (error) {
      console.error('Error deleting land:', error);
      alert('刪除失敗，請重試');
    }
  };

  // 展延有效期限
  const extendExpiration = async (landId: string, months: number = 36) => {
    try {
      const land = lands.find(l => l.id === landId);
      if (!land) return;

      let newExpirationDate;
      if (land.expiration_date) {
        const currentDate = new Date(land.expiration_date);
        newExpirationDate = new Date(currentDate.setMonth(currentDate.getMonth() + months));
      } else {
        const currentDate = new Date();
        newExpirationDate = new Date(currentDate.setMonth(currentDate.getMonth() + months));
      }

      const response = await fetch(`/api/lands/${landId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          expiration_date: newExpirationDate.toISOString().split('T')[0],
        }),
      });

      if (response.ok) {
        fetchLands();
        alert('有效期限已展延36個月');
      } else {
        const error = await response.json();
        alert('展延失敗：' + error.error);
      }
    } catch (error) {
      console.error('Error extending expiration:', error);
      alert('展延失敗，請重試');
    }
  };

  // 獲取認證狀態徽章
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      '通過': { variant: 'default' as const, className: 'bg-green-100 text-green-800' },
      '中止': { variant: 'secondary' as const, className: 'bg-yellow-100 text-yellow-800' },
      '暫終': { variant: 'outline' as const, className: 'bg-orange-100 text-orange-800' },
      '結束': { variant: 'destructive' as const, className: 'bg-red-100 text-red-800' },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || { variant: 'outline' as const, className: '' };
    
    return (
      <Badge variant={config.variant} className={config.className}>
        {status}
      </Badge>
    );
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">載入中...</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">土地管理</h1>
        <p className="text-gray-600">管理農地資訊、申請記錄和認證狀態</p>
      </div>

      {/* 搜尋和篩選 */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>搜尋與篩選</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <Label htmlFor="search">搜尋土地</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="輸入土地代碼、經營者或地址..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="certification">認證類型</Label>
              <Select value={certificationFilter} onValueChange={setCertificationFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="全部類型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部類型</SelectItem>
                  <SelectItem value="有機">有機</SelectItem>
                  <SelectItem value="有機轉型">有機轉型</SelectItem>
                  <SelectItem value="友善耕作">友善耕作</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={openAddDialog}>
              <Plus className="h-4 w-4 mr-2" />
              新增土地
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 土地列表 */}
      <Card>
        <CardHeader>
          <CardTitle>土地列表</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>土地代碼</TableHead>
                <TableHead>面積(公頃)</TableHead>
                <TableHead>地點</TableHead>
                <TableHead>經營者</TableHead>
                <TableHead>所有權人</TableHead>
                <TableHead>認證類型</TableHead>
                <TableHead>友善耕作狀態</TableHead>
                <TableHead>有效期限</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lands.map((land) => (
                <TableRow key={land.id}>
                  <TableCell className="font-medium">{land.land_code}</TableCell>
                  <TableCell>{land.land_area}</TableCell>
                  <TableCell>{land.location}</TableCell>
                  <TableCell>{land.operator_name}</TableCell>
                  <TableCell>{land.owner_name || '同經營者'}</TableCell>
                  <TableCell>{land.certification_type || '-'}</TableCell>
                  <TableCell>
                    {land.friendly_farming_status ? getStatusBadge(land.friendly_farming_status) : '-'}
                  </TableCell>
                  <TableCell>
                    {land.expiration_date ? format(new Date(land.expiration_date), 'yyyy/MM/dd') : '-'}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditDialog(land)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteLand(land.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* 分頁 */}
          <div className="flex justify-between items-center mt-4">
            <div className="text-sm text-gray-500">
              第 {currentPage} 頁，共 {totalPages} 頁
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                上一頁
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
              >
                下一頁
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 新增/編輯對話框 */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isEditing ? '編輯土地' : '新增土地'}
            </DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">基本資料</TabsTrigger>
              <TabsTrigger value="owner">所有權人</TabsTrigger>
              <TabsTrigger value="certification">認證資訊</TabsTrigger>
              <TabsTrigger value="applications">申請記錄</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="land_code">土地代碼 *</Label>
                  <Input
                    id="land_code"
                    value={formData.land_code}
                    onChange={(e) => setFormData({ ...formData, land_code: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="land_area">面積(公頃) *</Label>
                  <Input
                    id="land_area"
                    type="number"
                    step="0.01"
                    value={formData.land_area}
                    onChange={(e) => setFormData({ ...formData, land_area: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <Label htmlFor="location">地點 *</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="operator_name">農產品經營者 *</Label>
                  <Input
                    id="operator_name"
                    value={formData.operator_name}
                    onChange={(e) => setFormData({ ...formData, operator_name: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="operator_id">經營者身份證字號</Label>
                  <Input
                    id="operator_id"
                    value={formData.operator_id}
                    onChange={(e) => setFormData({ ...formData, operator_id: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="sub_parcel_no">分管序號</Label>
                  <Input
                    id="sub_parcel_no"
                    value={formData.sub_parcel_no}
                    onChange={(e) => setFormData({ ...formData, sub_parcel_no: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="block_no">坵塊序號</Label>
                  <Input
                    id="block_no"
                    value={formData.block_no}
                    onChange={(e) => setFormData({ ...formData, block_no: e.target.value })}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="owner" className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="same_as_operator"
                  checked={formData.same_as_operator}
                  onCheckedChange={(checked) => {
                    setFormData({ 
                      ...formData, 
                      same_as_operator: checked as boolean,
                      owner_name: checked ? formData.operator_name : formData.owner_name,
                      owner_id_number: checked ? formData.operator_id : formData.owner_id_number
                    });
                  }}
                />
                <Label htmlFor="same_as_operator">同農產品經營者</Label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="owner_name">所有權人姓名</Label>
                  <Input
                    id="owner_name"
                    value={formData.owner_name}
                    onChange={(e) => setFormData({ ...formData, owner_name: e.target.value })}
                    disabled={formData.same_as_operator}
                  />
                </div>
                <div>
                  <Label htmlFor="owner_id_number">所有權人身份證字號</Label>
                  <Input
                    id="owner_id_number"
                    value={formData.owner_id_number}
                    onChange={(e) => setFormData({ ...formData, owner_id_number: e.target.value })}
                    disabled={formData.same_as_operator}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="certification" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="certification_type">認證類型</Label>
                  <Select
                    value={formData.certification_type}
                    onValueChange={(value) => setFormData({ ...formData, certification_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="請選擇認證類型" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="有機">有機</SelectItem>
                      <SelectItem value="有機轉型">有機轉型</SelectItem>
                      <SelectItem value="友善耕作">友善耕作</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="friendly_farming_status">友善耕作狀態</Label>
                  <Select
                    value={formData.friendly_farming_status}
                    onValueChange={(value) => setFormData({ ...formData, friendly_farming_status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="請選擇狀態" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="通過">通過</SelectItem>
                      <SelectItem value="中止">中止</SelectItem>
                      <SelectItem value="暫終">暫終</SelectItem>
                      <SelectItem value="結束">結束</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>首次登錄日期</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.first_registration_date ? format(new Date(formData.first_registration_date), 'PPP', { locale: zhTW }) : '選擇日期'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.first_registration_date ? new Date(formData.first_registration_date) : undefined}
                        onSelect={(date) => setFormData({ 
                          ...formData, 
                          first_registration_date: date ? format(date, 'yyyy-MM-dd') : '' 
                        })}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div>
                  <Label>有效期限</Label>
                  <div className="flex gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="flex-1 justify-start text-left font-normal">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.expiration_date ? format(new Date(formData.expiration_date), 'PPP', { locale: zhTW }) : '選擇日期'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={formData.expiration_date ? new Date(formData.expiration_date) : undefined}
                          onSelect={(date) => setFormData({ 
                            ...formData, 
                            expiration_date: date ? format(date, 'yyyy-MM-dd') : '' 
                          })}
                        />
                      </PopoverContent>
                    </Popover>
                    {selectedLand && (
                      <Button
                        variant="outline"
                        onClick={() => extendExpiration(selectedLand.id)}
                        title="展延36個月"
                      >
                        展延
                      </Button>
                    )}
                  </div>
                </div>
                <div>
                  <Label>本次查核日期</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.last_inspection_date ? format(new Date(formData.last_inspection_date), 'PPP', { locale: zhTW }) : '選擇日期'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.last_inspection_date ? new Date(formData.last_inspection_date) : undefined}
                        onSelect={(date) => setFormData({ 
                          ...formData, 
                          last_inspection_date: date ? format(date, 'yyyy-MM-dd') : '' 
                        })}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div>
                  <Label>下次查核日期</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.next_inspection_date ? format(new Date(formData.next_inspection_date), 'PPP', { locale: zhTW }) : '選擇日期'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.next_inspection_date ? new Date(formData.next_inspection_date) : undefined}
                        onSelect={(date) => setFormData({ 
                          ...formData, 
                          next_inspection_date: date ? format(date, 'yyyy-MM-dd') : '' 
                        })}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div>
                <Label>種植產品（多選）</Label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {products.map((product) => (
                    <div key={product.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`product-${product.id}`}
                        checked={formData.products?.includes(product.product_name)}
                        onCheckedChange={(checked) => {
                          const currentProducts = formData.products || [];
                          if (checked) {
                            setFormData({
                              ...formData,
                              products: [...currentProducts, product.product_name]
                            });
                          } else {
                            setFormData({
                              ...formData,
                              products: currentProducts.filter(p => p !== product.product_name)
                            });
                          }
                        }}
                      />
                      <Label htmlFor={`product-${product.id}`}>{product.product_name}</Label>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="applications" className="space-y-4">
              {isEditing && selectedLand && (
                <ApplicationsTab 
                  landId={selectedLand.id} 
                  applications={applications[selectedLand.id] || []}
                  changeLogs={changeLogs[selectedLand.id] || []}
                />
              )}
            </TabsContent>
          </Tabs>

          <div className="flex justify-end space-x-2 mt-6">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={saveLand}>
              {isEditing ? '更新' : '新增'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// 申請記錄分頁組件
function ApplicationsTab({ 
  landId, 
  applications, 
  changeLogs 
}: { 
  landId: string; 
  applications: Application[]; 
  changeLogs: ChangeLog[]; 
}) {
  const [newApplication, setNewApplication] = useState({
    cert_type: '',
    application_year: new Date().getFullYear(),
    start_date: '',
    end_date: '',
  });

  const addApplication = async () => {
    try {
      const response = await fetch(`/api/lands/${landId}/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newApplication),
      });

      if (response.ok) {
        // 重新載入申請記錄
        window.location.reload();
      } else {
        const error = await response.json();
        alert('新增申請記錄失敗：' + error.error);
      }
    } catch (error) {
      console.error('Error adding application:', error);
      alert('新增申請記錄失敗，請重試');
    }
  };

  // 統計各類型月數
  const getStatistics = () => {
    const stats = applications.reduce((acc, app) => {
      if (!acc[app.cert_type]) {
        acc[app.cert_type] = 0;
      }
      acc[app.cert_type] += app.months_count || 0;
      return acc;
    }, {} as Record<string, number>);

    return stats;
  };

  const statistics = getStatistics();

  return (
    <div className="space-y-6">
      {/* 申請補助統計 */}
      <Card>
        <CardHeader>
          <CardTitle>申請補助統計</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            {Object.entries(statistics).map(([type, months]) => (
              <div key={type} className="text-center p-4 border rounded">
                <div className="text-2xl font-bold text-blue-600">{months}</div>
                <div className="text-sm text-gray-600">{type}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 申請記錄表格 */}
      <Card>
        <CardHeader>
          <CardTitle>申請記錄</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>驗證類型</TableHead>
                <TableHead>年度</TableHead>
                <TableHead>起始日</TableHead>
                <TableHead>結束日</TableHead>
                <TableHead>月數</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {applications.map((app) => (
                <TableRow key={app.id}>
                  <TableCell>{app.cert_type}</TableCell>
                  <TableCell>{app.application_year}</TableCell>
                  <TableCell>{app.start_date ? format(new Date(app.start_date), 'yyyy/MM/dd') : '-'}</TableCell>
                  <TableCell>{app.end_date ? format(new Date(app.end_date), 'yyyy/MM/dd') : '-'}</TableCell>
                  <TableCell>{app.months_count || 0}</TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 修改記錄 */}
      <Card>
        <CardHeader>
          <CardTitle>修改記錄</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>欄位</TableHead>
                <TableHead>原值</TableHead>
                <TableHead>新值</TableHead>
                <TableHead>修改者</TableHead>
                <TableHead>修改時間</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {changeLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>{log.field_name}</TableCell>
                  <TableCell className="text-red-600">{log.old_value || '-'}</TableCell>
                  <TableCell className="text-green-600">{log.new_value || '-'}</TableCell>
                  <TableCell>{log.changed_by || '-'}</TableCell>
                  <TableCell>{format(new Date(log.changed_at), 'yyyy/MM/dd HH:mm')}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 新增申請記錄 */}
      <Card>
        <CardHeader>
          <CardTitle>新增申請記錄</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            <div>
              <Label>驗證類型</Label>
              <Select
                value={newApplication.cert_type}
                onValueChange={(value) => setNewApplication({ ...newApplication, cert_type: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="請選擇" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="有機">有機</SelectItem>
                  <SelectItem value="有機轉型">有機轉型</SelectItem>
                  <SelectItem value="友善耕作">友善耕作</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>申請年度</Label>
              <Input
                type="number"
                value={newApplication.application_year}
                onChange={(e) => setNewApplication({ 
                  ...newApplication, 
                  application_year: parseInt(e.target.value) || new Date().getFullYear() 
                })}
              />
            </div>
            <div>
              <Label>起始日</Label>
              <Input
                type="date"
                value={newApplication.start_date}
                onChange={(e) => setNewApplication({ ...newApplication, start_date: e.target.value })}
              />
            </div>
            <div>
              <Label>結束日</Label>
              <Input
                type="date"
                value={newApplication.end_date}
                onChange={(e) => setNewApplication({ ...newApplication, end_date: e.target.value })}
              />
            </div>
          </div>
          <Button 
            onClick={addApplication} 
            className="mt-4"
            disabled={!newApplication.cert_type}
          >
            新增申請記錄
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}