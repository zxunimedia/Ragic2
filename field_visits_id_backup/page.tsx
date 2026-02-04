'use client';

import { useState, useEffect } from 'react';
import { useParams, Link } from 'next/navigation';
import { 
  ArrowLeft, 
  Calendar, 
  MapPin, 
  User, 
  Camera, 
  Edit, 
  Trash2, 
  Download,
  CheckCircle, 
  Clock, 
  AlertCircle,
  FileText,
  Thermometer,
  Droplets,
  Bug,
  Sprout,
  MessageSquare
} from 'lucide-react';
import type { FieldVisitDetail, FieldVisitPhoto } from '@/types/field-visits';

export default function FieldVisitDetailPage() {
  const params = useParams();
  const visitId = params.id as string;
  
  const [visitDetail, setVisitDetail] = useState<FieldVisitDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<FieldVisitPhoto | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // 载入访视记录详情
  const loadVisitDetail = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/field-visits/${visitId}`);
      const result = await response.json();

      if (result.success) {
        setVisitDetail(result.data);
      } else {
        console.error('Failed to load visit detail:', result.error);
      }
    } catch (error) {
      console.error('Error loading visit detail:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (visitId) {
      loadVisitDetail();
    }
  }, [visitId]);

  const handleDelete = async () => {
    try {
      const response = await fetch(`/api/field-visits/${visitId}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (result.success) {
        // 删除成功，跳转到列表页面
        window.location.href = '/field-visits';
      } else {
        alert('删除失败：' + result.error);
      }
    } catch (error) {
      console.error('Error deleting visit:', error);
      alert('删除失败，请稍后重试');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'cancelled':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: '待审核' },
      completed: { bg: 'bg-green-100', text: 'text-green-800', label: '已完成' },
      cancelled: { bg: 'bg-red-100', text: 'text-red-800', label: '已取消' },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || 
                   { bg: 'bg-gray-100', text: 'text-gray-800', label: status };

    return (
      <span className={`inline-flex items-center gap-2 px-3 py-1 text-sm font-medium rounded-full ${config.bg} ${config.text}`}>
        {getStatusIcon(status)}
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-TW', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-TW');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">载入中...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!visitDetail) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">访视记录不存在或已被删除</p>
            <Link
              href="/field-visits"
              className="mt-4 inline-flex items-center gap-2 text-green-600 hover:text-green-800"
            >
              <ArrowLeft className="w-4 h-4" />
              返回访视记录列表
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { visit, farmer, inspector, photos, logs, stats } = visitDetail;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 返回按钮 */}
        <div className="mb-6">
          <Link
            href="/field-visits"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            返回访视记录列表
          </Link>
        </div>

        {/* 操作工具栏 */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <MapPin className="w-6 h-6 text-green-600" />
                田间访视记录详情
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                访视日期：{formatDate(visit.visit_date)}
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <Link
                href={`/field-visits/${visit.id}/edit`}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <Edit className="w-4 h-4" />
                编辑
              </Link>
              <button
                onClick={() => setShowDeleteDialog(true)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                删除
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 主要信息 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 基本信息卡片 */}
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-gray-600" />
                  基本信息
                </h2>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">访视日期</label>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-900">{formatDate(visit.visit_date)}</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">状态</label>
                    <div>{getStatusBadge(visit.status)}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">地点</label>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-900">{visit.location || '未填写'}</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">作物状态</label>
                    <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                      visit.crop_status === '优秀' ? 'bg-green-100 text-green-800' :
                      visit.crop_status === '良好' ? 'bg-blue-100 text-blue-800' :
                      visit.crop_status === '需要关注' ? 'bg-yellow-100 text-yellow-800' :
                      visit.crop_status === '差' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {visit.crop_status || '未填写'}
                    </span>
                  </div>
                </div>

                {/* 农户信息 */}
                {farmer && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-2">农户信息</label>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="font-medium text-gray-900">{farmer.name}</span>
                      </div>
                      {farmer.company_name && (
                        <div className="text-sm text-gray-600 ml-7">{farmer.company_name}</div>
                      )}
                      <div className="mt-2 space-y-1 ml-7">
                        {farmer.phone && (
                          <div className="text-sm text-gray-600">电话：{farmer.phone}</div>
                        )}
                        {farmer.email && (
                          <div className="text-sm text-gray-600">邮箱：{farmer.email}</div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* 访视员信息 */}
                {inspector && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-2">访视员</label>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center gap-3">
                        <User className="w-4 h-4 text-gray-400" />
                        <div>
                          <div className="font-medium text-gray-900">{inspector.name}</div>
                          <div className="text-sm text-gray-600">
                            {inspector.department} - {inspector.position}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 备注 */}
                {visit.notes && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-2 flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" />
                      备注
                    </label>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-gray-900 whitespace-pre-wrap">{visit.notes}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 农业信息 */}
            {(visit.weather_conditions || visit.soil_condition || visit.pest_disease_observed || visit.growth_stage || visit.recommendations) && (
              <div className="bg-white rounded-lg shadow-sm border">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Sprout className="w-5 h-5 text-gray-600" />
                    农业信息
                  </h2>
                </div>
                <div className="p-6 space-y-4">
                  {visit.weather_conditions && (
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1 flex items-center gap-2">
                        <Thermometer className="w-4 h-4" />
                        天气状况
                      </label>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-gray-900">{visit.weather_conditions}</p>
                      </div>
                    </div>
                  )}

                  {visit.soil_condition && (
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1 flex items-center gap-2">
                        <Droplets className="w-4 h-4" />
                        土壤状况
                      </label>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-gray-900">{visit.soil_condition}</p>
                      </div>
                    </div>
                  )}

                  {visit.pest_disease_observed && (
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1 flex items-center gap-2">
                        <Bug className="w-4 h-4" />
                        病虫害观察
                      </label>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-gray-900">{visit.pest_disease_observed}</p>
                      </div>
                    </div>
                  )}

                  {visit.growth_stage && (
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">生长阶段</label>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-gray-900">{visit.growth_stage}</p>
                      </div>
                    </div>
                  )}

                  {visit.recommendations && (
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">建议措施</label>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-gray-900 whitespace-pre-wrap">{visit.recommendations}</p>
                      </div>
                    </div>
                  )}

                  {visit.next_visit_date && (
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">下次访视日期</label>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-gray-900">{formatDate(visit.next_visit_date)}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 变更日志 */}
            {logs && logs.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">变更历史</h2>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {logs.map((log) => (
                      <div key={log.id} className="flex gap-4">
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <Edit className="w-4 h-4 text-blue-600" />
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="text-sm text-gray-600">
                            <span className="font-medium">{log.changed_by}</span> 
                            更新了 <span className="font-medium">{log.field_name}</span>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {formatDateTime(log.changed_at)}
                          </div>
                          {(log.old_value || log.new_value) && (
                            <div className="text-sm text-gray-700 mt-2">
                              <span className="text-red-600">{log.old_value}</span>
                              <span className="mx-2">→</span>
                              <span className="text-green-600">{log.new_value}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 侧边栏 */}
          <div className="space-y-6">
            {/* 照片管理 */}
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Camera className="w-5 h-5 text-gray-600" />
                    照片 ({photos.length})
                  </h2>
                </div>
              </div>
              <div className="p-6">
                {photos.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p>暂无照片</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* 照片缩略图 */}
                    <div className="grid grid-cols-2 gap-2">
                      {photos.slice(0, 4).map((photo) => (
                        <div
                          key={photo.id}
                          className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:opacity-75"
                          onClick={() => setSelectedPhoto(photo)}
                        >
                          <img
                            src={photo.photo_url}
                            alt={photo.photo_name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                          {photo.photo_type && (
                            <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs px-2 py-1">
                              {photo.photo_type}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    
                    {/* 照片详情列表 */}
                    <div className="space-y-2">
                      {photos.map((photo) => (
                        <div
                          key={photo.id}
                          className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                          onClick={() => setSelectedPhoto(photo)}
                        >
                          <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                            <img
                              src={photo.photo_url}
                              alt={photo.photo_name}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {photo.photo_name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {photo.photo_type && `类型：${photo.photo_type}`}
                            </p>
                            <p className="text-xs text-gray-400">
                              {formatDateTime(photo.uploaded_at)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* 下载所有照片按钮 */}
                    <button className="w-full mt-4 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2">
                      <Download className="w-4 h-4" />
                      下载所有照片
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 统计信息 */}
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">统计信息</h2>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">照片数量</span>
                  <span className="font-medium">{stats.totalPhotos}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">建立时间</span>
                  <span className="text-sm text-gray-900">
                    {formatDateTime(visit.created_at)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">最后更新</span>
                  <span className="text-sm text-gray-900">
                    {formatDateTime(visit.updated_at)}
                  </span>
                </div>
                {stats.daysSinceVisit > 0 && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">访视天数</span>
                    <span className="font-medium">{stats.daysSinceVisit} 天前</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 删除确认对话框 */}
        {showDeleteDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">确认删除</h3>
                <p className="text-gray-600 mb-6">
                  确定要删除这条访视记录吗？此操作无法撤销。
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setShowDeleteDialog(false)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleDelete}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    删除
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 照片查看对话框 */}
        {selectedPhoto && (
          <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
            <div className="relative max-w-4xl max-h-full">
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              
              <img
                src={selectedPhoto.photo_url}
                alt={selectedPhoto.photo_name}
                className="max-w-full max-h-full object-contain"
              />
              
              <div className="absolute bottom-4 left-4 right-4 bg-black bg-opacity-50 text-white p-4 rounded-lg">
                <h3 className="font-medium mb-2">{selectedPhoto.photo_name}</h3>
                {selectedPhoto.photo_description && (
                  <p className="text-sm text-gray-200 mb-2">{selectedPhoto.photo_description}</p>
                )}
                <div className="flex justify-between items-center text-sm text-gray-300">
                  <span>类型：{selectedPhoto.photo_type}</span>
                  <span>{formatDateTime(selectedPhoto.uploaded_at)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
