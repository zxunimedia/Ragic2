'use client';

/**
 * 分裝紀錄模組 - React 組件代碼
 * 
 * 功能：
 * 1. 建立新的分裝紀錄
 * 2. 記錄投入的原料/半成品
 * 3. 自動扣除包裝袋與標籤庫存
 * 4. 完成後一鍵生成標籤
 */

import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';

interface PackagingRecord {
  id: string;
  record_number: string;
  record_date: string;
  supplier_id: string;
  supplier_name?: string;
  product_id: string;
  product_name?: string;
  packaging_staff: string;
  processing_method: string;
  quantity: number;
  unit: string;
  status: 'draft' | 'completed' | 'archived';
  notes?: string;
}

interface PackagingRecordItem {
  id: string;
  packaging_record_id: string;
  input_product_id: string;
  input_product_name?: string;
  quantity: number;
  unit: string;
  notes?: string;
}

interface PackagingMaterial {
  id: string;
  material_number: string;
  material_name: string;
  specification: string;
  unit: string;
  current_quantity: number;
}

interface LabelInventory {
  id: string;
  label_number: string;
  product_id: string;
  product_name?: string;
  specification: string;
  current_quantity: number;
}

interface Supplier {
  id: string;
  name: string;
  address?: string;
}

interface Product {
  id: string;
  code: string;
  name: string;
  unit: string;
  processing_method?: string;
}

