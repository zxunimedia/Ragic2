import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface Equipment {
  id?: string;
  name: string;
  code: string;
  category: string;
  status: string;
  location: string;
  purchase_date: string;
  purchase_cost: number;
  assigned_to: string;
  notes: string;
  storage_location?: string;
  custodian?: string;
  purchase_amount?: number;
  depreciation_years?: number;
  current_value?: number;
  can_dispose?: boolean;
  accounting_subject?: string;
  unit?: string;
  quantity?: number;
  retention_period?: number;
  inventory_status?: string;
}

interface EquipmentTransfer {
  id?: string;
  equipment_id: string;
  transfer_date: string;
  from_location: string;
  to_location: string;
  from_custodian: string;
  to_custodian: string;
  reason: string;
  created_at?: string;
}

interface EquipmentInventory {
  id?: string;
  equipment_id: string;
  inventory_date: string;
  status: string;
  inspector: string;
  notes: string;
  created_at?: string;
}

const EQUIPMENT_STATUSES = ['正常', '維修', '報廢'];
const ACCOUNTING_SUBJECTS = ['事務設備', '辦公設備', '機械設備', '電腦設備', '通訊設備', '運輸設備', '其他設備'];
const EQUIPMENT_UNITS = ['個', '台', '組', '套', '件', '張', '把', '支'];
const INVENTORY_CHECK_STATUSES = ['已盘點', '未盘點'];
const EQUIPMENT_CATEGORIES = ['設備', '物品', '文件'];
const INVENTORY_STATUSES = ['正常', '遺失', '損壞'];

// 計算現值 (直線折舊法)
const calculateCurrentValue = (purchaseAmount: number | undefined, purchaseDate: string | undefined, depreciationYears: number = 5, category: string): { value: number; canDispose: boolean } | null => {
  if (category === '文件') return null;
  if (!purchaseAmount || !purchaseDate) return null;
  const years = (new Date().getTime() - new Date(purchaseDate).getTime()) / (365.25 * 24 * 60 * 60 * 1000);
  const annualDepreciation = purchaseAmount / depreciationYears;
  const currentValue = Math.max(0, purchaseAmount - (annualDepreciation * years));
  return { value: Math.round(currentValue), canDispose: currentValue <= 0 };
};

