'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Plus, Filter, MapPin, Calendar, Camera, User, CheckCircle, Clock, AlertCircle, MoreHorizontal } from 'lucide-react';
import type { FieldVisitSummary, FieldVisitSearchOptions, PaginatedFieldVisitsResponse } from '@/types/field-visits';

export default function FieldVisitsPage() {
  const [visits, setVisits] = useState<FieldVisitSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchOptions, setSearchOptions] = useState<FieldVisitSearchOptions>({
    search: '',
    farmer_id: '',
    inspector_id: '',
    status: '',
    date_from: '',
    date_to: '',
    crop_status: '',
    location: '',
    sortBy: 'visit_date',
    sortOrder: 'desc',
    page: 1,
    limit: 20,
  });
  const [totalCount, setTotalCount] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  // 载入访视记录数据
  const loadVisits = async (options?: FieldVisitSearchOptions) => {
    setLoading(true);
    try {
      const currentOptions = options || searchOptions;
      const params = new URLSearchParams();
      
      Object.entries(currentOptions).forEach(([key, value]) => {
        if (value !== '' && value !== undefined) {
          params.append(key, String(value));
        }
      });

      const response = await fetch(`/api/field-visits?${params}`);
      const result: PaginatedFieldVisitsResponse<FieldVisitSummary> = await response.json();

      if (result.success) {
        setVisits(result.data);
        setTotalCount(result.count);
      } else {
        console.error('Failed to load field visits:', result.error);
      }
    } catch (error) {
      console.error('Error loading field visits:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVisits();
  }, []);

  const handleSearch = (search: string) => {
    const newOptions = { ...searchOptions, search, page: 1 };
    setSearchOptions(newOptions);
    loadVisits(newOptions);
  };

  const handleFilterChange = (key: keyof FieldVisitSearchOptions, value: string | number) => {
    const newOptions = { ...searchOptions, [key]: value, page: 1 };
    setSearchOptions(newOptions);
    loadVisits(newOptions);
  };

  const handlePageChange = (page: number) => {
    const newOptions = { ...searchOptions, page };
    setSearchOptions(newOptions);
    loadVisits(newOptions);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: '待审核', icon: Clock },
      completed: { bg: 'bg-green-100', text: 'text-green-800', label: '已完成', icon: CheckCircle },
      cancelled: { bg: 'bg-red-100', text: 'text-red-800', label: '已取消', icon: AlertCircle },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || 
                   { bg: 'bg-gray-100', text: 'text-gray-800', label: status, icon: AlertCircle };

    const IconComponent = config.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${config.bg} ${config.text}`}>
        <IconComponent className="w-3 h-3" />
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-TW', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatDateShort = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-TW', {
      month: 'short',
      day: 'numeric',
    });
  };

  const getCropStatusBadge = (status?: string) => {
    if (!status) return null;
    
    const statusConfig = {
      '优秀': { bg: 'bg-green-100', text: 'text-green-800' },
      '良好': { bg: 'bg-blue-100', text: 'text-blue-800' },
      '需要关注': { bg: 'bg-yellow-100', text: 'text-yellow-800' },
      '差': { bg: 'bg-red-100', text: 'text-red-800' },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || 
                   { bg: 'bg-gray-100', text: 'text-gray-800' };

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.bg} ${config.text}`}>
        {status}
      </span>
    );
  };

  const totalPages = Math.ceil(totalCount / searchOptions.limit);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <MapPin className="w-8 h-8 text-green-600" />
            田间访视记录
          </h1>
          <p className="mt-2 text-gray-600">管理和追踪农地访视记录</p>
        </div>

        {/* 搜索和筛选工具栏 */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            {/* 搜索框 */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="搜索地点、农户、访视员..."
                value={searchOptions.search}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            {/* 筛选按钮和新增按钮 */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-2 border rounded-lg flex items-center gap-2 transition-colors ${
                  showFilters
                    ? 'bg-green-50 border-green-300 text-green-700'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Filter className="w-4 h-4" />
                筛选
              </button>
              <Link
                href="/field-visits/new"
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                新增访视
              </Link>
            </div>
          </div>

          {/* 筛选选项 */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 状态筛选 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">状态</label>
                  <select
                    value={searchOptions.status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="">全部状态</option>
                    <option value="pending">待审核</option>
                    <option value="completed">已完成</option>
                    <option value="cancelled">已取消</option>
                  </select>
                </div>

                {/* 作物状态筛选 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">作物状态</label>
                  <select
                    value={searchOptions.crop_status}
                    onChange={(e) => handleFilterChange('crop_status', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="">全部状态</option>
                    <option value="优秀">优秀</option>
                    <option value="良好">良好</option>
                    <option value="需要关注">需要关注</option>
                    <option value="差">差</option>
                  </select>
                </div>

                {/* 日期范围 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">开始日期</label>
                  <input
                    type="date"
                    value={searchOptions.date_from}
                    onChange={(e) => handleFilterChange('date_from', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">结束日期</label>
                  <input
                    type="date"
                    value={searchOptions.date_to}
                    onChange={(e) => handleFilterChange('date_to', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 排序 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">排序</label>
                  <select
                    value={`${searchOptions.sortBy}-${searchOptions.sortOrder}`}
                    onChange={(e) => {
                      const [sortBy, sortOrder] = e.target.value.split('-');
                      handleFilterChange('sortBy', sortBy);
                      handleFilterChange('sortOrder', sortOrder);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="visit_date-desc">访视日期 新到旧</option>
                    <option value="visit_date-asc">访视日期 旧到新</option>
                    <option value="created_at-desc">建立时间 新到旧</option>
                    <option value="created_at-asc">建立时间 旧到新</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={() => {
                      const resetOptions: FieldVisitSearchOptions = {
                        search: '',
                        farmer_id: '',
                        inspector_id: '',
                        status: '',
                        date_from: '',
                        date_to: '',
                        crop_status: '',
                        location: '',
                        sortBy: 'visit_date',
                        sortOrder: 'desc',
                        page: 1,
                        limit: 20,
                      };
                      setSearchOptions(resetOptions);
                      loadVisits(resetOptions);
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    清除筛选
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 统计信息 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">总访视数</p>
                <p className="text-2xl font-bold text-gray-900">{totalCount}</p>
              </div>
              <MapPin className="w-8 h-8 text-green-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">待审核</p>
                <p className="text-2xl font-bold text-gray-900">
                  {visits.filter(v => v.status === 'pending').length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">已完成</p>
                <p className="text-2xl font-bold text-gray-900">
                  {visits.filter(v => v.status === 'completed').length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">有照片</p>
                <p className="text-2xl font-bold text-gray-900">
                  {visits.filter(v => v.photo_count > 0).length}
                </p>
              </div>
              <Camera className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>

        {/* 访视记录列表 */}
        {loading ? (
          <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">载入中...</p>
          </div>
        ) : visits.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
            <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">没有找到访视记录</p>
            <p className="text-sm text-gray-500 mt-1">试试调整搜索条件或新增访视记录</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      访视信息
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      农户
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      地点
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      作物状态
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      访视员
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      状态
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {visits.map((visit) => (
                    <tr key={visit.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 text-gray-400 mr-3" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {formatDateShort(visit.visit_date)}
                            </div>
                            <div className="text-xs text-gray-500">
                              {visit.photo_count > 0 && (
                                <span className="flex items-center gap-1">
                                  <Camera className="w-3 h-3" />
                                  {visit.photo_count} 张照片
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {visit.farmer_name || '未知农户'}
                        </div>
                        {visit.farmer_company && (
                          <div className="text-sm text-gray-500">
                            {visit.farmer_company}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="w-3 h-3 mr-1" />
                          {visit.location || '未填写'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getCropStatusBadge(visit.crop_status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-600">
                          <User className="w-3 h-3 mr-1" />
                          <div>
                            <div>{visit.inspector_name || '未知'}</div>
                            {visit.inspector_department && (
                              <div className="text-xs text-gray-500">
                                {visit.inspector_department}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(visit.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/field-visits/detail?id=${visit.id}`}
                            className="text-green-600 hover:text-green-900"
                          >
                            查看
                          </Link>
                          <Link
                            href={`/field-visits/detail?id=${visit.id}&mode=edit`}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            编辑
                          </Link>
                          <button className="text-gray-400 hover:text-gray-600">
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 分页 */}
            {totalPages > 1 && (
              <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                <div className="flex-1 flex justify-between sm:hidden">
                  <button
                    onClick={() => handlePageChange(searchOptions.page! - 1)}
                    disabled={searchOptions.page === 1}
                    className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    上一页
                  </button>
                  <button
                    onClick={() => handlePageChange(searchOptions.page! + 1)}
                    disabled={searchOptions.page === totalPages}
                    className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    下一页
                  </button>
                </div>
                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-700">
                      显示第 <span className="font-medium">{(searchOptions.page! - 1) * searchOptions.limit! + 1}</span> 到{' '}
                      <span className="font-medium">
                        {Math.min(searchOptions.page! * searchOptions.limit!, totalCount)}
                      </span>{' '}
                      笔，共 <span className="font-medium">{totalCount}</span> 笔结果
                    </p>
                  </div>
                  <div>
                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                      <button
                        onClick={() => handlePageChange(searchOptions.page! - 1)}
                        disabled={searchOptions.page === 1}
                        className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        上一页
                      </button>
                      
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        const pageNum = Math.max(1, Math.min(totalPages - 4, searchOptions.page! - 2)) + i;
                        return (
                          <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                              pageNum === searchOptions.page
                                ? 'z-10 bg-green-50 border-green-500 text-green-600'
                                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      
                      <button
                        onClick={() => handlePageChange(searchOptions.page! + 1)}
                        disabled={searchOptions.page === totalPages}
                        className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        下一页
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