export const PackagingRecordPage: React.FC = () => {
  // ========== 狀態管理 ==========
  const [mode, setMode] = useState<'list' | 'create' | 'edit' | 'view'>('list');
  const [records, setRecords] = useState<PackagingRecord[]>([]);
  const [currentRecord, setCurrentRecord] = useState<Partial<PackagingRecord> | null>(null);
  const [recordItems, setRecordItems] = useState<PackagingRecordItem[]>([]);
  
  // 表單資料
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [packagingMaterials, setPackagingMaterials] = useState<PackagingMaterial[]>([]);
  const [labelInventories, setLabelInventories] = useState<LabelInventory[]>([]);
  
  // 表單輸入
  const [formData, setFormData] = useState({
    supplier_id: '',
    product_id: '',
    packaging_staff: '',
    processing_method: '',
    quantity: '',
    unit: '',
    notes: '',
  });
  
  const [itemFormData, setItemFormData] = useState({
    input_product_id: '',
    quantity: '',
    unit: '',
    notes: '',
  });
  
  const [materialUsage, setMaterialUsage] = useState<{
    material_id: string;
    quantity: string;
  }[]>([]);
  
  const [labelUsage, setLabelUsage] = useState<{
    label_id: string;
    quantity: string;
  }[]>([]);

  // ========== 生命週期 ==========
  useEffect(() => {
    loadRecords();
    loadSuppliers();
    loadProducts();
    loadPackagingMaterials();
    loadLabelInventories();
  }, []);

  // ========== 資料載入函數 ==========
  const loadRecords = async () => {
    try {
      const { data, error } = await supabase
        .from('packaging_records')
        .select(`
          *,
          suppliers(name, address),
          products(code, name)
        `)
        .order('record_date', { ascending: false });
      
      if (error) throw error;
      
      const formattedData = data?.map((record: any) => ({
        ...record,
        supplier_name: record.suppliers?.name,
        product_name: record.products?.name,
      })) || [];
      
      setRecords(formattedData);
    } catch (error) {
      console.error('Error loading packaging records:', error);
    }
  };

  const loadSuppliers = async () => {
    try {
      const { data, error } = await supabase
        .from('suppliers')
        .select('id, name, address')
        .order('name');
      
      if (error) throw error;
      setSuppliers(data || []);
    } catch (error) {
      console.error('Error loading suppliers:', error);
    }
  };

  const loadProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('id, code, name, unit, processing_method')
        .order('name');
      
      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  const loadPackagingMaterials = async () => {
    try {
      const { data, error } = await supabase
        .from('packaging_materials')
        .select('id, material_number, material_name, specification, unit, current_quantity')
        .order('material_name');
      
      if (error) throw error;
      setPackagingMaterials(data || []);
    } catch (error) {
      console.error('Error loading packaging materials:', error);
    }
  };

  const loadLabelInventories = async () => {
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
        product_name: label.products?.name,
      })) || [];
      
      setLabelInventories(formattedData);
    } catch (error) {
      console.error('Error loading label inventories:', error);
    }
  };

  // ========== 表單操作 ==========
  const handleCreateNew = () => {
    setCurrentRecord({
      record_date: new Date().toISOString().split('T')[0],
      status: 'draft',
    });
    setRecordItems([]);
    setMaterialUsage([]);
    setLabelUsage([]);
    setFormData({
      supplier_id: '',
      product_id: '',
      packaging_staff: '',
      processing_method: '',
      quantity: '',
      unit: '',
      notes: '',
    });
    setMode('create');
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleItemFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setItemFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  // ========== 新增投入原料 ==========
  const handleAddItem = () => {
    if (!itemFormData.input_product_id || !itemFormData.quantity) {
      alert('請填寫所有必填欄位');
      return;
    }

    const product = products.find(p => p.id === itemFormData.input_product_id);
    
    const newItem: PackagingRecordItem = {
      id: `temp-${Date.now()}`,
      packaging_record_id: '',
      input_product_id: itemFormData.input_product_id,
      input_product_name: product?.name,
      quantity: parseFloat(itemFormData.quantity),
      unit: itemFormData.unit || product?.unit || '',
      notes: itemFormData.notes,
    };

    setRecordItems([...recordItems, newItem]);
    setItemFormData({
      input_product_id: '',
      quantity: '',
      unit: '',
      notes: '',
    });
  };

  const handleRemoveItem = (index: number) => {
    setRecordItems(recordItems.filter((_, i) => i !== index));
  };

  // ========== 新增耗材使用 ==========
  const handleAddMaterialUsage = (materialId: string) => {
    if (!materialId) return;
    
    if (!materialUsage.find(m => m.material_id === materialId)) {
      setMaterialUsage([...materialUsage, { material_id: materialId, quantity: '' }]);
    }
  };

  const handleRemoveMaterialUsage = (materialId: string) => {
    setMaterialUsage(materialUsage.filter(m => m.material_id !== materialId));
  };

  const handleMaterialQuantityChange = (materialId: string, quantity: string) => {
    setMaterialUsage(materialUsage.map(m =>
      m.material_id === materialId ? { ...m, quantity } : m
    ));
  };

  // ========== 新增標籤使用 ==========
  const handleAddLabelUsage = (labelId: string) => {
    if (!labelId) return;
    
    if (!labelUsage.find(l => l.label_id === labelId)) {
      setLabelUsage([...labelUsage, { label_id: labelId, quantity: '' }]);
    }
  };

  const handleRemoveLabelUsage = (labelId: string) => {
    setLabelUsage(labelUsage.filter(l => l.label_id !== labelId));
  };

  const handleLabelQuantityChange = (labelId: string, quantity: string) => {
    setLabelUsage(labelUsage.map(l =>
      l.label_id === labelId ? { ...l, quantity } : l
    ));
  };

  // ========== 儲存分裝紀錄 ==========
  const handleSaveRecord = async () => {
    if (!formData.supplier_id || !formData.product_id || !formData.packaging_staff || !formData.quantity) {
      alert('請填寫所有必填欄位');
      return;
    }

    if (recordItems.length === 0) {
      alert('請至少新增一筆投入原料');
      return;
    }

    try {
      // 生成分裝編號
      const today = new Date().toISOString().split('T')[0].replace(/-/g, '');
      const recordNumber = `PKG-${today}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

      // 1. 建立分裝紀錄
      const { data: recordData, error: recordError } = await supabase
        .from('packaging_records')
        .insert({
          record_number: recordNumber,
          record_date: currentRecord?.record_date || new Date().toISOString().split('T')[0],
          supplier_id: formData.supplier_id,
          product_id: formData.product_id,
          packaging_staff: formData.packaging_staff,
          processing_method: formData.processing_method,
          quantity: parseFloat(formData.quantity),
          unit: formData.unit,
          status: 'draft',
          notes: formData.notes,
        })
        .select()
        .single();

      if (recordError) throw recordError;
      const recordId = recordData.id;

      // 2. 新增分裝紀錄明細
      const itemsToInsert = recordItems.map(item => ({
        packaging_record_id: recordId,
        input_product_id: item.input_product_id,
        quantity: item.quantity,
        unit: item.unit,
        notes: item.notes,
      }));

      const { error: itemsError } = await supabase
        .from('packaging_record_items')
        .insert(itemsToInsert);

      if (itemsError) throw itemsError;

      // 3. 記錄耗材使用
      const materialUsageToInsert = materialUsage
        .filter(m => m.quantity)
        .map(m => ({
          packaging_record_id: recordId,
          material_id: m.material_id,
          usage_quantity: parseFloat(m.quantity),
          usage_date: new Date().toISOString(),
        }));

      if (materialUsageToInsert.length > 0) {
        const { error: materialError } = await supabase
          .from('packaging_material_usage')
          .insert(materialUsageToInsert);

        if (materialError) throw materialError;
      }

      // 4. 記錄標籤領取
      const labelUsageToInsert = labelUsage
        .filter(l => l.quantity)
        .map(l => ({
          usage_number: `LBL-USE-${Date.now()}-${Math.random().toString(36).substr(2, 3).toUpperCase()}`,
          label_id: l.label_id,
          packaging_record_id: recordId,
          status: 'picked',
          quantity: parseFloat(l.quantity),
          operation_date: new Date().toISOString(),
          operator: formData.packaging_staff,
        }));

      if (labelUsageToInsert.length > 0) {
        const { error: labelError } = await supabase
          .from('label_usage_records')
          .insert(labelUsageToInsert);

        if (labelError) throw labelError;
      }

      alert('分裝紀錄已成功建立！');
      setMode('list');
      loadRecords();
      loadPackagingMaterials();
      loadLabelInventories();
    } catch (error) {
      console.error('Error saving packaging record:', error);
      alert('儲存失敗，請重試');
    }
  };

  // ========== 生成標籤 ==========
  const handleGenerateLabels = async (recordId: string) => {
    try {
      // 這裡會呼叫標籤生成邏輯
      // 暫時顯示確認訊息
      alert(`已觸發標籤生成流程，紀錄ID: ${recordId}`);
      // TODO: 實現一鍵生成標籤功能
    } catch (error) {
      console.error('Error generating labels:', error);
      alert('生成標籤失敗，請重試');
    }
  };

  // ========== 渲染 ==========
  if (mode === 'list') {
    return (
      <div className="p-6 bg-white rounded-lg shadow">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">分裝紀錄管理</h2>
          <button
            onClick={handleCreateNew}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            新增分裝紀錄
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="border border-gray-300 px-4 py-2 text-left">分裝編號</th>
                <th className="border border-gray-300 px-4 py-2 text-left">日期</th>
                <th className="border border-gray-300 px-4 py-2 text-left">供應商</th>
                <th className="border border-gray-300 px-4 py-2 text-left">成品</th>
                <th className="border border-gray-300 px-4 py-2 text-left">包裝人員</th>
                <th className="border border-gray-300 px-4 py-2 text-left">數量</th>
                <th className="border border-gray-300 px-4 py-2 text-left">狀態</th>
                <th className="border border-gray-300 px-4 py-2 text-center">操作</th>
              </tr>
            </thead>
            <tbody>
              {records.map(record => (
                <tr key={record.id} className="hover:bg-gray-50">
                  <td className="border border-gray-300 px-4 py-2">{record.record_number}</td>
                  <td className="border border-gray-300 px-4 py-2">{record.record_date}</td>
                  <td className="border border-gray-300 px-4 py-2">{record.supplier_name}</td>
                  <td className="border border-gray-300 px-4 py-2">{record.product_name}</td>
                  <td className="border border-gray-300 px-4 py-2">{record.packaging_staff}</td>
                  <td className="border border-gray-300 px-4 py-2">{record.quantity} {record.unit}</td>
                  <td className="border border-gray-300 px-4 py-2">
                    <span className={`px-2 py-1 rounded text-sm ${
                      record.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {record.status === 'completed' ? '已完成' : '草稿'}
                    </span>
                  </td>
                  <td className="border border-gray-300 px-4 py-2 text-center">
                    <button
                      onClick={() => handleGenerateLabels(record.id)}
                      className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 mr-2"
                    >
                      生成標籤
                    </button>
                    <button
                      className="px-3 py-1 bg-gray-600 text-white text-sm rounded hover:bg-gray-700"
                    >
                      檢視
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (mode === 'create') {
    return (
      <div className="p-6 bg-white rounded-lg shadow">
        <h2 className="text-2xl font-bold mb-6">新增分裝紀錄</h2>

        {/* 基本資訊區塊 */}
        <div className="grid grid-cols-2 gap-4 mb-6 p-4 border border-gray-200 rounded">
          <div>
            <label className="block text-sm font-medium mb-1">分裝日期 *</label>
            <input
              type="date"
              value={currentRecord?.record_date || ''}
              onChange={(e) => setCurrentRecord({ ...currentRecord, record_date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">供應商 *</label>
            <select
              name="supplier_id"
              value={formData.supplier_id}
              onChange={handleFormChange}
              className="w-full px-3 py-2 border border-gray-300 rounded"
            >
              <option value="">-- 請選擇 --</option>
              {suppliers.map(supplier => (
                <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">成品 *</label>
            <select
              name="product_id"
              value={formData.product_id}
              onChange={handleFormChange}
              className="w-full px-3 py-2 border border-gray-300 rounded"
            >
              <option value="">-- 請選擇 --</option>
              {products.map(product => (
                <option key={product.id} value={product.id}>{product.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">包裝人員 *</label>
            <input
              type="text"
              name="packaging_staff"
              value={formData.packaging_staff}
              onChange={handleFormChange}
              placeholder="輸入包裝人員名稱"
              className="w-full px-3 py-2 border border-gray-300 rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">產品處理方式</label>
            <input
              type="text"
              name="processing_method"
              value={formData.processing_method}
              onChange={handleFormChange}
              placeholder="例：冷凍、冷藏、常溫"
              className="w-full px-3 py-2 border border-gray-300 rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">分裝數量 *</label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleFormChange}
              placeholder="輸入數量"
              className="w-full px-3 py-2 border border-gray-300 rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">單位 *</label>
            <input
              type="text"
              name="unit"
              value={formData.unit}
              onChange={handleFormChange}
              placeholder="例：盒、包、個"
              className="w-full px-3 py-2 border border-gray-300 rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">備註</label>
            <input
              type="text"
              name="notes"
              value={formData.notes}
              onChange={handleFormChange}
              placeholder="其他說明"
              className="w-full px-3 py-2 border border-gray-300 rounded"
            />
          </div>
        </div>

        {/* 投入原料區塊 */}
        <div className="mb-6 p-4 border border-gray-200 rounded">
          <h3 className="text-lg font-semibold mb-4">投入原料/半成品</h3>
          
          <div className="grid grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-1">原料/半成品 *</label>
              <select
                name="input_product_id"
                value={itemFormData.input_product_id}
                onChange={handleItemFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded"
              >
                <option value="">-- 請選擇 --</option>
                {products.map(product => (
                  <option key={product.id} value={product.id}>{product.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">數量 *</label>
              <input
                type="number"
                name="quantity"
                value={itemFormData.quantity}
                onChange={handleItemFormChange}
                placeholder="輸入數量"
                className="w-full px-3 py-2 border border-gray-300 rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">單位</label>
              <input
                type="text"
                name="unit"
                value={itemFormData.unit}
                onChange={handleItemFormChange}
                placeholder="單位"
                className="w-full px-3 py-2 border border-gray-300 rounded"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={handleAddItem}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                新增
              </button>
            </div>
          </div>

          {recordItems.length > 0 && (
            <table className="w-full border-collapse border border-gray-300">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border border-gray-300 px-4 py-2 text-left">原料/半成品</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">數量</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">單位</th>
                  <th className="border border-gray-300 px-4 py-2 text-center">操作</th>
                </tr>
              </thead>
              <tbody>
                {recordItems.map((item, index) => (
                  <tr key={index}>
                    <td className="border border-gray-300 px-4 py-2">{item.input_product_name}</td>
                    <td className="border border-gray-300 px-4 py-2">{item.quantity}</td>
                    <td className="border border-gray-300 px-4 py-2">{item.unit}</td>
                    <td className="border border-gray-300 px-4 py-2 text-center">
                      <button
                        onClick={() => handleRemoveItem(index)}
                        className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                      >
                        刪除
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* 耗材使用區塊 */}
        <div className="mb-6 p-4 border border-gray-200 rounded">
          <h3 className="text-lg font-semibold mb-4">包裝袋使用</h3>
          
          <div className="mb-4">
            <select
              onChange={(e) => handleAddMaterialUsage(e.target.value)}
              value=""
              className="w-full px-3 py-2 border border-gray-300 rounded"
            >
              <option value="">-- 選擇包裝袋 --</option>
              {packagingMaterials.map(material => (
                <option key={material.id} value={material.id}>
                  {material.material_name} (剩餘: {material.current_quantity} {material.unit})
                </option>
              ))}
            </select>
          </div>

          {materialUsage.length > 0 && (
            <table className="w-full border-collapse border border-gray-300">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border border-gray-300 px-4 py-2 text-left">包裝袋</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">使用數量</th>
                  <th className="border border-gray-300 px-4 py-2 text-center">操作</th>
                </tr>
              </thead>
              <tbody>
                {materialUsage.map((usage) => {
                  const material = packagingMaterials.find(m => m.id === usage.material_id);
                  return (
                    <tr key={usage.material_id}>
                      <td className="border border-gray-300 px-4 py-2">{material?.material_name}</td>
                      <td className="border border-gray-300 px-4 py-2">
                        <input
                          type="number"
                          value={usage.quantity}
                          onChange={(e) => handleMaterialQuantityChange(usage.material_id, e.target.value)}
                          placeholder="輸入數量"
                          className="w-full px-3 py-2 border border-gray-300 rounded"
                        />
                      </td>
                      <td className="border border-gray-300 px-4 py-2 text-center">
                        <button
                          onClick={() => handleRemoveMaterialUsage(usage.material_id)}
                          className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                        >
                          移除
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* 標籤使用區塊 */}
        <div className="mb-6 p-4 border border-gray-200 rounded">
          <h3 className="text-lg font-semibold mb-4">標籤領取</h3>
          
          <div className="mb-4">
            <select
              onChange={(e) => handleAddLabelUsage(e.target.value)}
              value=""
              className="w-full px-3 py-2 border border-gray-300 rounded"
            >
              <option value="">-- 選擇標籤 --</option>
              {labelInventories.map(label => (
                <option key={label.id} value={label.id}>
                  {label.product_name} (剩餘: {label.current_quantity} 張)
                </option>
              ))}
            </select>
          </div>

          {labelUsage.length > 0 && (
            <table className="w-full border-collapse border border-gray-300">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border border-gray-300 px-4 py-2 text-left">標籤</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">領取數量</th>
                  <th className="border border-gray-300 px-4 py-2 text-center">操作</th>
                </tr>
              </thead>
              <tbody>
                {labelUsage.map((usage) => {
                  const label = labelInventories.find(l => l.id === usage.label_id);
                  return (
                    <tr key={usage.label_id}>
                      <td className="border border-gray-300 px-4 py-2">{label?.product_name}</td>
                      <td className="border border-gray-300 px-4 py-2">
                        <input
                          type="number"
                          value={usage.quantity}
                          onChange={(e) => handleLabelQuantityChange(usage.label_id, e.target.value)}
                          placeholder="輸入數量"
                          className="w-full px-3 py-2 border border-gray-300 rounded"
                        />
                      </td>
                      <td className="border border-gray-300 px-4 py-2 text-center">
                        <button
                          onClick={() => handleRemoveLabelUsage(usage.label_id)}
                          className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                        >
                          移除
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* 操作按鈕 */}
        <div className="flex gap-4">
          <button
            onClick={handleSaveRecord}
            className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            儲存分裝紀錄
          </button>
          <button
            onClick={() => setMode('list')}
            className="px-6 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            取消
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default PackagingRecordPage;
