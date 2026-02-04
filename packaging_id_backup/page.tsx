'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Package, 
  User, 
  Calendar, 
  Weight,
  Tags,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Building,
  Phone,
  Mail,
  UserCheck,
  FileText,
  Calculator
} from 'lucide-react';
import type { PackagingRecordDetail } from '@/types/packaging';

export default function PackagingDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [record, setRecord] = useState<PackagingRecordDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const visitId = params.id;

  useEffect(() => {
    loadRecord();
  }, [visitId]);

  const loadRecord = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/packaging/${visitId}`);
      const result = await response.json();
      
      if (result.success) {
        setRecord(result.data);
      } else {
        console.error('Failed to load packaging record:', result.error);
        router.push('/packaging');
      }
    } catch (error) {
      console.error('Error loading packaging record:', error);
      router.push('/packaging');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const response = await fetch(`/api/packaging/${visitId}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      
      if (result.success) {
        router.push('/packaging');
      } else {
        console.error('Failed to delete packaging record:', result.error);
      }
    } catch (error) {
      console.error('Error deleting packaging record:', error);
    } finally {
      setDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="text-yellow-500" size={20} />;
      case 'completed':
        return <CheckCircle className="text-green-500" size={20} />;
      case 'cancelled':
        return <AlertCircle className="text-red-500" size={20} />;
      default:
        return <Clock className="text-gray-500" size={20} />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return '待处理';
      case 'completed':
        return '已完成';
      case 'cancelled':
        return '已取消';
      default:
        return '未知';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getHandlingColor = (handling: string) => {
    switch (handling) {
      case '無':
        return 'bg-gray-100 text-gray-800';
      case '再入庫':
        return 'bg-blue-100 text-blue-800';
      case '其他':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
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
            <p className="text-gray-600 mb-4">您要查看的包装记录不存在或已被删除</p>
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
        {/* 页面标题和操作 */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <Link
              href="/packaging"
              className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft size={20} />
              返回列表
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                包装记录详情
              </h1>
              <p className="text-gray-600">
                批号: {record.record.batch_number}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link
              href={`/packaging/${record.record.id}/edit`}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Edit size={20} />
              编辑
            </Link>
            <button
              onClick={() => setShowDeleteDialog(true)}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <Trash2 size={20} />
              删除
            </button>
          </div>
        </div>

        {/* 状态和基本信息 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center gap-3 mb-3">
              <Package className="text-blue-500" size={24} />
              <h3 className="font-semibold text-gray-900">记录状态</h3>
            </div>
            <div className="flex items-center gap-2">
              {getStatusIcon(record.record.status)}
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(record.record.status)}`}>
                {getStatusText(record.record.status)}
              </span>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center gap-3 mb-3">
              <Calendar className="text-green-500" size={24} />
              <h3 className="font-semibold text-gray-900">记录日期</h3>
            </div>
            <p className="text-lg font-semibold text-gray-900">{record.record.record_date}</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center gap-3 mb-3">
              <TrendingUp className="text-purple-500" size={24} />
              <h3 className="font-semibold text-gray-900">处理方式</h3>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getHandlingColor(record.record.handling)}`}>
              {record.record.handling}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 基本信息 */}
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <FileText className="text-blue-500" size={20} />
                基本信息
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">批号</label>
                  <p className="text-gray-900">{record.record.batch_number}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">品项名称</label>
                  <p className="text-gray-900">{record.record.product_name}</p>
                </div>
              </div>
              
              {record.record.bag_number && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">包装袋编号</label>
                  <p className="text-gray-900">{record.record.bag_number}</p>
                </div>
              )}

              {record.record.handling_note && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">处理说明</label>
                  <p className="text-gray-900">{record.record.handling_note}</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">备注</label>
                <p className="text-gray-900">{record.record.handling_note || '无'}</p>
              </div>
            </div>
          </div>

          {/* 重量信息 */}
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Weight className="text-green-500" size={20} />
                重量统计
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">取料重量</label>
                  <p className="text-lg font-semibold text-gray-900">
                    {record.record.material_kg ? `${record.record.material_kg} kg` : '未记录'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">成品重量</label>
                  <p className="text-lg font-semibold text-green-600">
                    {record.record.finished_kg ? `${record.record.finished_kg} kg` : '未记录'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">废叶重量</label>
                  <p className="text-lg font-semibold text-red-600">
                    {record.record.waste_kg ? `${record.record.waste_kg} kg` : '未记录'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">结余重量</label>
                  <p className="text-lg font-semibold text-gray-900">
                    {record.record.balance_kg ? `${record.record.balance_kg} kg` : '未计算'}
                  </p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">成品包数</label>
                <p className="text-gray-900">
                  {record.record.finished_packs ? `${record.record.finished_packs} 包` : '未记录'}
                </p>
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
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">领用数量</label>
                  <p className="text-lg font-semibold text-gray-900">
                    {record.record.bags_issued ? `${record.record.bags_issued} 个` : '未记录'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">使用数量</label>
                  <p className="text-lg font-semibold text-green-600">
                    {record.record.bags_used ? `${record.record.bags_used} 个` : '未记录'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">耗损数量</label>
                  <p className="text-lg font-semibold text-red-600">
                    {record.record.bags_damaged ? `${record.record.bags_damaged} 个` : '0 个'}
                  </p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">标签使用张数</label>
                <p className="text-lg font-semibold text-gray-900">
                  {record.record.labels_used ? `${record.record.labels_used} 张` : '未记录'}
                </p>
              </div>
            </div>
          </div>

          {/* 人员信息 */}
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <UserCheck className="text-purple-500" size={20} />
                人员信息
              </h2>
            </div>
            <div className="p-6 space-y-4">
              {record.producer ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">生产者</label>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="font-medium text-gray-900">{record.producer.name}</p>
                    {record.producer.company_name && (
                      <div className="flex items-center gap-2 mt-1">
                        <Building size={14} className="text-gray-500" />
                        <p className="text-sm text-gray-600">{record.producer.company_name}</p>
                      </div>
                    )}
                    {record.producer.phone && (
                      <div className="flex items-center gap-2 mt-1">
                        <Phone size={14} className="text-gray-500" />
                        <p className="text-sm text-gray-600">{record.producer.phone}</p>
                      </div>
                    )}
                    {record.producer.email && (
                      <div className="flex items-center gap-2 mt-1">
                        <Mail size={14} className="text-gray-500" />
                        <p className="text-sm text-gray-600">{record.producer.email}</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">生产者</label>
                  <p className="text-gray-900">未指定</p>
                </div>
              )}

              {record.inspector ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">验收人</label>
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="font-medium text-gray-900">{record.inspector.name}</p>
                    {record.inspector.department && (
                      <p className="text-sm text-gray-600">{record.inspector.department}</p>
                    )}
                    {record.inspector.position && (
                      <p className="text-sm text-gray-600">{record.inspector.position}</p>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">验收人</label>
                  <p className="text-gray-900">未指定</p>
                </div>
              )}

              {record.recorder ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">登记人</label>
                  <div className="bg-green-50 p-3 rounded-lg">
                    <p className="font-medium text-gray-900">{record.recorder.name}</p>
                    {record.recorder.department && (
                      <p className="text-sm text-gray-600">{record.recorder.department}</p>
                    )}
                    {record.recorder.position && (
                      <p className="text-sm text-gray-600">{record.recorder.position}</p>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">登记人</label>
                  <p className="text-gray-900">未指定</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 统计数据 */}
        {record.stats && (
          <div className="bg-white rounded-lg shadow-sm border mt-8">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Calculator className="text-indigo-500" size={20} />
                统计指标
              </h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-1">包装袋利用率</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {record.stats.bagUtilizationRate.toFixed(1)}%
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-1">标签利用率</p>
                  <p className="text-2xl font-bold text-green-600">
                    {record.stats.labelUtilizationRate.toFixed(1)}%
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-1">废料率</p>
                  <p className="text-2xl font-bold text-red-600">
                    {record.stats.wasteRate.toFixed(1)}%
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-1">生产效率</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {record.stats.efficiency.toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 变更日志 */}
        {record.logs && record.logs.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border mt-8">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <FileText className="text-gray-500" size={20} />
                变更日志
              </h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {record.logs.map((log) => (
                  <div key={log.id} className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                    <div className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        字段: {log.field_name}
                      </p>
                      {log.old_value && (
                        <p className="text-sm text-gray-600">
                          原值: {log.old_value}
                        </p>
                      )}
                      {log.new_value && (
                        <p className="text-sm text-gray-600">
                          新值: {log.new_value}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(log.changed_at).toLocaleString('zh-CN')}
                        {log.changed_by && ` · ${log.changed_by}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 删除确认对话框 */}
      {showDeleteDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="text-red-500" size={24} />
              <h3 className="text-lg font-semibold text-gray-900">确认删除</h3>
            </div>
            <p className="text-gray-600 mb-6">
              您确定要删除这条包装记录吗？此操作不可撤销，相关的变更日志也将被删除。
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteDialog(false)}
                disabled={deleting}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {deleting ? '删除中...' : '确认删除'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
