'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Save, 
  Calculator, 
  Package, 
  Weight, 
  Tags, 
  User,
  Calendar,
  Building,
  AlertCircle,
  CheckCircle,
  Eye
} from 'lucide-react';
import type { 
  PackagingRecordDetail, 
  PackagingRecordUpdate, 
  Customer, 
  Employee 
} from '@/types/packaging';

export default function EditPackagingPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const recordId = params.id;
  const [record, setRecord] = useState<PackagingRecordDetail | null>(null);
  const [formData, setFormData] = useState<PackagingRecordUpdate>({});
  
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingRecord, setLoadingRecord] = useState(true);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    Promise.all([
      loadRecord(),
      loadOptions()
    ]);
  }, [recordId]);

  const loadRecord = async () => {
    setLoadingRecord(true);
    try {
      const response = await fetch(`/api/packaging/${recordId}`);
      const result = await response.json();
      
      if (result.success) {
        const recordData = result.data;
        setRecord(recordData);
        
        // 转换数据格式用于表单
        const formRecord: PackagingRecordUpdate = {
          batch_number: recordData.record.batch_number,
          product_name: recordData.record.product_name,
          producer_id: recordData.record.producer_id,
          material_kg: recordData.record.material_kg,
          waste_kg: recordData.record.waste_kg,
          finished_packs: recordData.record.finished_packs,
          finished_kg: recordData.record.finished_kg,
          balance_kg: recordData.record.balance_kg,
          bag_number: recordData.record.bag_number,
          bags_issued: recordData.record.bags_issued,
          bags_used: recordData.record.bags_used,
          bags_damaged: recordData.record.bags_damaged,
          labels_used: recordData.record.labels_used,
          handling: recordData.record.handling,
          handling_note: recordData.record.handling_note,
          inspector_id: recordData.record.inspector_id,
          recorder_id: recordData.record.recorder_id,
          record_date: recordData.record.record_date,
          status: recordData.record.status,
        };
        
        setFormData(formRecord);
      } else {
        console.error('Failed to load packaging record:', result.error);
        router.push('/packaging');
      }
    } catch (error) {
      console.error('Error loading packaging record:', error);
      router.push('/packaging');
    } finally {
      setLoadingRecord(false);
    }
  };

  const loadOptions = async () => {
    setLoadingOptions(true);
    try {
      // 加载客户列表
      const customersResponse = await fetch('/api/contacts?type=customer');
      const customersData = await customersResponse.json();
      if (customersData.success) {
        setCustomers(customersData.data);
      }

      // 加载员工列表
      const employeesResponse = await fetch('/api/contacts?type=employee');
      const employeesData = await employeesResponse.json();
      if (employeesData.success) {
        setEmployees(employeesData.data);
      }
    } catch (error) {
      console.error('Error loading options:', error);
    } finally {
      setLoadingOptions(false);
    }
  };

  const handleInputChange = (field: keyof PackagingRecordUpdate, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // 清除错误
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }

    // 自动计算结余重量
    if (['material_kg', 'finished_kg', 'waste_kg'].includes(field)) {
      calculateFields();
    }
  };

  const calculateFields = () => {
    const { material_kg, finished_kg, waste_kg } = formData;
    
    if (material_kg && finished_kg !== undefined && waste_kg !== undefined) {
      const balance_kg = material_kg - finished_kg - waste_kg;
      setFormData(prev => ({ ...prev, balance_kg }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.batch_number?.trim()) {
      newErrors.batch_number = '批号不能为空';
    }

    if (!formData.product_name?.trim()) {
      newErrors.product_name = '品项名称不能为空';
    }

    if (!formData.record_date) {
      newErrors.record_date = '记录日期不能为空';
    }

    // 重量数据验证
    if (formData.material_kg !== undefined && formData.material_kg < 0) {
      newErrors.material_kg = '取料重量不能为负数';
    }

    if (formData.finished_kg !== undefined && formData.finished_kg < 0) {
      newErrors.finished_kg = '成品重量不能为负数';
    }

    if (formData.waste_kg !== undefined && formData.waste_kg < 0) {
      newErrors.waste_kg = '废叶重量不能为负数';
    }

    // 包装袋数据验证
    if (formData.bags_issued !== undefined && formData.bags_issued < 0) {
      newErrors.bags_issued = '领用数量不能为负数';
    }

    if (formData.bags_used !== undefined && formData.bags_used < 0) {
      newErrors.bags_used = '使用数量不能为负数';
    }

    if (formData.bags_damaged !== undefined && formData.bags_damaged < 0) {
      newErrors.bags_damaged = '耗损数量不能为负数';
    }

    // 标签数量验证
    if (formData.labels_used !== undefined && formData.labels_used < 0) {
      newErrors.labels_used = '标签数量不能为负数';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/packaging/${recordId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        router.push(`/packaging/${recordId}`);
      } else {
        console.error('Failed to update packaging record:', result.error);
        alert(`更新失败: ${result.error}`);
      }
    } catch (error) {
      console.error('Error updating packaging record:', error);
      alert('更新失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const getBalanceColor = () => {
    if (!formData.balance_kg) return 'text-gray-900';
    return formData.balance_kg >= 0 ? 'text-green-600' : 'text-red-600';
  };

  if (loadingRecord) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">加载中...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="text-center py-12">
            <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">记录不存在</h2>
            <p className="text-gray-600 mb-4">您要编辑的包装记录不存在或已被删除</p>
            <Link
              href="/packaging"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <ArrowLeft size={20} />
              返回列表
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* 页面标题 */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href={`/packaging/${recordId}`}
            className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            <ArrowLeft size={20} />
            返回详情
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">编辑包装记录</h1>
            <p className="text-gray-600">
              批号: {record.record.batch_number}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* 基本信息 */}
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Package className="text-blue-500" size={20} />
                基本信息
              </h2>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  批号 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.batch_number || ''}
                  onChange={(e) => handleInputChange('batch_number', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.batch_number ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="输入批次编号"
                />
                {errors.batch_number && (
                  <p className="text-red-600 text-sm mt-1">{errors.batch_number}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  品项名称 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.product_name || ''}
                  onChange={(e) => handleInputChange('product_name', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.product_name ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="输入品项名称"
                />
                {errors.product_name && (
                  <p className="text-red-600 text-sm mt-1">{errors.product_name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  记录日期 <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.record_date || ''}
                  onChange={(e) => handleInputChange('record_date', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.record_date ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.record_date && (
                  <p className="text-red-600 text-sm mt-1">{errors.record_date}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">生产者</label>
                <select
                  value={formData.producer_id || ''}
                  onChange={(e) => handleInputChange('producer_id', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">选择生产者</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.contact_name} {customer.company_name && `(${customer.company_name})`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">包装袋编号</label>
                <input
                  type="text"
                  value={formData.bag_number || ''}
                  onChange={(e) => handleInputChange('bag_number', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="输入包装袋编号"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">处理方式</label>
                <select
                  value={formData.handling || '無'}
                  onChange={(e) => handleInputChange('handling', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="無">无</option>
                  <option value="再入庫">再入库</option>
                  <option value="其他">其他</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">处理说明</label>
                <textarea
                  value={formData.handling_note || ''}
                  onChange={(e) => handleInputChange('handling_note', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="输入处理方式说明"
                />
              </div>
            </div>
          </div>

          {/* 重量信息 */}
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Weight className="text-green-500" size={20} />
                重量信息
              </h2>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">取料重量 (kg)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.material_kg || ''}
                  onChange={(e) => handleInputChange('material_kg', parseFloat(e.target.value) || undefined)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.material_kg ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                />
                {errors.material_kg && (
                  <p className="text-red-600 text-sm mt-1">{errors.material_kg}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">成品重量 (kg)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.finished_kg || ''}
                  onChange={(e) => handleInputChange('finished_kg', parseFloat(e.target.value) || undefined)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.finished_kg ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                />
                {errors.finished_kg && (
                  <p className="text-red-600 text-sm mt-1">{errors.finished_kg}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">废叶重量 (kg)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.waste_kg || ''}
                  onChange={(e) => handleInputChange('waste_kg', parseFloat(e.target.value) || undefined)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.waste_kg ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                />
                {errors.waste_kg && (
                  <p className="text-red-600 text-sm mt-1">{errors.waste_kg}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  结余重量 (kg) <span className="text-xs text-gray-500">(自动计算)</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.balance_kg || ''}
                  onChange={(e) => handleInputChange('balance_kg', parseFloat(e.target.value) || undefined)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 ${
                    formData.balance_kg !== undefined ? getBalanceColor() : 'text-gray-900'
                  }`}
                  placeholder="自动计算"
                  readOnly
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">成品包数</label>
                <input
                  type="number"
                  min="0"
                  value={formData.finished_packs || ''}
                  onChange={(e) => handleInputChange('finished_packs', parseInt(e.target.value) || undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          {/* 包装袋管理 */}
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Package className="text-orange-500" size={20} />
                包装袋管理
              </h2>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">领用数量</label>
                <input
                  type="number"
                  min="0"
                  value={formData.bags_issued || ''}
                  onChange={(e) => handleInputChange('bags_issued', parseInt(e.target.value) || undefined)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.bags_issued ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="0"
                />
                {errors.bags_issued && (
                  <p className="text-red-600 text-sm mt-1">{errors.bags_issued}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">使用数量</label>
                <input
                  type="number"
                  min="0"
                  value={formData.bags_used || ''}
                  onChange={(e) => handleInputChange('bags_used', parseInt(e.target.value) || undefined)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.bags_used ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="0"
                />
                {errors.bags_used && (
                  <p className="text-red-600 text-sm mt-1">{errors.bags_used}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">耗损数量</label>
                <input
                  type="number"
                  min="0"
                  value={formData.bags_damaged || ''}
                  onChange={(e) => handleInputChange('bags_damaged', parseInt(e.target.value) || undefined)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.bags_damaged ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="0"
                />
                {errors.bags_damaged && (
                  <p className="text-red-600 text-sm mt-1">{errors.bags_damaged}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">标签使用张数</label>
                <input
                  type="number"
                  min="0"
                  value={formData.labels_used || ''}
                  onChange={(e) => handleInputChange('labels_used', parseInt(e.target.value) || undefined)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.labels_used ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="0"
                />
                {errors.labels_used && (
                  <p className="text-red-600 text-sm mt-1">{errors.labels_used}</p>
                )}
              </div>
            </div>
          </div>

          {/* 人员信息 */}
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <User className="text-purple-500" size={20} />
                人员信息
              </h2>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">验收人</label>
                <select
                  value={formData.inspector_id || ''}
                  onChange={(e) => handleInputChange('inspector_id', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">选择验收人</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.first_name} {employee.last_name}
                      {employee.department && ` (${employee.department})`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">登记人</label>
                <select
                  value={formData.recorder_id || ''}
                  onChange={(e) => handleInputChange('recorder_id', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">选择登记人</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.first_name} {employee.last_name}
                      {employee.department && ` (${employee.department})`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">记录状态</label>
                <select
                  value={formData.status || 'pending'}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="pending">待处理</option>
                  <option value="completed">已完成</option>
                  <option value="cancelled">已取消</option>
                </select>
              </div>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex justify-between">
            <Link
              href={`/packaging/${recordId}`}
              className="flex items-center gap-2 px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Eye size={20} />
              查看详情
            </Link>
            
            <div className="flex gap-4">
              <Link
                href="/packaging"
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                取消
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    更新中...
                  </>
                ) : (
                  <>
                    <Save size={20} />
                    保存更改
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
