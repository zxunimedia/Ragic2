'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Phone, Mail, MapPin, Building2, User, Calendar, DollarSign, Clock, Edit, Plus } from 'lucide-react';
import type { ContactDetail } from '@/types/contacts';

export default function ContactDetailPage() {
  const params = useParams();
  const contactId = params.id as string;
  const [contactDetail, setContactDetail] = useState<ContactDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (contactId) {
      loadContactDetail();
    }
  }, [contactId]);

  const loadContactDetail = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/contacts/${contactId}`);
      const result = await response.json();

      if (result.success) {
        setContactDetail(result.data);
      } else {
        console.error('Failed to load contact detail:', result.error);
      }
    } catch (error) {
      console.error('Error loading contact detail:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-TW', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-TW', {
      style: 'currency',
      currency: 'TWD',
    }).format(amount);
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
      <span className={`px-3 py-1 text-sm font-medium rounded-full ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const getTypeLabel = (type: string) => {
    return type === 'customer' ? '客戶' : 'Employee';
  };

  const getTypeIcon = (type: string) => {
    return type === 'customer' ? (
      <Building2 className="w-6 h-6 text-blue-600" />
    ) : (
      <User className="w-6 h-6 text-green-600" />
    );
  };

  const getInteractionIcon = (type: string) => {
    const icons = {
      call: '📞',
      email: '📧',
      meeting: '🤝',
      visit: '🚗',
      order: '📦',
      complaint: '⚠️',
    };
    return icons[type as keyof typeof icons] || '📝';
  };

  const getOrderStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: '待處理' },
      confirmed: { bg: 'bg-blue-100', text: 'text-blue-800', label: '已確認' },
      processing: { bg: 'bg-purple-100', text: 'text-purple-800', label: '處理中' },
      shipped: { bg: 'bg-indigo-100', text: 'text-indigo-800', label: '已出貨' },
      delivered: { bg: 'bg-green-100', text: 'text-green-800', label: '已送達' },
      cancelled: { bg: 'bg-red-100', text: 'text-red-800', label: '已取消' },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || 
                   { bg: 'bg-gray-100', text: 'text-gray-800', label: status };

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">載入中...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!contactDetail) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
            <p className="text-gray-600">找不到聯絡人</p>
            <Link href="/contacts" className="mt-4 inline-flex items-center text-blue-600 hover:text-blue-800">
              <ArrowLeft className="w-4 h-4 mr-2" />
              返回聯絡人列表
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { contact, interactions, orders, stats } = contactDetail;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 頁面標題 */}
        <div className="mb-8">
          <Link
            href="/contacts"
            className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回聯絡人列表
          </Link>
          
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-gray-100 rounded-full">
                  {getTypeIcon(contact.type)}
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{contact.name}</h1>
                  <div className="flex items-center space-x-4 mt-2">
                    <span className="text-gray-600">{getTypeLabel(contact.type)}</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-600">編號：{contact.code}</span>
                    {getStatusBadge(contact.type, contact.status)}
                  </div>
                  {contact.type === 'customer' && contact.company_name && (
                    <p className="text-gray-600 mt-1">{contact.company_name}</p>
                  )}
                  {contact.type === 'employee' && contact.department && (
                    <p className="text-gray-600 mt-1">{contact.department} - {contact.position}</p>
                  )}
                </div>
              </div>
              
              <div className="flex space-x-3">
                <button className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                  <Edit className="w-4 h-4" />
                  編輯
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  新增記錄
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 分頁標籤 */}
        <div className="bg-white rounded-lg shadow-sm border mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { key: 'overview', label: '總覽', icon: User },
                { key: 'interactions', label: '聯絡記錄', icon: Phone },
                ...(contact.type === 'customer' ? [{ key: 'orders', label: '訂單記錄', icon: DollarSign }] : []),
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                    activeTab === key
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* 分頁內容 */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 基本資訊 */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">基本資訊</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    {contact.phone && (
                      <div className="flex items-center space-x-3">
                        <Phone className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-600">電話</p>
                          <p className="font-medium">{contact.phone}</p>
                        </div>
                      </div>
                    )}
                    
                    {contact.email && (
                      <div className="flex items-center space-x-3">
                        <Mail className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-600">Email</p>
                          <p className="font-medium">{contact.email}</p>
                        </div>
                      </div>
                    )}
                    
                    {(contact.address || contact.city) && (
                      <div className="flex items-center space-x-3">
                        <MapPin className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-600">地址</p>
                          <p className="font-medium">
                            {contact.address && `${contact.address}`}
                            {contact.city && ` ${contact.city}`}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <Calendar className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-600">建立時間</p>
                        <p className="font-medium">{formatDate(contact.created_at)}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <Clock className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-600">最後更新</p>
                        <p className="font-medium">{formatDate(contact.updated_at)}</p>
                      </div>
                    </div>
                    
                    {/* 客戶專屬資訊 */}
                    {contact.type === 'customer' && contact.business_type && (
                      <div className="flex items-center space-x-3">
                        <Building2 className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-600">業務類型</p>
                          <p className="font-medium">{contact.business_type}</p>
                        </div>
                      </div>
                    )}
                    
                    {/* 員工專屬資訊 */}
                    {contact.type === 'employee' && contact.hire_date && (
                      <div className="flex items-center space-x-3">
                        <Calendar className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-600">任職日期</p>
                          <p className="font-medium">{formatDate(contact.hire_date)}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            {/* 統計資訊 */}
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">統計資訊</h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">總聯絡次數</span>
                    <span className="font-semibold text-lg">{stats.totalInteractions}</span>
                  </div>
                  
                  {contact.type === 'customer' && (
                    <>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">總訂單數</span>
                        <span className="font-semibold text-lg">{stats.totalOrders || 0}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">訂單總金額</span>
                        <span className="font-semibold text-lg text-green-600">
                          {formatCurrency(stats.totalOrderAmount || 0)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">待處理訂單</span>
                        <span className="font-semibold text-lg">{stats.pendingOrders || 0}</span>
                      </div>
                    </>
                  )}
                  
                  {contact.type === 'employee' && stats.yearsOfService && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">工作年資</span>
                      <span className="font-semibold text-lg">{stats.yearsOfService} 年</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'interactions' && (
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-900">聯絡記錄</h2>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  新增記錄
                </button>
              </div>
            </div>
            
            <div className="divide-y divide-gray-200">
              {interactions.length === 0 ? (
                <div className="p-8 text-center">
                  <Phone className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">沒有聯絡記錄</p>
                  <p className="text-sm text-gray-500 mt-1">點擊上方按鈕新增第一筆記錄</p>
                </div>
              ) : (
                interactions.map((interaction) => (
                  <div key={interaction.id} className="p-6">
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <span className="text-2xl">{getInteractionIcon(interaction.interaction_type)}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-medium text-gray-900">
                            {interaction.subject}
                          </h3>
                          <div className="flex items-center space-x-2">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              interaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                              interaction.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-blue-100 text-blue-800'
                            }`}>
                              {interaction.status === 'completed' ? '已完成' :
                               interaction.status === 'pending' ? '待處理' : '進行中'}
                            </span>
                            <span className="text-sm text-gray-500">
                              {formatDate(interaction.interaction_date)}
                            </span>
                          </div>
                        </div>
                        
                        <p className="mt-2 text-gray-600">{interaction.description}</p>
                        
                        <div className="mt-3 flex items-center space-x-4 text-sm text-gray-500">
                          <span>類型：{interaction.interaction_type}</span>
                          {interaction.priority && (
                            <span>優先級：{
                              interaction.priority === 'high' ? '高' :
                              interaction.priority === 'normal' ? '一般' :
                              interaction.priority === 'low' ? '低' : interaction.priority
                            }</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'orders' && contact.type === 'customer' && (
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-900">訂單記錄</h2>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  新增訂單
                </button>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      訂單編號
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      訂單日期
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      金額
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      狀態
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      付款狀態
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      交貨日期
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {orders && orders.length > 0 ? (
                    orders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {order.order_number}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(order.order_date)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {formatCurrency(order.total_amount)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getOrderStatusBadge(order.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            order.payment_status === 'paid' ? 'bg-green-100 text-green-800' :
                            order.payment_status === 'partial' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {order.payment_status === 'paid' ? '已付款' :
                             order.payment_status === 'partial' ? '部分付款' : '未付款'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {order.delivery_date ? formatDate(order.delivery_date) : '-'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                        沒有訂單記錄
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
