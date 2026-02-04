import React, { useState } from 'react';
import { Package, ArrowLeft } from 'lucide-react';
import PackagingRecordPage from './PackagingRecordPage';
import MaterialInventoryPage from './MaterialInventoryPage';

interface PackagingModuleProps {
  onClose?: () => void;
}

export default function PackagingModule({ onClose }: PackagingModuleProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'records' | 'materials' | 'labels'>('overview');

  const renderContent = () => {
    switch (activeTab) {
      case 'records':
        return <PackagingRecordPage />;
      case 'materials':
        return <MaterialInventoryPage />;
      case 'labels':
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-4">標籤生成</h2>
            <p className="text-gray-600">標籤生成功能將在此顯示</p>
          </div>
        );
      default:
        return (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* 分裝紀錄卡片 */}
              <div
                onClick={() => setActiveTab('records')}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 cursor-pointer border border-gray-200 hover:border-blue-400"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">分裝紀錄</h3>
                  <Package className="w-6 h-6 text-blue-600" />
                </div>
                <p className="text-gray-600 text-sm">
                  建立和管理產品分裝紀錄
                </p>
              </div>

              {/* 耗材庫存卡片 */}
              <div
                onClick={() => setActiveTab('materials')}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 cursor-pointer border border-gray-200 hover:border-green-400"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">耗材庫存</h3>
                  <Package className="w-6 h-6 text-green-600" />
                </div>
                <p className="text-gray-600 text-sm">
                  管理包裝袋和標籤庫存
                </p>
              </div>

              {/* 標籤生成卡片 */}
              <div
                onClick={() => setActiveTab('labels')}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 cursor-pointer border border-gray-200 hover:border-purple-400"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">標籤生成</h3>
                  <Package className="w-6 h-6 text-purple-600" />
                </div>
                <p className="text-gray-600 text-sm">
                  一鍵生成產品標籤
                </p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="w-full">
      {/* 標題欄 */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {activeTab !== 'overview' && (
              <button
                onClick={() => setActiveTab('overview')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
            )}
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Package className="w-7 h-7" />
              分裝管理
            </h1>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              關閉
            </button>
          )}
        </div>
      </div>

      {/* 標籤頁面 */}
      {activeTab !== 'overview' && (
        <div className="bg-gray-50 border-b border-gray-200 p-4">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('records')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'records'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              分裝紀錄
            </button>
            <button
              onClick={() => setActiveTab('materials')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'materials'
                  ? 'bg-green-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              耗材庫存
            </button>
            <button
              onClick={() => setActiveTab('labels')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'labels'
                  ? 'bg-purple-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              標籤生成
            </button>
          </div>
        </div>
      )}

      {/* 內容區域 */}
      <div className="bg-white">
        {renderContent()}
      </div>
    </div>
  );
}
