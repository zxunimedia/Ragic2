'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Plus, Filter, Users, UserCheck, Building2, Phone, Mail, MapPin, MoreHorizontal } from 'lucide-react';
import type { UnifiedContact, ContactSearchOptions, PaginatedContactsResponse } from '@/types/contacts';

export default function ContactsPage() {
  const [contacts, setContacts] = useState<UnifiedContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchOptions, setSearchOptions] = useState<ContactSearchOptions>({
    search: '',
    type: 'all',
    status: '',
    department: '',
    business_type: '',
    city: '',
    sortBy: 'name',
    sortOrder: 'asc',
    page: 1,
    limit: 20,
  });
  const [totalCount, setTotalCount] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  // 載入聯絡人資料
  const loadContacts = async (options?: ContactSearchOptions) => {
    setLoading(true);
    try {
      const currentOptions = options || searchOptions;
      const params = new URLSearchParams();
      
      Object.entries(currentOptions).forEach(([key, value]) => {
        if (value !== '' && value !== undefined) {
          params.append(key, String(value));
        }
      });

      const response = await fetch(`/api/contacts?${params}`);
      const result: PaginatedContactsResponse<UnifiedContact> = await response.json();

      if (result.success) {
        setContacts(result.data);
        setTotalCount(result.count);
      } else {
        console.error('Failed to load contacts:', result.error);
      }
    } catch (error) {
      console.error('Error loading contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContacts();
  }, []);

  const handleSearch = (search: string) => {
    const newOptions = { ...searchOptions, search, page: 1 };
    setSearchOptions(newOptions);
    loadContacts(newOptions);
  };

  const handleFilterChange = (key: keyof ContactSearchOptions, value: string | number) => {
    const newOptions = { ...searchOptions, [key]: value, page: 1 };
    setSearchOptions(newOptions);
    loadContacts(newOptions);
  };

  const handlePageChange = (page: number) => {
    const newOptions = { ...searchOptions, page };
    setSearchOptions(newOptions);
    loadContacts(newOptions);
  };

  const getStatusBadge = (type: string, status: string) => {
    const statusConfig = {
      customer: {
        active: { bg: 'bg-green-100', text: 'text-green-800', label: '有效' },
        inactive: { bg: 'bg-gray-100', text: 'text-gray-800', label: '停用' },
        potential: { bg: 'bg-blue-100', text: 'text-blue-800', label: '潛在' },
      },
      employee: {
        active: { bg: 'bg-green-100', text: 'text-green-800', label: '在職' },
        inactive: { bg: 'bg-gray-100', text: 'text-gray-800', label: '離職' },
        on_leave: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: '休假' },
      },
    };

    const config = statusConfig[type as keyof typeof statusConfig]?.[status as any] || 
                   { bg: 'bg-gray-100', text: 'text-gray-800', label: status };

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const getTypeIcon = (type: string) => {
    return type === 'customer' ? (
      <Building2 className="w-4 h-4 text-blue-600" />
    ) : (
      <UserCheck className="w-4 h-4 text-green-600" />
    );
  };

  const getTypeLabel = (type: string) => {
    return type === 'customer' ? '客戶' : '員工';
  };

  const totalPages = Math.ceil(totalCount / searchOptions.limit);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 頁面標題 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Users className="w-8 h-8 text-blue-600" />
            聯絡人管理
          </h1>
          <p className="mt-2 text-gray-600">統一管理客戶與員工聯絡資訊</p>
        </div>

        {/* 搜尋和篩選工具列 */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            {/* 搜尋框 */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="搜尋姓名、電話、Email..."
                value={searchOptions.search}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* 篩選按鈕和新增按鈕 */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-2 border rounded-lg flex items-center gap-2 transition-colors ${
                  showFilters
                    ? 'bg-blue-50 border-blue-300 text-blue-700'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Filter className="w-4 h-4" />
                篩選
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                <Plus className="w-4 h-4" />
                新增聯絡人
              </button>
            </div>
          </div>

          {/* 篩選選項 */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 類型篩選 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">類型</label>
                  <select
                    value={searchOptions.type}
                    onChange={(e) => handleFilterChange('type', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">全部</option>
                    <option value="customer">客戶</option>
                    <option value="employee">員工</option>
                  </select>
                </div>

                {/* 狀態篩選 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">狀態</label>
                  <select
                    value={searchOptions.status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">全部狀態</option>
                    <option value="active">有效/在職</option>
                    <option value="inactive">停用/離職</option>
                    {searchOptions.type === 'customer' && (
                      <option value="potential">潛在</option>
                    )}
                    {searchOptions.type === 'employee' && (
                      <option value="on_leave">休假</option>
                    )}
                  </select>
                </div>

                {/* 城市篩選 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">城市</label>
                  <select
                    value={searchOptions.city}
                    onChange={(e) => handleFilterChange('city', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">全部城市</option>
                    <option value="台北市">台北市</option>
                    <option value="台中市">台中市</option>
                    <option value="高雄市">高雄市</option>
                  </select>
                </div>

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
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="name-asc">姓名 A-Z</option>
                    <option value="name-desc">姓名 Z-A</option>
                    <option value="created_at-desc">建立時間 新到舊</option>
                    <option value="created_at-asc">建立時間 舊到新</option>
                    <option value="code-asc">編號 A-Z</option>
                    <option value="code-desc">編號 Z-A</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 統計資訊 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">總聯絡人</p>
                <p className="text-2xl font-bold text-gray-900">{totalCount}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">客戶</p>
                <p className="text-2xl font-bold text-gray-900">
                  {contacts.filter(c => c.type === 'customer').length}
                </p>
              </div>
              <Building2 className="w-8 h-8 text-green-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">員工</p>
                <p className="text-2xl font-bold text-gray-900">
                  {contacts.filter(c => c.type === 'employee').length}
                </p>
              </div>
              <UserCheck className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </div>

        {/* 聯絡人列表 */}
        {loading ? (
          <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">載入中...</p>
          </div>
        ) : contacts.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">沒有找到聯絡人</p>
            <p className="text-sm text-gray-500 mt-1">試試調整搜尋條件或新增聯絡人</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      聯絡人
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      類型
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      聯絡方式
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      地址
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      狀態
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      編號
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {contacts.map((contact) => (
                    <tr key={contact.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {getTypeIcon(contact.type)}
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {contact.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {contact.type === 'customer' ? contact.company_name : 
                               `${contact.first_name || ''} ${contact.last_name || ''}`}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-900">
                          {getTypeLabel(contact.type)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          {contact.phone && (
                            <div className="flex items-center text-sm text-gray-600">
                              <Phone className="w-3 h-3 mr-1" />
                              {contact.phone}
                            </div>
                          )}
                          {contact.email && (
                            <div className="flex items-center text-sm text-gray-600">
                              <Mail className="w-3 h-3 mr-1" />
                              {contact.email}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {contact.city && (
                          <div className="flex items-center text-sm text-gray-600">
                            <MapPin className="w-3 h-3 mr-1" />
                            {contact.city}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(contact.type, contact.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {contact.code}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/contacts/detail?id=${contact.id}`}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            查看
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

            {/* 分頁 */}
            {totalPages > 1 && (
              <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                <div className="flex-1 flex justify-between sm:hidden">
                  <button
                    onClick={() => handlePageChange(searchOptions.page! - 1)}
                    disabled={searchOptions.page === 1}
                    className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    上一頁
                  </button>
                  <button
                    onClick={() => handlePageChange(searchOptions.page! + 1)}
                    disabled={searchOptions.page === totalPages}
                    className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    下一頁
                  </button>
                </div>
                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-700">
                      顯示第 <span className="font-medium">{(searchOptions.page! - 1) * searchOptions.limit! + 1}</span> 到{' '}
                      <span className="font-medium">
                        {Math.min(searchOptions.page! * searchOptions.limit!, totalCount)}
                      </span>{' '}
                      筆，共 <span className="font-medium">{totalCount}</span> 筆結果
                    </p>
                  </div>
                  <div>
                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                      <button
                        onClick={() => handlePageChange(searchOptions.page! - 1)}
                        disabled={searchOptions.page === 1}
                        className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        上一頁
                      </button>
                      
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        const pageNum = Math.max(1, Math.min(totalPages - 4, searchOptions.page! - 2)) + i;
                        return (
                          <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                              pageNum === searchOptions.page
                                ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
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
                        下一頁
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
