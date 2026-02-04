'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Search, 
  Filter, 
  Plus, 
  Eye, 
  Edit, 
  Trash2, 
  Calendar, 
  Package, 
  TrendingUp,
  Download,
  RefreshCw,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import type { 
  PackagingRecordSummary, 
  PackagingSearchOptions, 
  PaginatedPackagingResponse 
} from '@/types/packaging';

export default function PackagingPage() {
  const [packagingRecords, setPackagingRecords] = useState<PackagingRecordSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchOptions, setSearchOptions] = useState<PackagingSearchOptions>({
    sortBy: 'record_date',
    sortOrder: 'desc',
    page: 1,
    limit: 20,
  });
  const [totalCount, setTotalCount] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  // 载入包装记录数据
  const loadPackagingRecords = async (options?: PackagingSearchOptions) => {
    setLoading(true);
    try {
      const currentOptions = options || searchOptions;
      const params = new URLSearchParams();
      
      Object.entries(currentOptions).forEach(([key, value]) => {
        if (value !== '' && value !== undefined) {
          params.append(key, String(value));
        }
      });

      const response = await fetch(`/api/packaging?${params}`);
      const result: PaginatedPackagingResponse<PackagingRecordSummary> = await response.json();

      if (result.success) {
        setPackagingRecords(result.data);
        setTotalCount(result.count);
      } else {
        console.error('Failed to load packaging records:', result.error);
      }
    } catch (error) {
      console.error('Error loading packaging records:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPackagingRecords();
  }, [searchOptions]);

  // 处理搜索
  const handleSearch = (search: string) => {
    setSearchOptions(prev => ({ ...prev, search, page: 1 }));
  };

  // 处理筛选
  const handleFilter = (key: keyof PackagingSearchOptions, value: string) => {
    setSearchOptions(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  // 处理排序
  const handleSort = (sortBy: string) => {
    setSearchOptions(prev => ({
      ...prev,
      sortBy: sortBy as any,
      sortOrder: prev.sortBy === sortBy && prev.sortOrder === 'desc' ? 'asc' : 'desc',
      page: 1
    }));
  };

  // 处理分页
  const handlePageChange = (page: number) => {
    setSearchOptions(prev => ({ ...prev, page }));
  };

  // 重置筛选
  const resetFilters = () => {
    setSearchOptions({
      sortBy: 'record_date',
      sortOrder: 'desc',
      page: 1,
      limit: 20,
    });
  };

  // 导出数据
  const exportData = () => {
    const data = packagingRecords.map(record => ({
      '日期': record.record_date,
      '批号': record.batch_number,
      '品项': record.product_name,
      '生产者': record.producer_name || '',
      '生产商': record.producer_company || '',
      '取料重量': record.material_kg || 0,
      '成品重量': record.finished_kg || 0,
      '废叶重量': record.waste_kg || 0,
      '成品包数': record.finished_packs || 0,
      '包装袋领用': record.bags_issued || 0,
      '包装袋使用': record.bags_used || 0,
      '包装袋耗损': record.bags_damaged || 0,
      '标签使用': record.labels_used || 0,
      '处理方式': record.handling || '',
      '验收人': record.inspector_name || '',
      '登记人': record.recorder_name || '',
      '状态': record.status === 'pending' ? '待处理' : record.status === 'completed' ? '已完成' : '已取消',
      '创建时间': record.created_at,
    }));

    // 使用 CSV 格式
    const headers = Object.keys(data[0] || {});
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => `"${row[header as keyof typeof row]}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `包装记录_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 计算统计数据
  const stats = {
    total: totalCount,
    completed: packagingRecords.filter(r => r.status === 'completed').length,
    pending: packagingRecords.filter(r => r.status === 'pending').length,
    totalFinished: packagingRecords.reduce((sum, r) => sum + (r.finished_kg || 0), 0),
  };

  const totalPages = Math.ceil(totalCount / searchOptions.limit!);

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* 页面标题和操作 */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">包装记录管理</h1>
            <p className="text-gray-600 mt-2">管理农产品分装作业记录</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => loadPackagingRecords()}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <RefreshCw size={20} />
              刷新
            </button>
            <button
              onClick={exportData}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download size={20} />
              导出
            </button>
            <Link
              href="/packaging/new"
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={20} />
              新增记录
            </Link>
          </div>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">总记录数</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Package className="text-blue-500" size={32} />
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">已完成</p>
                <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
              </div>
              <TrendingUp className="text-green-500" size={32} />
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">待处理</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <Calendar className="text-yellow-500" size={32} />
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">总成品重量</p>
                <p className="text-2xl font-bold text-purple-600">{stats.totalFinished.toFixed(2)} kg</p>
              </div>
              <Package className="text-purple-500" size={32} />
            </div>
          </div>
        </div>

        {/* 搜索和筛选 */}
        <div className="bg-white p-6 rounded-lg shadow-sm border mb-6">
          <div className="flex gap-4 items-center mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="搜索批号、品项或包装袋编号..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Filter size={20} />
              筛选
            </button>
            <button
              onClick={resetFilters}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              重置
            </button>
          </div>

          {/* 筛选面板 */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 pt-4 border-t border-gray-200">
              <select
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onChange={(e) => handleFilter('status', e.target.value)}
                defaultValue=""
              >
                <option value="">所有状态</option>
                <option value="pending">待处理</option>
                <option value="completed">已完成</option>
                <option value="cancelled">已取消</option>
              </select>
              
              <select
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onChange={(e) => handleFilter('handling', e.target.value)}
                defaultValue=""
              >
                <option value="">所有处理方式</option>
                <option value="無">无</option>
                <option value="再入庫">再入库</option>
                <option value="其他">其他</option>
              </select>

              <input
                type="date"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onChange={(e) => handleFilter('date_from', e.target.value)}
                placeholder="开始日期"
              />

              <input
                type="date"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onChange={(e) => handleFilter('date_to', e.target.value)}
                placeholder="结束日期"
              />

              <input
                type="text"
                placeholder="品项名称..."
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onChange={(e) => handleFilter('product_name', e.target.value)}
              />
            </div>
          )}
        </div>

        {/* 数据表格 */}
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-600 mt-2">加载中...</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th 
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort('record_date')}
                      >
                        日期 {searchOptions.sortBy === 'record_date' && (searchOptions.sortOrder === 'asc' ? '↑' : '↓')}
                      </th>
                      <th 
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort('batch_number')}
                      >
                        批号 {searchOptions.sortBy === 'batch_number' && (searchOptions.sortOrder === 'asc' ? '↑' : '↓')}
                      </th>
                      <th 
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort('product_name')}
                      >
                        品项 {searchOptions.sortBy === 'product_name' && (searchOptions.sortOrder === 'asc' ? '↑' : '↓')}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        生产者
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        取料/成品/废叶 (kg)
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        包装袋使用
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        处理方式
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
                    {packagingRecords.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="px-6 py-8 text-center text-gray-500">
                          暂无包装记录数据
                        </td>
                      </tr>
                    ) : (
                      packagingRecords.map((record) => (
                        <tr key={record.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {record.record_date}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {record.batch_number}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {record.product_name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div>
                              {record.producer_name && (
                                <div>{record.producer_name}</div>
                              )}
                              {record.producer_company && (
                                <div className="text-gray-500 text-xs">{record.producer_company}</div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div className="text-xs space-y-1">
                              {record.material_kg && (
                                <div>取料: {record.material_kg} kg</div>
                              )}
                              {record.finished_kg && (
                                <div className="text-green-600">成品: {record.finished_kg} kg</div>
                              )}
                              {record.waste_kg && (
                                <div className="text-red-600">废叶: {record.waste_kg} kg</div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div className="text-xs space-y-1">
                              {record.bags_issued && (
                                <div>领用: {record.bags_issued}</div>
                              )}
                              {record.bags_used && (
                                <div>使用: {record.bags_used}</div>
                              )}
                              {record.bags_damaged && record.bags_damaged > 0 && (
                                <div className="text-red-600">耗损: {record.bags_damaged}</div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              record.handling === '無' ? 'bg-gray-100 text-gray-800' :
                              record.handling === '再入庫' ? 'bg-blue-100 text-blue-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {record.handling}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              record.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              record.status === 'completed' ? 'bg-green-100 text-green-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {record.status === 'pending' ? '待处理' :
                               record.status === 'completed' ? '已完成' : '已取消'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <div className="flex gap-2">
                              <Link
                                href={`/packaging/detail?id=${record.id}`}
                                className="text-blue-600 hover:text-blue-900 p-1 rounded"
                                title="查看详情"
                              >
                                <Eye size={16} />
                              </Link>
                              <Link
                                href={`/packaging/detail?id=${record.id}&mode=edit`}
                                className="text-green-600 hover:text-green-900 p-1 rounded"
                                title="编辑"
                              >
                                <Edit size={16} />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* 分页 */}
              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-700">
                      显示 {((searchOptions.page! - 1) * searchOptions.limit!) + 1} 到 {Math.min(searchOptions.page! * searchOptions.limit!, totalCount)} 条，共 {totalCount} 条记录
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handlePageChange(searchOptions.page! - 1)}
                        disabled={searchOptions.page! <= 1}
                        className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ChevronLeft size={16} />
                        上一页
                      </button>
                      <div className="flex gap-1">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          const page = searchOptions.page! <= 3 ? i + 1 : searchOptions.page! - 2 + i;
                          if (page > totalPages) return null;
                          return (
                            <button
                              key={page}
                              onClick={() => handlePageChange(page)}
                              className={`px-3 py-2 text-sm border rounded-lg ${
                                page === searchOptions.page!
                                  ? 'bg-blue-600 text-white border-blue-600'
                                  : 'border-gray-300 hover:bg-gray-50'
                              }`}
                            >
                              {page}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        onClick={() => handlePageChange(searchOptions.page! + 1)}
                        disabled={searchOptions.page! >= totalPages}
                        className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        下一页
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
