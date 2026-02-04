'use client';

import Link from 'next/link';
import { Package, Plus, BarChart3 } from 'lucide-react';

export default function PackagingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* 頁面標題 */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 flex items-center gap-3">
            <Package className="w-10 h-10 text-blue-600" />
            分裝管理
          </h1>
          <p className="text-slate-600 mt-2">管理產品分裝紀錄、耗材庫存和標籤生成</p>
        </div>

        {/* 功能卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 分裝紀錄卡片 */}
          <Link href="/packaging/records">
            <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 cursor-pointer border border-slate-200 hover:border-blue-400">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-slate-900">分裝紀錄</h2>
                <Package className="w-8 h-8 text-blue-600" />
              </div>
              <p className="text-slate-600 text-sm mb-4">
                建立和管理產品分裝紀錄，記錄投入原料和分裝詳情
              </p>
              <div className="flex items-center text-blue-600 font-medium text-sm">
                <Plus className="w-4 h-4 mr-2" />
                新增分裝紀錄
              </div>
            </div>
          </Link>

          {/* 耗材庫存卡片 */}
          <Link href="/packaging/materials">
            <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 cursor-pointer border border-slate-200 hover:border-green-400">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-slate-900">耗材庫存</h2>
                <BarChart3 className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-slate-600 text-sm mb-4">
                管理包裝袋、標籤等耗材的庫存，追蹤使用狀態
              </p>
              <div className="flex items-center text-green-600 font-medium text-sm">
                <Plus className="w-4 h-4 mr-2" />
                管理耗材
              </div>
            </div>
          </Link>

          {/* 標籤生成卡片 */}
          <Link href="/packaging/labels">
            <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 cursor-pointer border border-slate-200 hover:border-purple-400">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-slate-900">標籤生成</h2>
                <Package className="w-8 h-8 text-purple-600" />
              </div>
              <p className="text-slate-600 text-sm mb-4">
                一鍵生成產品標籤，支援 PNG 和 PDF 格式
              </p>
              <div className="flex items-center text-purple-600 font-medium text-sm">
                <Plus className="w-4 h-4 mr-2" />
                生成標籤
              </div>
            </div>
          </Link>
        </div>

        {/* 快速統計 */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <p className="text-slate-600 text-sm">今月分裝紀錄</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">--</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <p className="text-slate-600 text-sm">耗材庫存</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">--</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <p className="text-slate-600 text-sm">已生成標籤</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">--</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <p className="text-slate-600 text-sm">待列印標籤</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">--</p>
          </div>
        </div>
      </div>
    </div>
  );
}