// Equipment Page (設備物品管理)
export function EquipmentPage() {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Equipment | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [activeTab, setActiveTab] = useState<'details' | 'transfers' | 'inventories'>('details');
  
  // Transfer records
  const [transfers, setTransfers] = useState<EquipmentTransfer[]>([]);
  const [showTransferForm, setShowTransferForm] = useState(false);
  const [editingTransfer, setEditingTransfer] = useState<EquipmentTransfer | null>(null);
  const emptyTransfer: EquipmentTransfer = { equipment_id: '', transfer_date: new Date().toISOString().split('T')[0], from_location: '', to_location: '', from_custodian: '', to_custodian: '', reason: '' };
  const [transferForm, setTransferForm] = useState<EquipmentTransfer>(emptyTransfer);
  
  // Inventory records
  const [inventories, setInventories] = useState<EquipmentInventory[]>([]);
  const [showInventoryForm, setShowInventoryForm] = useState(false);
  const [editingInventory, setEditingInventory] = useState<EquipmentInventory | null>(null);
  const emptyInventory: EquipmentInventory = { equipment_id: '', inventory_date: new Date().toISOString().split('T')[0], status: '正常', inspector: '', notes: '' };
  const [inventoryForm, setInventoryForm] = useState<EquipmentInventory>(emptyInventory);

  const emptyEquip: Equipment = { name: '', code: '', category: '設備', status: '正常', location: '', purchase_date: '', purchase_cost: 0, assigned_to: '', notes: '', storage_location: '', custodian: '', purchase_amount: 0, depreciation_years: 5, accounting_subject: '', unit: '個', quantity: 1, retention_period: 5, inventory_status: '未盘點' };
  const [form, setForm] = useState<Equipment>(emptyEquip);

  useEffect(() => { loadEquipment(); loadTransfers(); loadInventories(); }, []);

  const loadEquipment = async () => { const { data } = await supabase.from('equipment').select('*').order('name'); setEquipment(data || []); };
  const loadTransfers = async () => { const { data } = await supabase.from('equipment_transfers').select('*').order('transfer_date', { ascending: false }); setTransfers(data || []); };
  const loadInventories = async () => { const { data } = await supabase.from('equipment_inventories').select('*').order('inventory_date', { ascending: false }); setInventories(data || []); };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // 計算現值和可報廢狀態
      const cv = calculateCurrentValue(form.purchase_amount, form.purchase_date, form.depreciation_years || 5, form.category);
      const submitData = { ...form, current_value: cv?.value, can_dispose: cv?.canDispose };
      
      if (editing?.id) await supabase.from('equipment').update(submitData).eq('id', editing.id);
      else await supabase.from('equipment').insert(submitData);
      setShowForm(false); setForm(emptyEquip); setEditing(null); loadEquipment();
    } finally { setLoading(false); }
  };

  const handleTransferSubmit = async () => {
    setLoading(true);
    try {
      if (editingTransfer?.id) await supabase.from('equipment_transfers').update(transferForm).eq('id', editingTransfer.id);
      else await supabase.from('equipment_transfers').insert(transferForm);
      
      // Update equipment location and custodian
      if (transferForm.equipment_id) {
        await supabase.from('equipment').update({ 
          storage_location: transferForm.to_location, 
          custodian: transferForm.to_custodian 
        }).eq('id', transferForm.equipment_id);
      }
      
      setShowTransferForm(false); setTransferForm(emptyTransfer); setEditingTransfer(null); loadTransfers(); loadEquipment();
    } finally { setLoading(false); }
  };

  const handleInventorySubmit = async () => {
    setLoading(true);
    try {
      if (editingInventory?.id) await supabase.from('equipment_inventories').update(inventoryForm).eq('id', editingInventory.id);
      else await supabase.from('equipment_inventories').insert(inventoryForm);
      setShowInventoryForm(false); setInventoryForm(emptyInventory); setEditingInventory(null); loadInventories();
    } finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => { if (confirm('確定刪除？')) { await supabase.from('equipment').delete().eq('id', id); setSelectedEquipment(null); loadEquipment(); } };
  const handleDeleteTransfer = async (id: string) => { if (confirm('確定刪除？')) { await supabase.from('equipment_transfers').delete().eq('id', id); loadTransfers(); } };
  const handleDeleteInventory = async (id: string) => { if (confirm('確定刪除？')) { await supabase.from('equipment_inventories').delete().eq('id', id); loadInventories(); } };

  const filtered = equipment.filter(e => 
    ((e.name || '').includes(search) || (e.code || '').includes(search)) &&
    (!categoryFilter || e.category === categoryFilter)
  );

  // Transfer Form
  if (showTransferForm) return (
    <div className="p-6"><div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editingTransfer ? '編輯調撥紀錄' : '新增調撥紀錄'}</h2>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="col-span-2"><label className="block font-medium mb-1">設備/物品 *</label><select value={transferForm.equipment_id} onChange={e => setTransferForm({...transferForm, equipment_id: e.target.value})} className="w-full border rounded px-3 py-2"><option value="">請選擇</option>{equipment.map(e => <option key={e.id} value={e.id}>{e.name} ({e.code})</option>)}</select></div>
        <div><label className="block font-medium mb-1">調撥日期</label><input type="date" value={transferForm.transfer_date} onChange={e => setTransferForm({...transferForm, transfer_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">原因</label><input type="text" value={transferForm.reason} onChange={e => setTransferForm({...transferForm, reason: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">原地點</label><input type="text" value={transferForm.from_location} onChange={e => setTransferForm({...transferForm, from_location: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">目的地點</label><input type="text" value={transferForm.to_location} onChange={e => setTransferForm({...transferForm, to_location: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">原保管人</label><input type="text" value={transferForm.from_custodian} onChange={e => setTransferForm({...transferForm, from_custodian: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">新保管人</label><input type="text" value={transferForm.to_custodian} onChange={e => setTransferForm({...transferForm, to_custodian: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowTransferForm(false); setTransferForm(emptyTransfer); setEditingTransfer(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleTransferSubmit} disabled={loading || !transferForm.equipment_id} className="px-6 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  // Inventory Form
  if (showInventoryForm) return (
    <div className="p-6"><div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editingInventory ? '編輯盤點紀錄' : '新增盤點紀錄'}</h2>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="col-span-2"><label className="block font-medium mb-1">設備/物品 *</label><select value={inventoryForm.equipment_id} onChange={e => setInventoryForm({...inventoryForm, equipment_id: e.target.value})} className="w-full border rounded px-3 py-2"><option value="">請選擇</option>{equipment.map(e => <option key={e.id} value={e.id}>{e.name} ({e.code})</option>)}</select></div>
        <div><label className="block font-medium mb-1">盤點日期</label><input type="date" value={inventoryForm.inventory_date} onChange={e => setInventoryForm({...inventoryForm, inventory_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">狀態</label><select value={inventoryForm.status} onChange={e => setInventoryForm({...inventoryForm, status: e.target.value})} className="w-full border rounded px-3 py-2">{INVENTORY_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
        <div><label className="block font-medium mb-1">盤點人員</label><input type="text" value={inventoryForm.inspector} onChange={e => setInventoryForm({...inventoryForm, inspector: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div className="col-span-2"><label className="block font-medium mb-1">備註</label><textarea value={inventoryForm.notes} onChange={e => setInventoryForm({...inventoryForm, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} /></div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowInventoryForm(false); setInventoryForm(emptyInventory); setEditingInventory(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleInventorySubmit} disabled={loading || !inventoryForm.equipment_id} className="px-6 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  // Equipment Form
  if (showForm) return (
    <div className="p-6"><div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯設備/物品' : '新增設備/物品'}</h2>
      <div className="grid grid-cols-3 gap-4 text-sm">
        <div><label className="block font-medium mb-1">名稱 *</label><input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">編號 *</label><input type="text" value={form.code} onChange={e => setForm({...form, code: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">類別</label><select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full border rounded px-3 py-2">{EQUIPMENT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
        <div><label className="block font-medium mb-1">會計科目</label><select value={form.accounting_subject || ''} onChange={e => setForm({...form, accounting_subject: e.target.value})} className="w-full border rounded px-3 py-2"><option value="">請選擇</option>{ACCOUNTING_SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
        <div><label className="block font-medium mb-1">單位</label><select value={form.unit || '個'} onChange={e => setForm({...form, unit: e.target.value})} className="w-full border rounded px-3 py-2">{EQUIPMENT_UNITS.map(u => <option key={u} value={u}>{u}</option>)}</select></div>
        <div><label className="block font-medium mb-1">數量</label><input type="number" value={form.quantity || 1} onChange={e => setForm({...form, quantity: parseInt(e.target.value) || 1})} className="w-full border rounded px-3 py-2" min="1" /></div>
        <div><label className="block font-medium mb-1">狀態</label><select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="w-full border rounded px-3 py-2">{EQUIPMENT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
        <div><label className="block font-medium mb-1">盤點狀態</label><select value={form.inventory_status || '未盘點'} onChange={e => setForm({...form, inventory_status: e.target.value})} className="w-full border rounded px-3 py-2">{INVENTORY_CHECK_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
        <div><label className="block font-medium mb-1">保管年限(年)</label><input type="number" value={form.retention_period || 5} onChange={e => setForm({...form, retention_period: parseInt(e.target.value) || 5})} className="w-full border rounded px-3 py-2" min="1" /></div>
        <div><label className="block font-medium mb-1">庫存地點</label><input type="text" value={form.storage_location || ''} onChange={e => setForm({...form, storage_location: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">保管人</label><input type="text" value={form.custodian || ''} onChange={e => setForm({...form, custodian: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">購入日期</label><input type="date" value={form.purchase_date} onChange={e => setForm({...form, purchase_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">購入金額</label><input type="number" value={form.purchase_amount || 0} onChange={e => setForm({...form, purchase_amount: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">折舊年限</label><select value={form.depreciation_years || 5} onChange={e => setForm({...form, depreciation_years: parseInt(e.target.value)})} className="w-full border rounded px-3 py-2"><option value={5}>5年</option><option value={10}>10年</option></select></div>
        <div className="col-span-3"><label className="block font-medium mb-1">備註</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} /></div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyEquip); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading || !form.name || !form.code} className="px-6 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  // Equipment Detail
  if (selectedEquipment) {
    const equipTransfers = transfers.filter(t => t.equipment_id === selectedEquipment.id);
    const equipInventories = inventories.filter(i => i.equipment_id === selectedEquipment.id);
    const cv = calculateCurrentValue(selectedEquipment.purchase_amount, selectedEquipment.purchase_date, selectedEquipment.depreciation_years || 5, selectedEquipment.category);
    
    return (
      <div className="p-6">
        <button onClick={() => setSelectedEquipment(null)} className="mb-4 text-gray-600 hover:text-gray-800 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>返回
        </button>
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold">{selectedEquipment.name}</h2>
              <p className="text-gray-600">{selectedEquipment.code} | {selectedEquipment.category}</p>
              <span className={`inline-block mt-2 px-3 py-1 rounded text-sm ${selectedEquipment.status === '正常' ? 'bg-green-100 text-green-800' : selectedEquipment.status === '報廢' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>{selectedEquipment.status}</span>
              <span className={`inline-block mt-2 ml-2 px-3 py-1 rounded text-sm ${selectedEquipment.inventory_status === '已盘點' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100'}`}>{selectedEquipment.inventory_status || '未盘點'}</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { setForm(selectedEquipment); setEditing(selectedEquipment); setShowForm(true); setSelectedEquipment(null); }} className="px-4 py-2 bg-blue-600 text-white rounded">編輯</button>
              <button onClick={() => handleDelete(selectedEquipment.id!)} className="px-4 py-2 bg-red-600 text-white rounded">刪除</button>
            </div>
          </div>
          
          {/* Tabs */}
          <div className="flex gap-4 border-b mb-4">
            <button onClick={() => setActiveTab('details')} className={`px-4 py-2 font-medium ${activeTab === 'details' ? 'border-b-2 border-emerald-600 text-emerald-600' : 'text-gray-600'}`}>詳細資料</button>
            <button onClick={() => setActiveTab('transfers')} className={`px-4 py-2 font-medium ${activeTab === 'transfers' ? 'border-b-2 border-emerald-600 text-emerald-600' : 'text-gray-600'}`}>調撥紀錄 ({equipTransfers.length})</button>
            <button onClick={() => setActiveTab('inventories')} className={`px-4 py-2 font-medium ${activeTab === 'inventories' ? 'border-b-2 border-emerald-600 text-emerald-600' : 'text-gray-600'}`}>盤點紀錄 ({equipInventories.length})</button>
          </div>
          
          {/* Details Tab */}
          {activeTab === 'details' && (
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div><span className="text-gray-500">會計科目：</span>{selectedEquipment.accounting_subject || '-'}</div>
              <div><span className="text-gray-500">數量：</span>{selectedEquipment.quantity || 1} {selectedEquipment.unit || '個'}</div>
              <div><span className="text-gray-500">保管年限：</span>{selectedEquipment.retention_period || 5}年</div>
              <div><span className="text-gray-500">庫存地點：</span>{selectedEquipment.storage_location || '-'}</div>
              <div><span className="text-gray-500">保管人：</span>{selectedEquipment.custodian || '-'}</div>
              <div><span className="text-gray-500">購入日期：</span>{selectedEquipment.purchase_date || '-'}</div>
              <div><span className="text-gray-500">購入金額：</span>${selectedEquipment.purchase_amount?.toLocaleString() || 0}</div>
              <div><span className="text-gray-500">折舊年限：</span>{selectedEquipment.depreciation_years || 5}年</div>
              {cv && <div><span className="text-gray-500">現值：</span><span className={cv.canDispose ? 'text-red-600 font-bold' : ''}>${cv.value.toLocaleString()}{cv.canDispose && ' (可報廢)'}</span></div>}
              <div className="col-span-3"><span className="text-gray-500">備註：</span>{selectedEquipment.notes || '-'}</div>
            </div>
          )}
          
          {/* Transfers Tab */}
          {activeTab === 'transfers' && (
            <div>
              <div className="flex justify-end mb-4">
                <button onClick={() => { setTransferForm({...emptyTransfer, equipment_id: selectedEquipment.id!}); setShowTransferForm(true); }} className="px-4 py-2 bg-emerald-600 text-white rounded text-sm">+ 新增調撥</button>
              </div>
              {equipTransfers.length > 0 ? (
                <table className="w-full text-sm"><thead className="bg-gray-100"><tr>
                  <th className="px-3 py-2 text-left">日期</th><th className="px-3 py-2 text-left">原地點</th><th className="px-3 py-2 text-left">目的地點</th><th className="px-3 py-2 text-left">原保管人</th><th className="px-3 py-2 text-left">新保管人</th><th className="px-3 py-2 text-left">原因</th><th className="px-3 py-2">操作</th>
                </tr></thead><tbody>
                  {equipTransfers.map(t => (
                    <tr key={t.id} className="border-t">
                      <td className="px-3 py-2">{t.transfer_date}</td>
                      <td className="px-3 py-2">{t.from_location}</td>
                      <td className="px-3 py-2">{t.to_location}</td>
                      <td className="px-3 py-2">{t.from_custodian}</td>
                      <td className="px-3 py-2">{t.to_custodian}</td>
                      <td className="px-3 py-2">{t.reason}</td>
                      <td className="px-3 py-2 text-center"><button onClick={() => handleDeleteTransfer(t.id!)} className="text-red-600 hover:underline">刪除</button></td>
                    </tr>
                  ))}
                </tbody></table>
              ) : <p className="text-gray-500">尚無調撥紀錄</p>}
            </div>
          )}
          
          {/* Inventories Tab */}
          {activeTab === 'inventories' && (
            <div>
              <div className="flex justify-end mb-4">
                <button onClick={() => { setInventoryForm({...emptyInventory, equipment_id: selectedEquipment.id!}); setShowInventoryForm(true); }} className="px-4 py-2 bg-emerald-600 text-white rounded text-sm">+ 新增盤點</button>
              </div>
              {equipInventories.length > 0 ? (
                <table className="w-full text-sm"><thead className="bg-gray-100"><tr>
                  <th className="px-3 py-2 text-left">日期</th><th className="px-3 py-2 text-left">狀態</th><th className="px-3 py-2 text-left">盤點人員</th><th className="px-3 py-2 text-left">備註</th><th className="px-3 py-2">操作</th>
                </tr></thead><tbody>
                  {equipInventories.map(i => (
                    <tr key={i.id} className="border-t">
                      <td className="px-3 py-2">{i.inventory_date}</td>
                      <td className="px-3 py-2"><span className={`px-2 py-0.5 rounded text-xs ${i.status === '正常' ? 'bg-green-100 text-green-800' : i.status === '遺失' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>{i.status}</span></td>
                      <td className="px-3 py-2">{i.inspector}</td>
                      <td className="px-3 py-2">{i.notes || '-'}</td>
                      <td className="px-3 py-2 text-center"><button onClick={() => handleDeleteInventory(i.id!)} className="text-red-600 hover:underline">刪除</button></td>
                    </tr>
                  ))}
                </tbody></table>
              ) : <p className="text-gray-500">尚無盤點紀錄</p>}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Main List View
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-4">
          <input type="text" placeholder="搜尋名稱/編號..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="border rounded-lg px-4 py-2">
            <option value="">全部類別</option>
            {EQUIPMENT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg">+ 新增</button>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className="bg-gray-100"><tr>
          <th className="px-4 py-3 text-left">編號</th><th className="px-4 py-3 text-left">名稱</th><th className="px-4 py-3 text-left">會計科目</th><th className="px-4 py-3 text-left">數量</th><th className="px-4 py-3 text-left">狀態</th><th className="px-4 py-3 text-left">盤點狀態</th><th className="px-4 py-3 text-left">保管人</th><th className="px-4 py-3 text-left">現值</th><th className="px-4 py-3">操作</th>
        </tr></thead><tbody>
          {filtered.map(e => {
            const cv = calculateCurrentValue(e.purchase_amount, e.purchase_date, e.depreciation_years || 5, e.category);
            return (
              <tr key={e.id} className="border-t hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedEquipment(e)}>
                <td className="px-4 py-3">{e.code}</td>
                <td className="px-4 py-3">{e.name}</td>
                <td className="px-4 py-3">{e.accounting_subject || '-'}</td>
                <td className="px-4 py-3">{e.quantity || 1} {e.unit || '個'}</td>
                <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs ${e.status === '正常' ? 'bg-green-100 text-green-800' : e.status === '報廢' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>{e.status}</span></td>
                <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs ${e.inventory_status === '已盘點' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>{e.inventory_status || '未盘點'}</span></td>
                <td className="px-4 py-3">{e.custodian || '-'}</td>
                <td className="px-4 py-3">{cv ? <span className={cv.canDispose ? 'text-red-600 font-bold' : ''}>${cv.value.toLocaleString()}{cv.canDispose && ' (可報廢)'}</span> : '-'}</td>
                <td className="px-4 py-3 text-center space-x-2">
                  <button onClick={(e) => { e.stopPropagation(); setForm(equipment.find(eq => eq.id === e.currentTarget.dataset.id)!); setEditing(equipment.find(eq => eq.id === e.currentTarget.dataset.id)!); setShowForm(true); }} data-id={e.id} className="text-blue-600 hover:underline">編輯</button>
                  <button onClick={(e) => { e.stopPropagation(); handleDelete(e.currentTarget.dataset.id!); }} data-id={e.id} className="text-red-600 hover:underline">刪除</button>
                </td>
              </tr>
            );
          })}
          {filtered.length === 0 && <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">尚無設備/物品</td></tr>}
        </tbody></table>
      </div>
    </div>
  );
}

// Documents Page (重要文件管理) - 重用 Equipment 表但 category='文件'
export function DocumentsPage() {
  const [documents, setDocuments] = useState<Equipment[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Equipment | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const emptyDoc: Equipment = { name: '', code: '', category: '文件', status: '正常', location: '', purchase_date: '', purchase_cost: 0, assigned_to: '', notes: '', storage_location: '', custodian: '', unit: '件', quantity: 1 };
  const [form, setForm] = useState<Equipment>(emptyDoc);

  useEffect(() => { loadDocuments(); }, []);

  const loadDocuments = async () => { const { data } = await supabase.from('equipment').select('*').eq('category', '文件').order('name'); setDocuments(data || []); };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const submitData = { ...form, category: '文件' };
      if (editing?.id) await supabase.from('equipment').update(submitData).eq('id', editing.id);
      else await supabase.from('equipment').insert(submitData);
      setShowForm(false); setForm(emptyDoc); setEditing(null); loadDocuments();
    } finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => { if (confirm('確定刪除？')) { await supabase.from('equipment').delete().eq('id', id); loadDocuments(); } };

  const filtered = documents.filter(d => (d.name || '').includes(search) || (d.code || '').includes(search));

  if (showForm) return (
    <div className="p-6"><div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯文件' : '新增文件'}</h2>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div><label className="block font-medium mb-1">文件名稱 *</label><input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">編號 *</label><input type="text" value={form.code} onChange={e => setForm({...form, code: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">單位</label><select value={form.unit || '件'} onChange={e => setForm({...form, unit: e.target.value})} className="w-full border rounded px-3 py-2"><option value="件">件</option><option value="張">張</option><option value="本">本</option><option value="份">份</option><option value="套">套</option></select></div>
        <div><label className="block font-medium mb-1">數量</label><input type="number" value={form.quantity || 1} onChange={e => setForm({...form, quantity: parseInt(e.target.value) || 1})} className="w-full border rounded px-3 py-2" min="1" /></div>
        <div><label className="block font-medium mb-1">存放位置</label><input type="text" value={form.storage_location || ''} onChange={e => setForm({...form, storage_location: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">保管人</label><input type="text" value={form.custodian || ''} onChange={e => setForm({...form, custodian: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div className="col-span-2"><label className="block font-medium mb-1">備註</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} /></div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyDoc); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading || !form.name || !form.code} className="px-6 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <input type="text" placeholder="搜尋文件名稱/編號..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg">+ 新增文件</button>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className="bg-gray-100"><tr>
          <th className="px-4 py-3 text-left">編號</th><th className="px-4 py-3 text-left">文件名稱</th><th className="px-4 py-3 text-left">數量</th><th className="px-4 py-3 text-left">存放位置</th><th className="px-4 py-3 text-left">保管人</th><th className="px-4 py-3 text-left">備註</th><th className="px-4 py-3">操作</th>
        </tr></thead><tbody>
          {filtered.map(d => (
            <tr key={d.id} className="border-t hover:bg-gray-50">
              <td className="px-4 py-3">{d.code}</td>
              <td className="px-4 py-3">{d.name}</td>
              <td className="px-4 py-3">{d.quantity || 1} {d.unit || '件'}</td>
              <td className="px-4 py-3">{d.storage_location || '-'}</td>
              <td className="px-4 py-3">{d.custodian || '-'}</td>
              <td className="px-4 py-3">{d.notes || '-'}</td>
              <td className="px-4 py-3 text-center space-x-2">
                <button onClick={() => { setForm(d); setEditing(d); setShowForm(true); }} className="text-blue-600 hover:underline">編輯</button>
                <button onClick={() => handleDelete(d.id!)} className="text-red-600 hover:underline">刪除</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">尚無文件</td></tr>}
        </tbody></table>
      </div>
    </div>
  );
}
// Vehicle Maintenance Records (车辆维护记录 - 整合保养/维修/清洗/检验)
interface Vehicle {
  id: string;
  license_plate: string;
  model: string;
}

interface VehicleMaintenanceRecord {
  id?: string;
  record_date: string;
  vehicle_id: string;
  record_type: string;
  description: string;
  cost: number;
  personnel: string;
  next_due_date: string;
  notes: string;
  unit?: string;
  created_at?: string;
}

const VEHICLE_RECORD_TYPES = ['保養', '維修', '清洗', '檢驗'];
const VEHICLE_UNITS = ['次', '台', '件', '組'];

export function VehicleMaintenanceRecordsPage() {
  const [records, setRecords] = useState<VehicleMaintenanceRecord[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<VehicleMaintenanceRecord | null>(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(false);

  const emptyRecord: VehicleMaintenanceRecord = { 
    record_date: new Date().toISOString().split('T')[0], 
    vehicle_id: '', 
    record_type: '保養', 
    description: '', 
    cost: 0, 
    personnel: '', 
    next_due_date: '', 
    notes: '',
    unit: '次'
  };
  const [form, setForm] = useState<VehicleMaintenanceRecord>(emptyRecord);

  useEffect(() => { loadRecords(); loadVehicles(); }, []);

  const loadRecords = async () => { 
    const { data } = await supabase.from('vehicle_maintenance_records').select('*').order('record_date', { ascending: false }); 
    setRecords(data || []); 
  };

  const loadVehicles = async () => { 
    const { data } = await supabase.from('vehicles').select('id, license_plate, model'); 
    setVehicles(data || []); 
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) await supabase.from('vehicle_maintenance_records').update(form).eq('id', editing.id);
      else await supabase.from('vehicle_maintenance_records').insert(form);
      setShowForm(false); setForm(emptyRecord); setEditing(null); loadRecords();
    } finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => { 
    if (confirm('確定刪除此維護記錄？')) { 
      await supabase.from('vehicle_maintenance_records').delete().eq('id', id); 
      loadRecords(); 
    } 
  };

  const filtered = records.filter(r => {
    const vehicle = vehicles.find(v => v.id === r.vehicle_id);
    const vehicleInfo = vehicle ? `${vehicle.license_plate} ${vehicle.model}` : '';
    return (vehicleInfo.includes(search) || r.description.includes(search)) &&
           (!typeFilter || r.record_type === typeFilter);
  });

  // Form View
  if (showForm) return (
    <div className="p-6"><div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯車輛維護記錄' : '新增車輛維護記錄'}</h2>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div><label className="block font-medium mb-1">日期 *</label>
          <input type="date" value={form.record_date} onChange={e => setForm({...form, record_date: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div><label className="block font-medium mb-1">車輛 *</label>
          <select value={form.vehicle_id} onChange={e => setForm({...form, vehicle_id: e.target.value})} className="w-full border rounded px-3 py-2">
            <option value="">請選擇車輛</option>
            {vehicles.map(v => <option key={v.id} value={v.id}>{v.license_plate} - {v.model}</option>)}
          </select>
        </div>
        <div><label className="block font-medium mb-1">記錄類型 *</label>
          <select value={form.record_type} onChange={e => setForm({...form, record_type: e.target.value})} className="w-full border rounded px-3 py-2">
            {VEHICLE_RECORD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div><label className="block font-medium mb-1">費用</label>
          <input type="number" value={form.cost} onChange={e => setForm({...form, cost: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" />
        </div>
        <div><label className="block font-medium mb-1">單位</label>
          <select value={form.unit || '次'} onChange={e => setForm({...form, unit: e.target.value})} className="w-full border rounded px-3 py-2">
            {VEHICLE_UNITS.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
        <div className="col-span-2"><label className="block font-medium mb-1">項目內容 *</label>
          <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} />
        </div>
        <div><label className="block font-medium mb-1">執行人 *</label>
          <input type="text" value={form.personnel} onChange={e => setForm({...form, personnel: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div><label className="block font-medium mb-1">下次到期日 <span className="text-gray-500 text-xs">(用於檢驗提醒)</span></label>
          <input type="date" value={form.next_due_date} onChange={e => setForm({...form, next_due_date: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div className="col-span-2"><label className="block font-medium mb-1">備註</label>
          <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} />
        </div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyRecord); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading || !form.vehicle_id || !form.description || !form.personnel} className="px-6 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  // Main List View
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-4">
          <input type="text" placeholder="搜尋車輛或內容..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="border rounded-lg px-4 py-2">
            <option value="">全部類型</option>
            {VEHICLE_RECORD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg">+ 新增維護記錄</button>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm"><thead className="bg-gray-100"><tr>
          <th className="px-4 py-3 text-left">日期</th>
          <th className="px-4 py-3 text-left">車輛</th>
          <th className="px-4 py-3 text-left">類型</th>
          <th className="px-4 py-3 text-left">項目內容</th>
          <th className="px-4 py-3 text-left">費用</th>
          <th className="px-4 py-3 text-left">執行人</th>
          <th className="px-4 py-3 text-left">下次到期日</th>
          <th className="px-4 py-3">操作</th>
        </tr></thead><tbody>
          {filtered.map(r => {
            const vehicle = vehicles.find(v => v.id === r.vehicle_id);
            const isDueSoon = r.next_due_date && new Date(r.next_due_date) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
            return (
              <tr key={r.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">{r.record_date}</td>
                <td className="px-4 py-3">{vehicle ? `${vehicle.license_plate} ${vehicle.model}` : '-'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-xs ${
                    r.record_type === '保养' ? 'bg-blue-100 text-blue-800' : 
                    r.record_type === '维修' ? 'bg-red-100 text-red-800' : 
                    r.record_type === '清洗' ? 'bg-green-100 text-green-800' : 
                    'bg-purple-100 text-purple-800'
                  }`}>{r.record_type}</span>
                </td>
                <td className="px-4 py-3">{r.description}</td>
                <td className="px-4 py-3">${r.cost.toLocaleString()}</td>
                <td className="px-4 py-3">{r.personnel}</td>
                <td className="px-4 py-3">
                  {r.next_due_date ? (
                    <span className={isDueSoon ? 'text-orange-600 font-medium' : ''}>{r.next_due_date}{isDueSoon && ' ⚠️'}</span>
                  ) : '-'}
                </td>
                <td className="px-4 py-3 text-center space-x-2">
                  <button onClick={() => { setForm(r); setEditing(r); setShowForm(true); }} className="text-blue-600 hover:underline">編輯</button>
                  <button onClick={() => handleDelete(r.id!)} className="text-red-600 hover:underline">刪除</button>
                </td>
              </tr>
            );
          })}
          {filtered.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚無維護記錄</td></tr>}
        </tbody></table>
      </div>
    </div>
  );
}

// Equipment Maintenance Records (设备维护记录 - 维修/保养/校正)
interface EquipmentMaintenanceRecord {
  id?: string;
  record_date: string;
  equipment_id: string;
  record_type: string;
  description: string;
  cost: number;
  personnel_or_vendor: string;
  next_due_date: string;
  notes: string;
  unit?: string;
  created_at?: string;
}

const EQUIPMENT_MAINTENANCE_TYPES = ['維修', '保養', '校正'];
const EQUIP_MAINT_UNITS = ['次', '台', '件', '組'];

export function EquipmentMaintenanceRecordsPage() {
  const [records, setRecords] = useState<EquipmentMaintenanceRecord[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<EquipmentMaintenanceRecord | null>(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(false);

  const emptyRecord: EquipmentMaintenanceRecord = { 
    record_date: new Date().toISOString().split('T')[0], 
    equipment_id: '', 
    record_type: '維修', 
    description: '', 
    cost: 0, 
    personnel_or_vendor: '', 
    next_due_date: '', 
    notes: '',
    unit: '次'
  };
  const [form, setForm] = useState<EquipmentMaintenanceRecord>(emptyRecord);

  useEffect(() => { loadRecords(); loadEquipment(); }, []);

  const loadRecords = async () => { 
    const { data } = await supabase.from('equipment_maintenance_records').select('*').order('record_date', { ascending: false }); 
    setRecords(data || []); 
  };

  const loadEquipment = async () => { 
    const { data } = await supabase.from('equipment').select('*').neq('category', '文件').order('name'); 
    setEquipment(data || []); 
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) await supabase.from('equipment_maintenance_records').update(form).eq('id', editing.id);
      else await supabase.from('equipment_maintenance_records').insert(form);
      setShowForm(false); setForm(emptyRecord); setEditing(null); loadRecords();
    } finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => { 
    if (confirm('確定刪除此維護記錄？')) { 
      await supabase.from('equipment_maintenance_records').delete().eq('id', id); 
      loadRecords(); 
    } 
  };

  const filtered = records.filter(r => {
    const equip = equipment.find(e => e.id === r.equipment_id);
    const equipInfo = equip ? `${equip.name} ${equip.code}` : '';
    return (equipInfo.includes(search) || r.description.includes(search)) &&
           (!typeFilter || r.record_type === typeFilter);
  });

  // Form View
  if (showForm) return (
    <div className="p-6"><div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯設備維護記錄' : '新增設備維護記錄'}</h2>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div><label className="block font-medium mb-1">日期 *</label>
          <input type="date" value={form.record_date} onChange={e => setForm({...form, record_date: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div><label className="block font-medium mb-1">設備 *</label>
          <select value={form.equipment_id} onChange={e => setForm({...form, equipment_id: e.target.value})} className="w-full border rounded px-3 py-2">
            <option value="">請選擇設備</option>
            {equipment.map(e => <option key={e.id} value={e.id}>{e.name} ({e.code})</option>)}
          </select>
        </div>
        <div><label className="block font-medium mb-1">記錄類型 *</label>
          <select value={form.record_type} onChange={e => setForm({...form, record_type: e.target.value})} className="w-full border rounded px-3 py-2">
            {EQUIPMENT_MAINTENANCE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div><label className="block font-medium mb-1">費用</label>
          <input type="number" value={form.cost} onChange={e => setForm({...form, cost: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" />
        </div>
        <div><label className="block font-medium mb-1">單位</label>
          <select value={form.unit || '次'} onChange={e => setForm({...form, unit: e.target.value})} className="w-full border rounded px-3 py-2">
            {EQUIP_MAINT_UNITS.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
        <div className="col-span-2"><label className="block font-medium mb-1">項目內容 *</label>
          <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} />
        </div>
        <div><label className="block font-medium mb-1">執行人/廠商 *</label>
          <input type="text" value={form.personnel_or_vendor} onChange={e => setForm({...form, personnel_or_vendor: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div><label className="block font-medium mb-1">下次到期日 <span className="text-gray-500 text-xs">(用於校正周期提醒)</span></label>
          <input type="date" value={form.next_due_date} onChange={e => setForm({...form, next_due_date: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div className="col-span-2"><label className="block font-medium mb-1">備註</label>
          <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} />
        </div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyRecord); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading || !form.equipment_id || !form.description || !form.personnel_or_vendor} className="px-6 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  // Main List View
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-4">
          <input type="text" placeholder="搜尋設備或內容..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="border rounded-lg px-4 py-2">
            <option value="">全部類型</option>
            {EQUIPMENT_MAINTENANCE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg">+ 新增維護記錄</button>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm"><thead className="bg-gray-100"><tr>
          <th className="px-4 py-3 text-left">日期</th>
          <th className="px-4 py-3 text-left">設備</th>
          <th className="px-4 py-3 text-left">類型</th>
          <th className="px-4 py-3 text-left">項目內容</th>
          <th className="px-4 py-3 text-left">費用</th>
          <th className="px-4 py-3 text-left">執行人/廠商</th>
          <th className="px-4 py-3 text-left">下次到期日</th>
          <th className="px-4 py-3">操作</th>
        </tr></thead><tbody>
          {filtered.map(r => {
            const equip = equipment.find(e => e.id === r.equipment_id);
            const isDueSoon = r.next_due_date && new Date(r.next_due_date) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
            return (
              <tr key={r.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">{r.record_date}</td>
                <td className="px-4 py-3">{equip ? `${equip.name} (${equip.code})` : '-'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-xs ${
                    r.record_type === '維修' ? 'bg-red-100 text-red-800' : 
                    r.record_type === '保養' ? 'bg-blue-100 text-blue-800' : 
                    'bg-purple-100 text-purple-800'
                  }`}>{r.record_type}</span>
                </td>
                <td className="px-4 py-3">{r.description}</td>
                <td className="px-4 py-3">${r.cost.toLocaleString()}</td>
                <td className="px-4 py-3">{r.personnel_or_vendor}</td>
                <td className="px-4 py-3">
                  {r.next_due_date ? (
                    <span className={isDueSoon ? 'text-orange-600 font-medium' : ''}>{r.next_due_date}{isDueSoon && ' ⚠️'}</span>
                  ) : '-'}
                </td>
                <td className="px-4 py-3 text-center space-x-2">
                  <button onClick={() => { setForm(r); setEditing(r); setShowForm(true); }} className="text-blue-600 hover:underline">編輯</button>
                  <button onClick={() => handleDelete(r.id!)} className="text-red-600 hover:underline">刪除</button>
                </td>
              </tr>
            );
          })}
          {filtered.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚無維護記錄</td></tr>}
        </tbody></table>
      </div>
    </div>
  );
}
