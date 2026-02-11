'use client';

/**
 * 耗材庫存管理模組 - React 組件代碼
 * 
 * 功能：
 * 1. 管理包裝袋等耗材的庫存
 * 2. 管理產品標籤的庫存
 * 3. 記錄標籤的領取、使用、作廢狀態
 * 4. 查看庫存使用率與警告
 */

import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';

interface PackagingMaterial {
  id: string;
  material_number: string;
  material_name: string;
  specification: string;
  unit: string;
  initial_quantity: number;
  current_quantity: number;
  notes?: string;
  created_by?: string;
  updated_at?: string;
}

interface LabelInventory {
  id: string;
  label_number: string;
  product_id: string;
  product_code?: string;
  product_name?: string;
  specification: string;
  initial_quantity: number;
  current_quantity: number;
  notes?: string;
  created_by?: string;
  updated_at?: string;
}

interface LabelUsageRecord {
  id: string;
  usage_number: string;
  label_id: string;
  product_name?: string;
  status: 'picked' | 'used' | 'discarded';
  quantity: number;
  operation_date: string;
  operator: string;
  notes?: string;
}

interface Product {
  id: string;
  code: string;
  name: string;
}

export const MaterialInventoryPage: React.FC = () => {
  // ========== 狀態管理 ==========
  const [activeTab, setActiveTab] = useState<'materials' | 'labels' | 'label-usage'>('materials');
  const [mode, setMode] = useState<'list' | 'create' | 'edit'>('list');
  
  // 包裝袋資料
  const [materials, setMaterials] = useState<PackagingMaterial[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState<PackagingMaterial | null>(null);
  const [materialFormData, setMaterialFormData] = useState({
    material_name: '',
    specification: '',
    unit: '',
    initial_quantity: '',
    notes: '',
  });

  // 標籤資料
  const [labels, setLabels] = useState<LabelInventory[]>([]);
  const [selectedLabel, setSelectedLabel] = useState<LabelInventory | null>(null);
  const [labelFormData, setLabelFormData] = useState({
    product_id: '',
    specification: '',
    initial_quantity: '',
    notes: '',
  });

  // 標籤使用紀錄
  const [labelUsageRecords, setLabelUsageRecords] = useState<LabelUsageRecord[]>([]);
  const [labelUsageFormData, setLabelUsageFormData] = useState({
    label_id: '',
    status: 'picked' as 'picked' | 'used' | 'discarded',
    quantity: '',
    operator: '',
    notes: '',
  });

  // 產品列表
  const [products, setProducts] = useState<Product[]>([]);

  // 搜尋與篩選
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'low' | 'out'>('all');

  // ========== 生命週期 ==========
  useEffect(() => {
    loadMaterials();
    loadLabels();
    loadLabelUsageRecords();
    loadProducts();
  }, []);

  // ========== 資料載入函數 ==========
  const loadMaterials = async () => {
    try {
      const { data, error } = await supabase
        .from('packaging_materials')
        .select('*')
        .order('material_name');
      
      if (error) throw error;
      setMaterials(data || []);
    } catch (error) {
      console.error('Error loading packaging materials:', error);
    }
  };

  const loadLabels = async () => {
    try {
      const { data, error } = await supabase
        .from('label_inventory')
        .select(`
          *,
          products(code, name)
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      const formattedData = data?.map((label: any) => ({
        ...label,
        product_code: label.products?.code,
        product_name: label.products?.name,
      })) || [];
      
      setLabels(formattedData);
    } catch (error) {
      console.error('Error loading label inventories:', error);
    }
  };

  const loadLabelUsageRecords = async () => {
    try {
      const { data, error } = await supabase
        .from('label_usage_records')
        .select(`
          *,
          label_inventory(product_id, label_inventory(products(name)))
        `)
        .order('operation_date', { ascending: false });
      
      if (error) throw error;
      setLabelUsageRecords(data || []);
    } catch (error) {
      console.error('Error loading label usage records:', error);
    }
  };

  const loadProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('id, code, name')
        .order('name');
      
      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  // ========== 包裝袋管理 ==========
  const handleCreateMaterial = () => {
    setSelectedMaterial(null);
    setMaterialFormData({
      material_name: '',
      specification: '',
      unit: '',
      initial_quantity: '',
      notes: '',
    });
    setMode('create');
  };

  const handleMaterialFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setMaterialFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveMaterial = async () => {
    if (!materialFormData.material_name || !materialFormData.unit || !materialFormData.initial_quantity) {
      alert('請填寫所有必填欄位');
      return;
    }

    try {
      const today = new Date().toISOString().split('T')[0].replace(/-/g, '');
      const materialNumber = `MAT-${today}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

      if (selectedMaterial) {
        // 編輯現有耗材
        const { error } = await supabase
          .from('packaging_materials')
          .update({
            material_name: materialFormData.material_name,
            specification: materialFormData.specification,
            unit: materialFormData.unit,
            notes: materialFormData.notes,
            updated_at: new Date().toISOString(),
          })
          .eq('id', selectedMaterial.id);

        if (error) throw error;
      } else {
        // 建立新耗材
        const { error } = await supabase
          .from('packaging_materials')
          .insert({
            material_number: materialNumber,
            material_name: materialFormData.material_name,
            specification: materialFormData.specification,
            unit: materialFormData.unit,
            initial_quantity: parseFloat(materialFormData.initial_quantity),
            current_quantity: parseFloat(materialFormData.initial_quantity),
            notes: materialFormData.notes,
            created_by: 'current_user', // TODO: 取得實際使用者
          });

        if (error) throw error;
      }

      alert('耗材已成功儲存！');
      setMode('list');
      loadMaterials();
    } catch (error) {
      console.error('Error saving material:', error);
      alert('儲存失敗，請重試');
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    if (!confirm('確定要刪除此耗材嗎？')) return;

    try {
      const { error } = await supabase
        .from('packaging_materials')
        .delete()
        .eq('id', id);

      if (error) throw error;
      alert('耗材已刪除');
      loadMaterials();
    } catch (error) {
      console.error('Error deleting material:', error);
      alert('刪除失敗，請重試');
    }
  };

  // ========== 標籤管理 ==========
  const handleCreateLabel = () => {
    setSelectedLabel(null);
    setLabelFormData({
      product_id: '',
      specification: '',
      initial_quantity: '',
      notes: '',
    });
    setMode('create');
  };

  const handleLabelFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setLabelFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveLabel = async () => {
    if (!labelFormData.product_id || !labelFormData.initial_quantity) {
      alert('請填寫所有必填欄位');
      return;
    }

    try {
      const today = new Date().toISOString().split('T')[0].replace(/-/g, '');
      const labelNumber = `LBL-${today}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

      if (selectedLabel) {
        // 編輯現有標籤
        const { error } = await supabase
          .from('label_inventory')
          .update({
            specification: labelFormData.specification,
            notes: labelFormData.notes,
            updated_at: new Date().toISOString(),
          })
          .eq('id', selectedLabel.id);

        if (error) throw error;
      } else {
        // 建立新標籤
        const { error } = await supabase
          .from('label_inventory')
          .insert({
            label_number: labelNumber,
            product_id: labelFormData.product_id,
            specification: labelFormData.specification,
            initial_quantity: parseFloat(labelFormData.initial_quantity),
            current_quantity: parseFloat(labelFormData.initial_quantity),
            notes: labelFormData.notes,
            created_by: 'current_user', // TODO: 取得實際使用者
          });

        if (error) throw error;
      }

      alert('標籤已成功儲存！');
      setMode('list');
      loadLabels();
    } catch (error) {
      console.error('Error saving label:', error);
      alert('儲存失敗，請重試');
    }
  };

  const handleDeleteLabel = async (id: string) => {
    if (!confirm('確定要刪除此標籤嗎？')) return;

    try {
      const { error } = await supabase
        .from('label_inventory')
        .delete()
        .eq('id', id);

      if (error) throw error;
      alert('標籤已刪除');
      loadLabels();
    } catch (error) {
      console.error('Error deleting label:', error);
      alert('刪除失敗，請重試');
    }
  };

  // ========== 標籤使用紀錄 ==========
  const handleAddLabelUsage = async () => {
    if (!labelUsageFormData.label_id || !labelUsageFormData.quantity || !labelUsageFormData.operator) {
      alert('請填寫所有必填欄位');
      return;
    }

    try {
      const usageNumber = `LBL-USE-${Date.now()}-${Math.random().toString(36).substr(2, 3).toUpperCase()}`;

      const { error } = await supabase
        .from('label_usage_records')
        .insert({
          usage_number: usageNumber,
          label_id: labelUsageFormData.label_id,
          status: labelUsageFormData.status,
          quantity: parseFloat(labelUsageFormData.quantity),
          operation_date: new Date().toISOString(),
          operator: labelUsageFormData.operator,
          notes: labelUsageFormData.notes,
        });

      if (error) throw error;

      alert('標籤使用紀錄已建立！');
      setLabelUsageFormData({
        label_id: '',
        status: 'picked',
        quantity: '',
        operator: '',
        notes: '',
      });
      loadLabelUsageRecords();
      loadLabels(); // 重新載入以更新庫存
    } catch (error) {
      console.error('Error adding label usage:', error);
      alert('建立失敗，請重試');
    }
  };

  // ========== 篩選與搜尋 ==========
  const getFilteredMaterials = () => {
    let filtered = materials.filter(m =>
      m.material_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.material_number.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filterStatus === 'low') {
      filtered = filtered.filter(m => m.current_quantity < m.initial_quantity * 0.2);
    } else if (filterStatus === 'out') {
      filtered = filtered.filter(m => m.current_quantity === 0);
    }

    return filtered;
  };

  const getFilteredLabels = () => {
    return labels.filter(l =>
      (l.product_name?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
      l.label_number.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  // ========== 計算使用率 ==========
  const getUsagePercentage = (initial: number, current: number) => {
    if (initial === 0) return 0;
    return Math.round(((initial - current) / initial) * 100);
  };

  const getStatusColor = (current: number, initial: number) => {
    const percentage = (current / initial) * 100;
    if (percentage === 0) return 'bg-red-100 text-red-800';
    if (percentage < 20) return 'bg-orange-100 text-orange-800';
    if (percentage < 50) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  // ========== 渲染 ==========
  return (
    <div className="p-6 bg-white rounded-lg shadow">
      {/* 標籤頁面 */}
      <div className="mb-6 flex gap-2 border-b">
        <button
          onClick={() => setActiveTab('materials')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'materials'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          包裝袋庫存
        </button>
        <button
          onClick={() => setActiveTab('labels')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'labels'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          標籤庫存
        </button>
        <button
          onClick={() => setActiveTab('label-usage')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'label-usage'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          標籤使用紀錄
        </button>
      </div>

      {/* 包裝袋庫存頁面 */}
      {activeTab === 'materials' && (
        <div>
          {mode === 'list' ? (
            <>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">包裝袋庫存管理</h2>
                <button
                  onClick={handleCreateMaterial}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  新增耗材
                </button>
              </div>

              <div className="mb-4 flex gap-4">
                <input
                  type="text"
                  placeholder="搜尋耗材名稱或編號..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded"
                />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                  className="px-3 py-2 border border-gray-300 rounded"
                >
                  <option value="all">全部</option>
                  <option value="low">庫存不足 (20%以下)</option>
                  <option value="out">庫存已盡</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-300">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-300 px-4 py-2 text-left">耗材編號</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">耗材名稱</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">規格</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">單位</th>
                      <th className="border border-gray-300 px-4 py-2 text-right">初始庫存</th>
                      <th className="border border-gray-300 px-4 py-2 text-right">目前庫存</th>
                      <th className="border border-gray-300 px-4 py-2 text-center">使用率</th>
                      <th className="border border-gray-300 px-4 py-2 text-center">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getFilteredMaterials().map(material => {
                      const usagePercentage = getUsagePercentage(material.initial_quantity, material.current_quantity);
                      const statusColor = getStatusColor(material.current_quantity, material.initial_quantity);
                      return (
                        <tr key={material.id} className="hover:bg-gray-50">
                          <td className="border border-gray-300 px-4 py-2">{material.material_number}</td>
                          <td className="border border-gray-300 px-4 py-2">{material.material_name}</td>
                          <td className="border border-gray-300 px-4 py-2">{material.specification}</td>
                          <td className="border border-gray-300 px-4 py-2">{material.unit}</td>
                          <td className="border border-gray-300 px-4 py-2 text-right">{material.initial_quantity}</td>
                          <td className={`border border-gray-300 px-4 py-2 text-right font-semibold ${statusColor}`}>
                            {material.current_quantity}
                          </td>
                          <td className="border border-gray-300 px-4 py-2 text-center">{usagePercentage}%</td>
                          <td className="border border-gray-300 px-4 py-2 text-center">
                            <button
                              onClick={() => {
                                setSelectedMaterial(material);
                                setMaterialFormData({
                                  material_name: material.material_name,
                                  specification: material.specification || '',
                                  unit: material.unit,
                                  initial_quantity: material.initial_quantity.toString(),
                                  notes: material.notes || '',
                                });
                                setMode('edit');
                              }}
                              className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 mr-2"
                            >
                              編輯
                            </button>
                            <button
                              onClick={() => handleDeleteMaterial(material.id)}
                              className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                            >
                              刪除
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="p-4 border border-gray-200 rounded">
              <h3 className="text-lg font-semibold mb-4">
                {selectedMaterial ? '編輯耗材' : '新增耗材'}
              </h3>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-1">耗材名稱 *</label>
                  <input
                    type="text"
                    name="material_name"
                    value={materialFormData.material_name}
                    onChange={handleMaterialFormChange}
                    placeholder="例：500g包裝袋"
                    className="w-full px-3 py-2 border border-gray-300 rounded"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">規格</label>
                  <input
                    type="text"
                    name="specification"
                    value={materialFormData.specification}
                    onChange={handleMaterialFormChange}
                    placeholder="例：20cm x 30cm"
                    className="w-full px-3 py-2 border border-gray-300 rounded"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">單位 *</label>
                  <input
                    type="text"
                    name="unit"
                    value={materialFormData.unit}
                    onChange={handleMaterialFormChange}
                    placeholder="例：個、包、箱"
                    className="w-full px-3 py-2 border border-gray-300 rounded"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">初始庫存 *</label>
                  <input
                    type="number"
                    name="initial_quantity"
                    value={materialFormData.initial_quantity}
                    onChange={handleMaterialFormChange}
                    placeholder="輸入數量"
                    className="w-full px-3 py-2 border border-gray-300 rounded"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">備註</label>
                <textarea
                  name="notes"
                  value={materialFormData.notes}
                  onChange={handleMaterialFormChange}
                  placeholder="其他說明"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                />
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleSaveMaterial}
                  className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  儲存
                </button>
                <button
                  onClick={() => setMode('list')}
                  className="px-6 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                >
                  取消
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 標籤庫存頁面 */}
      {activeTab === 'labels' && (
        <div>
          {mode === 'list' ? (
            <>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">標籤庫存管理</h2>
                <button
                  onClick={handleCreateLabel}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  新增標籤
                </button>
              </div>

              <div className="mb-4">
                <input
                  type="text"
                  placeholder="搜尋產品名稱或標籤編號..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-300">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-300 px-4 py-2 text-left">標籤編號</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">產品</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">規格</th>
                      <th className="border border-gray-300 px-4 py-2 text-right">初始庫存</th>
                      <th className="border border-gray-300 px-4 py-2 text-right">目前庫存</th>
                      <th className="border border-gray-300 px-4 py-2 text-center">使用率</th>
                      <th className="border border-gray-300 px-4 py-2 text-center">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getFilteredLabels().map(label => {
                      const usagePercentage = getUsagePercentage(label.initial_quantity, label.current_quantity);
                      const statusColor = getStatusColor(label.current_quantity, label.initial_quantity);
                      return (
                        <tr key={label.id} className="hover:bg-gray-50">
                          <td className="border border-gray-300 px-4 py-2">{label.label_number}</td>
                          <td className="border border-gray-300 px-4 py-2">{label.product_name}</td>
                          <td className="border border-gray-300 px-4 py-2">{label.specification}</td>
                          <td className="border border-gray-300 px-4 py-2 text-right">{label.initial_quantity}</td>
                          <td className={`border border-gray-300 px-4 py-2 text-right font-semibold ${statusColor}`}>
                            {label.current_quantity}
                          </td>
                          <td className="border border-gray-300 px-4 py-2 text-center">{usagePercentage}%</td>
                          <td className="border border-gray-300 px-4 py-2 text-center">
                            <button
                              onClick={() => {
                                setSelectedLabel(label);
                                setLabelFormData({
                                  product_id: label.product_id,
                                  specification: label.specification || '',
                                  initial_quantity: label.initial_quantity.toString(),
                                  notes: label.notes || '',
                                });
                                setMode('edit');
                              }}
                              className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 mr-2"
                            >
                              編輯
                            </button>
                            <button
                              onClick={() => handleDeleteLabel(label.id)}
                              className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                            >
                              刪除
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="p-4 border border-gray-200 rounded">
              <h3 className="text-lg font-semibold mb-4">
                {selectedLabel ? '編輯標籤' : '新增標籤'}
              </h3>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-1">產品 *</label>
                  <select
                    name="product_id"
                    value={labelFormData.product_id}
                    onChange={handleLabelFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded"
                  >
                    <option value="">-- 請選擇 --</option>
                    {products.map(product => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">規格</label>
                  <input
                    type="text"
                    name="specification"
                    value={labelFormData.specification}
                    onChange={handleLabelFormChange}
                    placeholder="例：A4, 10x10cm"
                    className="w-full px-3 py-2 border border-gray-300 rounded"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">初始庫存 *</label>
                  <input
                    type="number"
                    name="initial_quantity"
                    value={labelFormData.initial_quantity}
                    onChange={handleLabelFormChange}
                    placeholder="輸入數量"
                    className="w-full px-3 py-2 border border-gray-300 rounded"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">備註</label>
                <textarea
                  name="notes"
                  value={labelFormData.notes}
                  onChange={handleLabelFormChange}
                  placeholder="其他說明"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                />
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleSaveLabel}
                  className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  儲存
                </button>
                <button
                  onClick={() => setMode('list')}
                  className="px-6 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                >
                  取消
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 標籤使用紀錄頁面 */}
      {activeTab === 'label-usage' && (
        <div>
          <h2 className="text-2xl font-bold mb-6">標籤使用紀錄</h2>

          <div className="p-4 border border-gray-200 rounded mb-6 bg-gray-50">
            <h3 className="text-lg font-semibold mb-4">新增標籤使用紀錄</h3>
            
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium mb-1">標籤 *</label>
                <select
                  name="label_id"
                  value={labelUsageFormData.label_id}
                  onChange={(e) => setLabelUsageFormData({ ...labelUsageFormData, label_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                >
                  <option value="">-- 請選擇 --</option>
                  {labels.map(label => (
                    <option key={label.id} value={label.id}>
                      {label.product_name} (剩餘: {label.current_quantity})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">狀態 *</label>
                <select
                  name="status"
                  value={labelUsageFormData.status}
                  onChange={(e) => setLabelUsageFormData({ ...labelUsageFormData, status: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                >
                  <option value="picked">領取</option>
                  <option value="used">使用</option>
                  <option value="discarded">作廢</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">數量 *</label>
                <input
                  type="number"
                  name="quantity"
                  value={labelUsageFormData.quantity}
                  onChange={(e) => setLabelUsageFormData({ ...labelUsageFormData, quantity: e.target.value })}
                  placeholder="輸入數量"
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">操作人員 *</label>
                <input
                  type="text"
                  name="operator"
                  value={labelUsageFormData.operator}
                  onChange={(e) => setLabelUsageFormData({ ...labelUsageFormData, operator: e.target.value })}
                  placeholder="輸入人員名稱"
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">備註</label>
                <input
                  type="text"
                  name="notes"
                  value={labelUsageFormData.notes}
                  onChange={(e) => setLabelUsageFormData({ ...labelUsageFormData, notes: e.target.value })}
                  placeholder="作廢原因等說明"
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                />
              </div>
            </div>

            <button
              onClick={handleAddLabelUsage}
              className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              新增紀錄
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border border-gray-300 px-4 py-2 text-left">紀錄編號</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">標籤</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">狀態</th>
                  <th className="border border-gray-300 px-4 py-2 text-right">數量</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">操作日期</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">操作人員</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">備註</th>
                </tr>
              </thead>
              <tbody>
                {labelUsageRecords.map(record => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="border border-gray-300 px-4 py-2">{record.usage_number}</td>
                    <td className="border border-gray-300 px-4 py-2">{record.product_name}</td>
                    <td className="border border-gray-300 px-4 py-2">
                      <span className={`px-2 py-1 rounded text-sm ${
                        record.status === 'picked' ? 'bg-blue-100 text-blue-800' :
                        record.status === 'used' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {record.status === 'picked' ? '領取' : record.status === 'used' ? '使用' : '作廢'}
                      </span>
                    </td>
                    <td className="border border-gray-300 px-4 py-2 text-right">{record.quantity}</td>
                    <td className="border border-gray-300 px-4 py-2">{record.operation_date.split('T')[0]}</td>
                    <td className="border border-gray-300 px-4 py-2">{record.operator}</td>
                    <td className="border border-gray-300 px-4 py-2">{record.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default MaterialInventoryPage;
