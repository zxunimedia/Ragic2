import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import type { Warehouse, StockAllocation, StockAllocationItem, StockTake, StockTakeItem, StockAdjustment, StockAdjustmentItem, StaffMember, PurchaseOrder, PurchaseOrderItem, SalesOrder, SalesOrderItem, ReturnOrder, ReturnOrderItem, Product, BOMHeader, BOMItem, ProductLabel, LabelImport, Inventory, PackagingRecord, LabelTemplate, LabelField, LabelLayoutConfig } from '../types';

interface Supplier { id?: string; code: string; short_name: string; }
interface Customer { id?: string; customer_id: string; short_name: string; full_name: string; }
import * as XLSX from 'xlsx';

const WAREHOUSE_TYPES = ['本部', '門市', '展售', '寄賣'];
const ADJUST_REASONS = ['報廢', '盤盈', '盤虧', '其他'];

// Warehouse Select Component
export function WarehouseSelect({ value, onChange, statusFilter = '啟用', placeholder = '請選擇倉庫', className = '' }: {
  value: string; onChange: (val: string) => void; statusFilter?: '啟用' | '停用' | 'all'; placeholder?: string; className?: string;
}) {
  const [list, setList] = useState<Warehouse[]>([]);
  useEffect(() => {
    const load = async () => {
      let q = supabase.from('warehouses').select('*').order('warehouse_id');
      if (statusFilter !== 'all') q = q.eq('status', statusFilter);
      const { data } = await q;
      setList(data || []);
    };
    load();
  }, [statusFilter]);
  return (
    <select value={value} onChange={e => onChange(e.target.value)} className={`border rounded px-3 py-2 ${className}`}>
      <option value="">{placeholder}</option>
      {list.map(w => <option key={w.id} value={w.warehouse_id}>{w.warehouse_id} {w.warehouse_name}</option>)}
    </select>
  );
}

// Staff Select Component
function StaffSelect({ value, onChange, placeholder = '請選擇人員', className = '' }: {
  value: string; onChange: (val: string) => void; placeholder?: string; className?: string;
}) {
  const [list, setList] = useState<StaffMember[]>([]);
  useEffect(() => {
    supabase.from('staff_members').select('*').eq('status', '在職').order('employee_id').then(({ data }) => setList(data || []));
  }, []);
  return (
    <select value={value} onChange={e => onChange(e.target.value)} className={`border rounded px-3 py-2 ${className}`}>
      <option value="">{placeholder}</option>
      {list.map(s => <option key={s.id} value={s.employee_id}>{s.employee_id} - {s.name}</option>)}
    </select>
  );
}

// Generate doc number
const genDocNumber = (prefix: string) => {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const rand = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
  return `${prefix}${yy}${mm}${dd}${rand}`;
};

// Table header style
const thStyle = "px-3 py-2 text-left text-white text-sm font-medium";
const thBg = "bg-gradient-to-r from-teal-600 to-teal-500";

// ==================== WAREHOUSE PAGE ====================
const WAREHOUSE_FIELDS = [
  { key: 'warehouse_id', label: '倉庫編號', required: true },
  { key: 'warehouse_name', label: '倉庫名稱', required: true },
  { key: 'warehouse_type', label: '倉庫類型', required: false },
  { key: 'address', label: '地址', required: false },
  { key: 'manager', label: '負責人', required: false },
  { key: 'phone', label: '電話', required: false },
  { key: 'notes', label: '備註', required: false },
  { key: 'status', label: '狀態', required: false },
];

export function WarehousesPage() {
  const [list, setList] = useState<Warehouse[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Warehouse | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [excelColumns, setExcelColumns] = useState<string[]>([]);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const empty: Warehouse = { warehouse_id: '', warehouse_name: '', warehouse_type: '本部', address: '', manager: '', phone: '', notes: '', status: '啟用' };
  const [form, setForm] = useState<Warehouse>(empty);

  useEffect(() => { load(); }, [typeFilter]);
  const load = async () => {
    let q = supabase.from('warehouses').select('*').order('warehouse_id');
    if (typeFilter !== 'all') q = q.eq('warehouse_type', typeFilter);
    const { data } = await q;
    setList(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) await supabase.from('warehouses').update(form).eq('id', editing.id);
      else await supabase.from('warehouses').insert(form);
      setShowForm(false); setForm(empty); setEditing(null); load();
    } finally { setLoading(false); }
  };

  const handleEdit = (w: Warehouse) => { setForm(w); setEditing(w); setShowForm(true); };
  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此倉庫嗎？')) return;
    await supabase.from('warehouses').delete().eq('id', id); load();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target?.result, { type: 'binary' });
      const json = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]) as Record<string, unknown>[];
      if (json.length > 0) {
        const cols = Object.keys(json[0]);
        setExcelColumns(cols); setExcelData(json);
        const auto: Record<string, string> = {};
        WAREHOUSE_FIELDS.forEach(f => { const m = cols.find(c => c === f.label || c.includes(f.label)); if (m) auto[f.key] = m; });
        setFieldMapping(auto); setImportStep('mapping');
      }
    };
    reader.readAsBinaryString(file);
  };

  const mapRow = (row: Record<string, unknown>): Partial<Warehouse> => {
    const rec: Record<string, unknown> = {};
    WAREHOUSE_FIELDS.forEach(f => { const col = fieldMapping[f.key]; if (col && row[col] !== undefined) rec[f.key] = String(row[col] || '').trim(); });
    if (!rec.status) rec.status = '啟用';
    return rec as Partial<Warehouse>;
  };

  const executeImport = async () => {
    if (!fieldMapping.warehouse_id || !fieldMapping.warehouse_name) { alert('請對應「倉庫編號」和「倉庫名稱」'); return; }
    setImporting(true);
    try {
      let cnt = 0;
      for (const row of excelData) {
        const rec = mapRow(row);
        if (rec.warehouse_id && rec.warehouse_name) { await supabase.from('warehouses').upsert(rec, { onConflict: 'warehouse_id' }); cnt++; }
      }
      alert(`成功匯入 ${cnt} 筆`); resetImport(); load();
    } catch (err) { alert('匯入失敗: ' + (err instanceof Error ? err.message : '')); }
    finally { setImporting(false); }
  };

  const resetImport = () => { setShowImport(false); setImportStep('upload'); setExcelData([]); setExcelColumns([]); setFieldMapping({}); if (fileInputRef.current) fileInputRef.current.value = ''; };
  const previewData = excelData.slice(0, 10).map(mapRow);
  const filtered = list.filter(w => (w.warehouse_name || '').includes(search) || (w.warehouse_id || '').includes(search));

  if (showImport) return (
    <div className="p-6"><div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">從 Excel 匯入倉庫</h2><button onClick={resetImport} className="text-gray-500">✕</button></div>
      <div className="flex items-center mb-8">{['upload', 'mapping', 'preview'].map((s, i) => (
        <div key={s} className="flex items-center"><div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${importStep === s ? 'bg-teal-600 text-white' : 'bg-gray-200'}`}>{i + 1}</div>
        <span className="ml-2 mr-4 text-sm">{s === 'upload' ? '上傳' : s === 'mapping' ? '對應' : '預覽'}</span>{i < 2 && <div className="w-8 h-0.5 bg-gray-300 mr-4" />}</div>
      ))}</div>
      {importStep === 'upload' && <div className="border-2 border-dashed rounded-lg p-12 text-center"><input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" /><button onClick={() => fileInputRef.current?.click()} className="bg-teal-600 text-white px-6 py-2 rounded-lg">選擇檔案</button></div>}
      {importStep === 'mapping' && <div><div className="grid grid-cols-2 gap-3 mb-6">{WAREHOUSE_FIELDS.map(f => (<div key={f.key} className="flex items-center gap-2"><label className="w-24 text-sm">{f.label}</label><select value={fieldMapping[f.key] || ''} onChange={e => setFieldMapping({...fieldMapping, [f.key]: e.target.value})} className="flex-1 border rounded px-2 py-1 text-sm"><option value="">--</option>{excelColumns.map(c => <option key={c} value={c}>{c}</option>)}</select></div>))}</div><div className="flex gap-4"><button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button><button onClick={() => setImportStep('preview')} className="px-4 py-2 bg-teal-600 text-white rounded">下一步</button></div></div>}
      {importStep === 'preview' && <div><div className="overflow-x-auto mb-4 border rounded"><table className="w-full text-sm"><thead className={thBg}><tr><th className={thStyle}>編號</th><th className={thStyle}>名稱</th><th className={thStyle}>類型</th><th className={thStyle}>狀態</th></tr></thead><tbody>{previewData.map((r, i) => <tr key={i} className="border-t"><td className="px-3 py-2">{r.warehouse_id}</td><td className="px-3 py-2">{r.warehouse_name}</td><td className="px-3 py-2">{r.warehouse_type}</td><td className="px-3 py-2">{r.status}</td></tr>)}</tbody></table></div><p className="text-sm text-gray-500 mb-4">共 {excelData.length} 筆</p><div className="flex gap-4"><button onClick={() => setImportStep('mapping')} className="px-4 py-2 border rounded">上一步</button><button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button></div></div>}
    </div></div>
  );

  if (showForm) return (
    <div className="p-6"><div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯倉庫' : '新增倉庫'}</h2>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="block text-sm font-medium mb-1">倉庫編號 *</label><input value={form.warehouse_id} onChange={e => setForm({...form, warehouse_id: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">倉庫名稱 *</label><input value={form.warehouse_name} onChange={e => setForm({...form, warehouse_name: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">倉庫類型</label><select value={form.warehouse_type} onChange={e => setForm({...form, warehouse_type: e.target.value})} className="w-full border rounded px-3 py-2">{WAREHOUSE_TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
        <div><label className="block text-sm font-medium mb-1">狀態</label><select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="w-full border rounded px-3 py-2"><option>啟用</option><option>停用</option></select></div>
        <div className="col-span-2"><label className="block text-sm font-medium mb-1">地址</label><input value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">負責人</label><input value={form.manager} onChange={e => setForm({...form, manager: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">電話</label><input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div className="col-span-2"><label className="block text-sm font-medium mb-1">備註</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} /></div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(empty); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading || !form.warehouse_id || !form.warehouse_name} className="px-6 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6"><h1 className="text-2xl font-bold">倉庫主檔</h1>
        <div className="flex gap-3"><button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">從Excel匯入</button><button onClick={() => setShowForm(true)} className="bg-teal-600 text-white px-4 py-2 rounded-lg">+ 新增倉庫</button></div>
      </div>
      <div className="flex gap-4 mb-4">
        <input placeholder="搜尋..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="border rounded-lg px-4 py-2"><option value="all">全部類型</option>{WAREHOUSE_TYPES.map(t => <option key={t}>{t}</option>)}</select>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr><th className={thStyle}>倉庫編號</th><th className={thStyle}>倉庫名稱</th><th className={thStyle}>類型</th><th className={thStyle}>負責人</th><th className={thStyle}>電話</th><th className={thStyle}>狀態</th><th className={`${thStyle} text-center`}>操作</th></tr></thead>
        <tbody>{filtered.map(w => (<tr key={w.id} className="border-t hover:bg-gray-50"><td className="px-3 py-2">{w.warehouse_id}</td><td className="px-3 py-2">{w.warehouse_name}</td><td className="px-3 py-2">{w.warehouse_type}</td><td className="px-3 py-2">{w.manager}</td><td className="px-3 py-2">{w.phone}</td><td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${w.status === '啟用' ? 'bg-green-100 text-green-800' : 'bg-gray-100'}`}>{w.status}</span></td><td className="px-3 py-2 text-center space-x-2"><button onClick={() => handleEdit(w)} className="text-blue-600 hover:underline">編輯</button><button onClick={() => handleDelete(w.id!)} className="text-red-600 hover:underline">刪除</button></td></tr>))}
        {filtered.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">尚無資料</td></tr>}</tbody></table>
      </div>
    </div>
  );
}

// ==================== ALLOCATION PAGE ====================
interface AllocProduct { id?: string; code: string; name: string; unit: string; selling_price: number; color?: string; brand?: string; origin?: string; certification?: string; }

function AllocProductSelect({ value, onChange, onSelect, className = '' }: {
  value: string; onChange: (val: string) => void; onSelect?: (p: AllocProduct | null) => void; className?: string;
}) {
  const [list, setList] = useState<AllocProduct[]>([]);
  useEffect(() => { supabase.from('products').select('id, code, name, unit, selling_price, color, brand, origin, certification').eq('status', 'active').order('code').then(({ data }) => setList(data || [])); }, []);
  const handleChange = (code: string) => {
    onChange(code);
    if (onSelect) onSelect(list.find(p => p.code === code) || null);
  };
  return (
    <select value={value} onChange={e => handleChange(e.target.value)} className={`border rounded px-2 py-1 ${className}`}>
      <option value="">選擇產品</option>
      {list.map(p => <option key={p.id} value={p.code}>{p.code} - {p.name}</option>)}
    </select>
  );
}

const ALLOC_ORDER_FIELDS = [
  { key: 'doc_number', label: '單據號碼' }, { key: 'transfer_date', label: '撥出日期' }, { key: 'receive_date', label: '驗收日期' },
  { key: 'from_warehouse', label: '撥出倉庫' }, { key: 'to_warehouse', label: '撥入倉庫' }, { key: 'transfer_person', label: '撥出人員' },
  { key: 'receive_person', label: '驗收人員' }, { key: 'transport_method', label: '運送方式' }, { key: 'notes', label: '備註' },
];
const ALLOC_ITEM_FIELDS = [
  { key: 'product_id', label: '產品編號' }, { key: 'product_name', label: '品名' }, { key: 'batch_number', label: '批號' },
  { key: 'unit', label: '單位' }, { key: 'transfer_qty', label: '撥出量' }, { key: 'receive_qty', label: '驗收量' },
  { key: 'unit_price', label: '售價' }, { key: 'amount', label: '金額' }, { key: 'notes', label: '備註' },
];

export function AllocationsPage() {
  const [list, setList] = useState<StockAllocation[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<StockAllocation | null>(null);
  const [items, setItems] = useState<StockAllocationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [excelColumns, setExcelColumns] = useState<string[]>([]);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const emptyDoc: StockAllocation = { doc_number: '', transfer_date: new Date().toISOString().split('T')[0], receive_date: '', from_warehouse: '', to_warehouse: '', transfer_person: '', receive_person: '', transport_method: '', total_amount: 0, notes: '', status: 'draft' };
  const emptyItem: StockAllocationItem = { product_id: '', product_name: '', batch_number: '', unit: '', transfer_qty: 0, receive_qty: 0, unit_price: 0, amount: 0, notes: '' };
  const [form, setForm] = useState<StockAllocation>(emptyDoc);

  useEffect(() => { load(); }, [dateFrom, dateTo]);
  const load = async () => {
    let q = supabase.from('stock_allocations').select('*').order('created_at', { ascending: false });
    if (dateFrom) q = q.gte('transfer_date', dateFrom);
    if (dateTo) q = q.lte('transfer_date', dateTo);
    const { data } = await q;
    setList(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const total = items.reduce((s, i) => s + (i.amount || 0), 0);
      const finalForm = { ...form, total_amount: total };
      let docId = editing?.id;
      if (editing) { await supabase.from('stock_allocations').update(finalForm).eq('id', editing.id); }
      else {
        finalForm.doc_number = genDocNumber('AL');
        const { data } = await supabase.from('stock_allocations').insert(finalForm).select().single();
        docId = data?.id;
      }
      if (docId) {
        await supabase.from('stock_allocation_items').delete().eq('allocation_id', docId);
        if (items.length > 0) await supabase.from('stock_allocation_items').insert(items.map(i => ({ ...i, allocation_id: docId })));
      }
      setShowForm(false); setForm(emptyDoc); setItems([]); setEditing(null); load();
    } finally { setLoading(false); }
  };

  const handleEdit = async (doc: StockAllocation) => {
    setForm(doc); setEditing(doc);
    const { data } = await supabase.from('stock_allocation_items').select('*').eq('allocation_id', doc.id);
    setItems(data || []); setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定刪除？')) return;
    await supabase.from('stock_allocation_items').delete().eq('allocation_id', id);
    await supabase.from('stock_allocations').delete().eq('id', id); load();
  };

  const addItem = () => setItems([...items, { ...emptyItem }]);
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i: number, field: string, val: unknown) => {
    const newItems = [...items];
    (newItems[i] as any)[field] = val;
    if (field === 'transfer_qty' || field === 'unit_price') {
      newItems[i].amount = (newItems[i].transfer_qty || 0) * (newItems[i].unit_price || 0);
    }
    setItems(newItems);
  };
  const selectProduct = (i: number, p: AllocProduct | null) => {
    if (p) {
      const newItems = [...items];
      newItems[i] = { ...newItems[i], product_id: p.code, product_name: p.name, unit: p.unit, unit_price: p.selling_price || 0 };
      newItems[i].amount = (newItems[i].transfer_qty || 0) * (newItems[i].unit_price || 0);
      setItems(newItems);
    }
  };

  // Excel import
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target?.result, { type: 'binary' });
      const json = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]) as Record<string, unknown>[];
      if (json.length > 0) {
        const cols = Object.keys(json[0]);
        setExcelColumns(cols); setExcelData(json);
        const auto: Record<string, string> = {};
        [...ALLOC_ORDER_FIELDS, ...ALLOC_ITEM_FIELDS].forEach(f => { const m = cols.find(c => c === f.label || c.includes(f.label)); if (m) auto[f.key] = m; });
        setFieldMapping(auto); setImportStep('mapping');
      }
    };
    reader.readAsBinaryString(file);
  };
  const parseDate = (val: unknown): string => { if (!val) return ''; if (typeof val === 'number') return new Date((val - 25569) * 86400 * 1000).toISOString().split('T')[0]; return String(val); };
  const executeImport = async () => {
    setImporting(true);
    try {
      const grouped: Record<string, { order: Partial<StockAllocation>; items: Partial<StockAllocationItem>[] }> = {};
      for (const row of excelData) {
        const docNum = String(row[fieldMapping.doc_number] || genDocNumber('AL'));
        if (!grouped[docNum]) {
          grouped[docNum] = { order: { doc_number: docNum, transfer_date: parseDate(row[fieldMapping.transfer_date]) || new Date().toISOString().split('T')[0], receive_date: parseDate(row[fieldMapping.receive_date]) || '', from_warehouse: String(row[fieldMapping.from_warehouse] || ''), to_warehouse: String(row[fieldMapping.to_warehouse] || ''), transfer_person: String(row[fieldMapping.transfer_person] || ''), receive_person: String(row[fieldMapping.receive_person] || ''), transport_method: String(row[fieldMapping.transport_method] || ''), notes: String(row[fieldMapping.notes] || ''), status: 'draft' }, items: [] };
        }
        const qty = parseFloat(String(row[fieldMapping.transfer_qty] || 0));
        const price = parseFloat(String(row[fieldMapping.unit_price] || 0));
        grouped[docNum].items.push({ product_id: String(row[fieldMapping.product_id] || ''), product_name: String(row[fieldMapping.product_name] || ''), batch_number: String(row[fieldMapping.batch_number] || ''), unit: String(row[fieldMapping.unit] || ''), transfer_qty: qty, receive_qty: parseFloat(String(row[fieldMapping.receive_qty] || 0)), unit_price: price, amount: qty * price, notes: String(row[fieldMapping.notes] || '') });
      }
      let cnt = 0;
      for (const key of Object.keys(grouped)) {
        const g = grouped[key];
        const total = g.items.reduce((s, i) => s + (i.amount || 0), 0);
        const { data } = await supabase.from('stock_allocations').upsert({ ...g.order, total_amount: total }, { onConflict: 'doc_number' }).select().single();
        if (data?.id) {
          await supabase.from('stock_allocation_items').delete().eq('allocation_id', data.id);
          await supabase.from('stock_allocation_items').insert(g.items.map(i => ({ ...i, allocation_id: data.id })));
        }
        cnt++;
      }
      alert(`成功匯入 ${cnt} 張調撥單`); resetImport(); load();
    } catch (err) { alert('匯入失敗: ' + (err instanceof Error ? err.message : 'Unknown')); }
    finally { setImporting(false); }
  };
  const resetImport = () => { setShowImport(false); setImportStep('upload'); setExcelData([]); setExcelColumns([]); setFieldMapping({}); if (fileInputRef.current) fileInputRef.current.value = ''; };

  const filtered = list.filter(d => d.doc_number.includes(search) || (d.from_warehouse || '').includes(search) || (d.to_warehouse || '').includes(search));

  // Import dialog
  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">從 Excel 匯入調撥單</h2><button onClick={resetImport} className="text-gray-500">X</button></div>
      <div className="flex items-center mb-8">
        {['upload', 'mapping', 'preview'].map((step, i) => (<div key={step} className="flex items-center"><div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${importStep === step ? 'bg-teal-600 text-white' : ['upload', 'mapping', 'preview'].indexOf(importStep) > i ? 'bg-teal-200 text-teal-800' : 'bg-gray-200'}`}>{i + 1}</div><span className="ml-2 mr-4 text-sm">{step === 'upload' ? '上傳檔案' : step === 'mapping' ? '欄位對應' : '預覽確認'}</span>{i < 2 && <div className="w-12 h-0.5 bg-gray-300 mr-4" />}</div>))}
      </div>
      {importStep === 'upload' && (<div className="border-2 border-dashed rounded-lg p-12 text-center"><input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" /><button onClick={() => fileInputRef.current?.click()} className="bg-teal-600 text-white px-6 py-3 rounded-lg">選擇 Excel 檔案</button></div>)}
      {importStep === 'mapping' && (<div><p className="text-gray-600 mb-4">請將 Excel 欄位對應到資料庫欄位：</p><div className="grid grid-cols-2 gap-3 mb-6 max-h-80 overflow-y-auto">{[...ALLOC_ORDER_FIELDS, ...ALLOC_ITEM_FIELDS].map(f => (<div key={f.key} className="flex items-center gap-2"><label className="w-24 text-sm">{f.label}</label><select value={fieldMapping[f.key] || ''} onChange={e => setFieldMapping({ ...fieldMapping, [f.key]: e.target.value })} className="flex-1 border rounded px-2 py-1 text-sm"><option value="">-- 不匯入 --</option>{excelColumns.map(c => <option key={c} value={c}>{c}</option>)}</select></div>))}</div><div className="flex gap-4"><button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button><button onClick={() => setImportStep('preview')} className="px-4 py-2 bg-teal-600 text-white rounded">下一步</button></div></div>)}
      {importStep === 'preview' && (<div><p className="text-gray-600 mb-4">預覽前 10 筆資料（共 {excelData.length} 筆）</p><div className="overflow-x-auto mb-6 max-h-64 border rounded"><table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0"><tr><th className="px-2 py-1 text-left">單號</th><th className="px-2 py-1 text-left">日期</th><th className="px-2 py-1 text-left">撥出倉</th><th className="px-2 py-1 text-left">撥入倉</th><th className="px-2 py-1 text-left">產品</th><th className="px-2 py-1 text-left">數量</th></tr></thead><tbody>{excelData.slice(0, 10).map((row, i) => (<tr key={i} className="border-t"><td className="px-2 py-1">{String(row[fieldMapping.doc_number] || '')}</td><td className="px-2 py-1">{parseDate(row[fieldMapping.transfer_date])}</td><td className="px-2 py-1">{String(row[fieldMapping.from_warehouse] || '')}</td><td className="px-2 py-1">{String(row[fieldMapping.to_warehouse] || '')}</td><td className="px-2 py-1">{String(row[fieldMapping.product_name] || '')}</td><td className="px-2 py-1">{String(row[fieldMapping.transfer_qty] || '')}</td></tr>))}</tbody></table></div><div className="flex gap-4"><button onClick={() => setImportStep('mapping')} className="px-4 py-2 border rounded">上一步</button><button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button></div></div>)}
    </div></div>
  );

  if (showForm) return (
    <div className="p-6"><div className="max-w-5xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯調撥單' : '新增調撥單'}</h2>
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div><label className="block text-sm font-medium mb-1">單據號碼</label><input value={form.doc_number || '(自動產生)'} disabled className="w-full border rounded px-3 py-2 bg-gray-100" /></div>
        <div><label className="block text-sm font-medium mb-1">撥出日期</label><input type="date" value={form.transfer_date} onChange={e => setForm({...form, transfer_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">撥出倉庫</label><WarehouseSelect value={form.from_warehouse} onChange={v => setForm({...form, from_warehouse: v})} className="w-full" /></div>
        <div><label className="block text-sm font-medium mb-1">撥入倉庫</label><WarehouseSelect value={form.to_warehouse} onChange={v => setForm({...form, to_warehouse: v})} className="w-full" /></div>
        <div><label className="block text-sm font-medium mb-1">撥出人員</label><StaffSelect value={form.transfer_person} onChange={v => setForm({...form, transfer_person: v})} className="w-full" /></div>
        <div><label className="block text-sm font-medium mb-1">驗收人員</label><StaffSelect value={form.receive_person} onChange={v => setForm({...form, receive_person: v})} className="w-full" /></div>
        <div><label className="block text-sm font-medium mb-1">驗收日期</label><input type="date" value={form.receive_date} onChange={e => setForm({...form, receive_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">運送方式</label><input value={form.transport_method} onChange={e => setForm({...form, transport_method: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div className="col-span-4"><label className="block text-sm font-medium mb-1">備註</label><input value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
      </div>
      <div className="mb-4"><h3 className="font-semibold mb-2">明細項目</h3>
        <div className="overflow-x-auto border rounded"><table className="w-full text-sm"><thead className={thBg}><tr><th className={thStyle}>產品</th><th className={thStyle}>品名</th><th className={thStyle}>批號</th><th className={thStyle}>單位</th><th className={thStyle}>撥出量</th><th className={thStyle}>驗收量</th><th className={thStyle}>售價</th><th className={thStyle}>金額</th><th className={thStyle}>備註</th><th className={thStyle}></th></tr></thead>
        <tbody>{items.map((item, i) => (<tr key={i} className="border-t">
          <td className="p-1"><AllocProductSelect value={item.product_id} onChange={v => updateItem(i, 'product_id', v)} onSelect={p => selectProduct(i, p)} className="w-32" /></td>
          <td className="p-1"><input value={item.product_name} readOnly className="w-full border rounded px-2 py-1 bg-gray-50" /></td>
          <td className="p-1"><input value={item.batch_number} onChange={e => updateItem(i, 'batch_number', e.target.value)} className="w-20 border rounded px-2 py-1" /></td>
          <td className="p-1"><input value={item.unit} readOnly className="w-16 border rounded px-2 py-1 bg-gray-50" /></td>
          <td className="p-1"><input type="number" value={item.transfer_qty} onChange={e => updateItem(i, 'transfer_qty', parseFloat(e.target.value) || 0)} className="w-16 border rounded px-2 py-1" /></td>
          <td className="p-1"><input type="number" value={item.receive_qty} onChange={e => updateItem(i, 'receive_qty', parseFloat(e.target.value) || 0)} className="w-16 border rounded px-2 py-1" /></td>
          <td className="p-1"><input type="number" value={item.unit_price} onChange={e => updateItem(i, 'unit_price', parseFloat(e.target.value) || 0)} className="w-20 border rounded px-2 py-1" /></td>
          <td className="p-1 text-right">{item.amount?.toLocaleString()}</td>
          <td className="p-1"><input value={item.notes} onChange={e => updateItem(i, 'notes', e.target.value)} className="w-24 border rounded px-2 py-1" /></td>
          <td className="p-1"><button onClick={() => removeItem(i)} className="text-red-500">✕</button></td>
        </tr>))}</tbody></table></div>
        <button onClick={addItem} className="mt-2 text-teal-600 hover:underline">+ 新增明細</button>
        <div className="text-right mt-2 font-semibold">合計金額: ${items.reduce((s, i) => s + (i.amount || 0), 0).toLocaleString()}</div>
      </div>
      <div className="flex gap-4 justify-end pt-4 border-t"><button onClick={() => { setShowForm(false); setForm(emptyDoc); setItems([]); setEditing(null); }} className="px-6 py-2 border rounded">取消</button><button onClick={handleSubmit} disabled={loading} className="px-6 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button></div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6"><h1 className="text-2xl font-bold">調撥作業</h1>
        <div className="flex gap-3"><button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">從Excel匯入</button><button onClick={() => setShowForm(true)} className="bg-teal-600 text-white px-4 py-2 rounded-lg">+ 新增調撥單</button></div>
      </div>
      <div className="flex flex-wrap gap-4 mb-4">
        <input placeholder="搜尋單號/倉庫..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">日期:</span>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border rounded px-3 py-2" />
          <span>~</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border rounded px-3 py-2" />
        </div>
        {(dateFrom || dateTo) && <button onClick={() => { setDateFrom(''); setDateTo(''); }} className="text-sm text-gray-500 hover:underline">清除篩選</button>}
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr><th className={thStyle}>單據號碼</th><th className={thStyle}>撥出日期</th><th className={thStyle}>撥出倉庫</th><th className={thStyle}>撥入倉庫</th><th className={thStyle}>金額</th><th className={thStyle}>備註</th><th className={`${thStyle} text-center`}>操作</th></tr></thead>
        <tbody>{filtered.map(d => (<tr key={d.id} className="border-t hover:bg-gray-50"><td className="px-3 py-2">{d.doc_number}</td><td className="px-3 py-2">{d.transfer_date}</td><td className="px-3 py-2">{d.from_warehouse}</td><td className="px-3 py-2">{d.to_warehouse}</td><td className="px-3 py-2 text-right">${d.total_amount?.toLocaleString()}</td><td className="px-3 py-2">{d.notes}</td><td className="px-3 py-2 text-center space-x-2"><button onClick={() => handleEdit(d)} className="text-blue-600 hover:underline">編輯</button><button onClick={() => handleDelete(d.id!)} className="text-red-600 hover:underline">刪除</button></td></tr>))}
        {filtered.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">尚無資料</td></tr>}</tbody></table>
      </div>
    </div>
  );
}

// ==================== STOCK TAKE PAGE ====================
export function StockTakesPage() {
  const [list, setList] = useState<StockTake[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<StockTake | null>(null);
  const [items, setItems] = useState<StockTakeItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const emptyDoc: StockTake = { doc_number: '', take_date: new Date().toISOString().split('T')[0], take_time: '', warehouse: '', take_person: '', total_amount: 0, is_closed: false, notes: '' };
  const emptyItem: StockTakeItem = { product_id: '', product_name: '', unit: '', book_qty: 0, actual_qty: 0, diff_qty: 0, diff_reason: '', batch_number: '', notes: '' };
  const [form, setForm] = useState<StockTake>(emptyDoc);

  useEffect(() => { load(); }, []);
  const load = async () => { const { data } = await supabase.from('stock_takes').select('*').order('created_at', { ascending: false }); setList(data || []); };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let docId = editing?.id;
      if (editing) { await supabase.from('stock_takes').update(form).eq('id', editing.id); }
      else {
        const finalForm = { ...form, doc_number: genDocNumber('ST') };
        const { data } = await supabase.from('stock_takes').insert(finalForm).select().single();
        docId = data?.id;
      }
      if (docId) {
        await supabase.from('stock_take_items').delete().eq('take_id', docId);
        if (items.length > 0) await supabase.from('stock_take_items').insert(items.map(i => ({ ...i, take_id: docId })));
      }
      setShowForm(false); setForm(emptyDoc); setItems([]); setEditing(null); load();
    } finally { setLoading(false); }
  };

  const handleEdit = async (doc: StockTake) => {
    setForm(doc); setEditing(doc);
    const { data } = await supabase.from('stock_take_items').select('*').eq('take_id', doc.id);
    setItems(data || []); setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定刪除？')) return;
    await supabase.from('stock_take_items').delete().eq('take_id', id);
    await supabase.from('stock_takes').delete().eq('id', id); load();
  };

  const addItem = () => setItems([...items, { ...emptyItem }]);
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i: number, field: string, val: unknown) => {
    const newItems = [...items];
    (newItems[i] as unknown as Record<string, unknown>)[field] = val;
    if (field === 'book_qty' || field === 'actual_qty') {
      newItems[i].diff_qty = (newItems[i].actual_qty || 0) - (newItems[i].book_qty || 0);
    }
    setItems(newItems);
  };

  const filtered = list.filter(d => d.doc_number.includes(search) || (d.warehouse || '').includes(search));

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const XLSX = await import('xlsx');
    const data = await file.arrayBuffer();
    const wb = XLSX.read(data);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws) as Record<string, unknown>[];
    setExcelData(rows); setImportStep('preview');
  };
  const resetImport = () => { setShowImport(false); setImportStep('upload'); setExcelData([]); if (fileInputRef.current) fileInputRef.current.value = ''; };
  const executeImport = async () => {
    setImporting(true);
    try {
      for (const row of excelData) {
        const doc = { doc_number: genDocNumber('ST'), take_date: String(row['盤點日期'] || new Date().toISOString().split('T')[0]), warehouse: String(row['倉庫'] || ''), take_person: String(row['盤點人'] || ''), notes: String(row['備註'] || ''), is_closed: false };
        const { data } = await supabase.from('stock_takes').insert(doc).select().single();
        if (data?.id) {
          const itemData = { take_id: data.id, product_id: String(row['產品編號'] || ''), product_name: String(row['品名'] || ''), unit: String(row['單位'] || ''), book_qty: parseFloat(String(row['帳面量'] || 0)), actual_qty: parseFloat(String(row['實盤量'] || 0)), diff_qty: parseFloat(String(row['實盤量'] || 0)) - parseFloat(String(row['帳面量'] || 0)), batch_number: String(row['批號'] || ''), notes: String(row['明細備註'] || '') };
          await supabase.from('stock_take_items').insert(itemData);
        }
      }
      resetImport(); load();
    } finally { setImporting(false); }
  };

  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">從 Excel 匯入盤點單</h2><button onClick={resetImport} className="text-gray-500">✕</button></div>
      {importStep === 'upload' && <div className="border-2 border-dashed rounded-lg p-12 text-center"><input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" /><button onClick={() => fileInputRef.current?.click()} className="bg-teal-600 text-white px-6 py-3 rounded-lg">選擇 Excel 檔案</button><p className="text-gray-500 mt-4">支援欄位：盤點日期、倉庫、盤點人、產品編號、品名、單位、帳面量、實盤量、批號、備註</p></div>}
      {importStep === 'preview' && <div>
        <p className="text-gray-600 mb-4">預覽 {excelData.length} 筆資料</p>
        <div className="overflow-x-auto max-h-64 border rounded mb-6"><table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0"><tr><th className="px-2 py-1">盤點日期</th><th className="px-2 py-1">倉庫</th><th className="px-2 py-1">產品編號</th><th className="px-2 py-1">品名</th><th className="px-2 py-1">帳面量</th><th className="px-2 py-1">實盤量</th></tr></thead><tbody>{excelData.slice(0, 10).map((r, i) => <tr key={i} className="border-t"><td className="px-2 py-1">{String(r['盤點日期'] || '')}</td><td className="px-2 py-1">{String(r['倉庫'] || '')}</td><td className="px-2 py-1">{String(r['產品編號'] || '')}</td><td className="px-2 py-1">{String(r['品名'] || '')}</td><td className="px-2 py-1">{String(r['帳面量'] || '')}</td><td className="px-2 py-1">{String(r['實盤量'] || '')}</td></tr>)}</tbody></table></div>
        <div className="flex gap-4"><button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button><button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button></div>
      </div>}
    </div></div>
  );

  if (showForm) return (
    <div className="p-6"><div className="max-w-5xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯盤點單' : '新增盤點單'}</h2>
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div><label className="block text-sm font-medium mb-1">單據號碼</label><input value={form.doc_number || '(自動產生)'} disabled className="w-full border rounded px-3 py-2 bg-gray-100" /></div>
        <div><label className="block text-sm font-medium mb-1">盤點日期</label><input type="date" value={form.take_date} onChange={e => setForm({...form, take_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">盤點時間</label><input type="time" value={form.take_time} onChange={e => setForm({...form, take_time: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">倉庫</label><WarehouseSelect value={form.warehouse} onChange={v => setForm({...form, warehouse: v})} /></div>
        <div><label className="block text-sm font-medium mb-1">盤點人</label><StaffSelect value={form.take_person} onChange={v => setForm({...form, take_person: v})} /></div>
        <div className="flex items-center pt-6"><label className="flex items-center gap-2"><input type="checkbox" checked={form.is_closed} onChange={e => setForm({...form, is_closed: e.target.checked})} />已過帳</label></div>
        <div className="col-span-2"><label className="block text-sm font-medium mb-1">備註</label><input value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
      </div>
      <div className="mb-4"><h3 className="font-semibold mb-2">產品明細</h3>
        <div className="overflow-x-auto border rounded"><table className="w-full text-sm"><thead className={thBg}><tr><th className={thStyle}>產品編號</th><th className={thStyle}>品名</th><th className={thStyle}>單位</th><th className={thStyle}>帳面量</th><th className={thStyle}>實盤量</th><th className={thStyle}>差異量</th><th className={thStyle}>差異原因說明</th><th className={thStyle}>批號</th><th className={thStyle}>備註</th><th className={thStyle}></th></tr></thead>
        <tbody>{items.map((item, i) => (<tr key={i} className="border-t"><td className="p-1"><input value={item.product_id} onChange={e => updateItem(i, 'product_id', e.target.value)} className="w-24 border rounded px-2 py-1" /></td><td className="p-1"><input value={item.product_name} onChange={e => updateItem(i, 'product_name', e.target.value)} className="w-full border rounded px-2 py-1" /></td><td className="p-1"><input value={item.unit} onChange={e => updateItem(i, 'unit', e.target.value)} className="w-16 border rounded px-2 py-1" /></td><td className="p-1"><input type="number" value={item.book_qty} onChange={e => updateItem(i, 'book_qty', parseFloat(e.target.value) || 0)} className="w-20 border rounded px-2 py-1" /></td><td className="p-1"><input type="number" value={item.actual_qty} onChange={e => updateItem(i, 'actual_qty', parseFloat(e.target.value) || 0)} className="w-20 border rounded px-2 py-1" /></td><td className={`p-1 text-center ${item.diff_qty !== 0 ? (item.diff_qty > 0 ? 'text-green-600' : 'text-red-600') : ''}`}>{item.diff_qty} {item.diff_qty > 0 ? <span className="text-xs bg-green-100 px-1 rounded">盤盈</span> : item.diff_qty < 0 ? <span className="text-xs bg-red-100 px-1 rounded">盤虧</span> : ''}</td><td className="p-1"><input value={item.diff_reason || ''} onChange={e => updateItem(i, 'diff_reason', e.target.value)} placeholder={item.diff_qty !== 0 ? '請填寫原因' : ''} className={`w-32 border rounded px-2 py-1 ${item.diff_qty !== 0 && !item.diff_reason ? 'border-orange-400 bg-orange-50' : ''}`} /></td><td className="p-1"><input value={item.batch_number} onChange={e => updateItem(i, 'batch_number', e.target.value)} className="w-20 border rounded px-2 py-1" /></td><td className="p-1"><input value={item.notes} onChange={e => updateItem(i, 'notes', e.target.value)} className="w-24 border rounded px-2 py-1" /></td><td className="p-1"><button onClick={() => removeItem(i)} className="text-red-500">X</button></td></tr>))}
        </tbody></table></div>
        <button onClick={addItem} className="mt-2 text-teal-600 hover:underline">+ 新增明細</button>
      </div>
      <div className="flex gap-4 justify-end pt-4 border-t"><button onClick={() => { setShowForm(false); setForm(emptyDoc); setItems([]); setEditing(null); }} className="px-6 py-2 border rounded">取消</button><button onClick={handleSubmit} disabled={loading} className="px-6 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button></div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6"><h1 className="text-2xl font-bold">盤點作業</h1><div className="flex gap-3"><button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">從Excel匯入</button><button onClick={() => setShowForm(true)} className="bg-teal-600 text-white px-4 py-2 rounded-lg">+ 新增盤點單</button></div></div>
      <input placeholder="搜尋..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64 mb-4" />
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr><th className={thStyle}>單據號碼</th><th className={thStyle}>盤點日期</th><th className={thStyle}>倉庫</th><th className={thStyle}>盤點人</th><th className={thStyle}>已過帳</th><th className={thStyle}>備註</th><th className={`${thStyle} text-center`}>操作</th></tr></thead>
        <tbody>{filtered.map(d => (<tr key={d.id} className="border-t hover:bg-gray-50"><td className="px-3 py-2">{d.doc_number}</td><td className="px-3 py-2">{d.take_date}</td><td className="px-3 py-2">{d.warehouse}</td><td className="px-3 py-2">{d.take_person}</td><td className="px-3 py-2">{d.is_closed ? '是' : '否'}</td><td className="px-3 py-2">{d.notes}</td><td className="px-3 py-2 text-center space-x-2"><button onClick={() => handleEdit(d)} className="text-blue-600 hover:underline">編輯</button><button onClick={() => handleDelete(d.id!)} className="text-red-600 hover:underline">刪除</button></td></tr>))}
        {filtered.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">尚無資料</td></tr>}</tbody></table>
      </div>
    </div>
  );
}

// ==================== ADJUSTMENT PAGE ====================
export function AdjustmentsPage() {
  const [list, setList] = useState<StockAdjustment[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<StockAdjustment | null>(null);
  const [items, setItems] = useState<StockAdjustmentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const emptyDoc: StockAdjustment = { doc_number: '', adjust_date: new Date().toISOString().split('T')[0], warehouse: '', adjust_reason: '', employee_id: '', employee_name: '', notes: '' };
  const emptyItem: StockAdjustmentItem = { product_id: '', product_name: '', qty: 0, batch_number: '', notes: '' };
  const [form, setForm] = useState<StockAdjustment>(emptyDoc);

  useEffect(() => { load(); }, []);
  const load = async () => { const { data } = await supabase.from('stock_adjustments').select('*').order('created_at', { ascending: false }); setList(data || []); };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let docId = editing?.id;
      if (editing) { await supabase.from('stock_adjustments').update(form).eq('id', editing.id); }
      else {
        const finalForm = { ...form, doc_number: genDocNumber('AJ') };
        const { data } = await supabase.from('stock_adjustments').insert(finalForm).select().single();
        docId = data?.id;
      }
      if (docId) {
        await supabase.from('stock_adjustment_items').delete().eq('adjustment_id', docId);
        if (items.length > 0) await supabase.from('stock_adjustment_items').insert(items.map(i => ({ ...i, adjustment_id: docId })));
      }
      setShowForm(false); setForm(emptyDoc); setItems([]); setEditing(null); load();
    } finally { setLoading(false); }
  };

  const handleEdit = async (doc: StockAdjustment) => {
    setForm(doc); setEditing(doc);
    const { data } = await supabase.from('stock_adjustment_items').select('*').eq('adjustment_id', doc.id);
    setItems(data || []); setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定刪除？')) return;
    await supabase.from('stock_adjustment_items').delete().eq('adjustment_id', id);
    await supabase.from('stock_adjustments').delete().eq('id', id); load();
  };

  const addItem = () => setItems([...items, { ...emptyItem }]);
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i: number, field: string, val: unknown) => { const newItems = [...items]; (newItems[i] as unknown as Record<string, unknown>)[field] = val; setItems(newItems); };

  const filtered = list.filter(d => d.doc_number.includes(search) || (d.warehouse || '').includes(search));

  const handleFileUploadAdj = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const XLSX = await import('xlsx');
    const data = await file.arrayBuffer();
    const wb = XLSX.read(data);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws) as Record<string, unknown>[];
    setExcelData(rows); setImportStep('preview');
  };
  const resetImportAdj = () => { setShowImport(false); setImportStep('upload'); setExcelData([]); if (fileInputRef.current) fileInputRef.current.value = ''; };
  const executeImportAdj = async () => {
    setImporting(true);
    try {
      for (const row of excelData) {
        const doc = { doc_number: genDocNumber('AJ'), adjust_date: String(row['調整日期'] || new Date().toISOString().split('T')[0]), warehouse: String(row['倉庫'] || ''), adjust_reason: String(row['調整原因'] || '報廢'), employee_id: String(row['員工'] || ''), notes: String(row['備註'] || '') };
        const { data } = await supabase.from('stock_adjustments').insert(doc).select().single();
        if (data?.id) {
          const itemData = { adjustment_id: data.id, product_id: String(row['產品編號'] || ''), product_name: String(row['品名'] || ''), qty: parseFloat(String(row['數量'] || 0)), batch_number: String(row['批號'] || ''), notes: String(row['明細備註'] || '') };
          await supabase.from('stock_adjustment_items').insert(itemData);
        }
      }
      resetImportAdj(); load();
    } finally { setImporting(false); }
  };

  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">從 Excel 匯入調整單</h2><button onClick={resetImportAdj} className="text-gray-500">✕</button></div>
      {importStep === 'upload' && <div className="border-2 border-dashed rounded-lg p-12 text-center"><input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUploadAdj} className="hidden" /><button onClick={() => fileInputRef.current?.click()} className="bg-teal-600 text-white px-6 py-3 rounded-lg">選擇 Excel 檔案</button><p className="text-gray-500 mt-4">支援欄位：調整日期、倉庫、調整原因、員工、產品編號、品名、數量、批號、備註</p></div>}
      {importStep === 'preview' && <div>
        <p className="text-gray-600 mb-4">預覽 {excelData.length} 筆資料</p>
        <div className="overflow-x-auto max-h-64 border rounded mb-6"><table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0"><tr><th className="px-2 py-1">調整日期</th><th className="px-2 py-1">倉庫</th><th className="px-2 py-1">調整原因</th><th className="px-2 py-1">產品編號</th><th className="px-2 py-1">品名</th><th className="px-2 py-1">數量</th></tr></thead><tbody>{excelData.slice(0, 10).map((r, i) => <tr key={i} className="border-t"><td className="px-2 py-1">{String(r['調整日期'] || '')}</td><td className="px-2 py-1">{String(r['倉庫'] || '')}</td><td className="px-2 py-1">{String(r['調整原因'] || '')}</td><td className="px-2 py-1">{String(r['產品編號'] || '')}</td><td className="px-2 py-1">{String(r['品名'] || '')}</td><td className="px-2 py-1">{String(r['數量'] || '')}</td></tr>)}</tbody></table></div>
        <div className="flex gap-4"><button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button><button onClick={executeImportAdj} disabled={importing} className="px-4 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button></div>
      </div>}
    </div></div>
  );

  if (showForm) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯調整單' : '新增調整單'}</h2>
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div><label className="block text-sm font-medium mb-1">單據號碼</label><input value={form.doc_number || '(自動產生)'} disabled className="w-full border rounded px-3 py-2 bg-gray-100" /></div>
        <div><label className="block text-sm font-medium mb-1">單據日期</label><input type="date" value={form.adjust_date} onChange={e => setForm({...form, adjust_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">倉庫</label><WarehouseSelect value={form.warehouse} onChange={v => setForm({...form, warehouse: v})} /></div>
        <div><label className="block text-sm font-medium mb-1">調整原因</label><AdjustmentReasonSelect value={form.adjust_reason} onChange={v => setForm({...form, adjust_reason: v})} onSelect={r => { if (r) setForm(f => ({...f, adjust_type: r.type})); }} className="w-full" /></div>
        <div><label className="block text-sm font-medium mb-1">員工</label><StaffSelect value={form.employee_id} onChange={v => setForm({...form, employee_id: v})} /></div>
        <div className="col-span-3"><label className="block text-sm font-medium mb-1">備註</label><input value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
      </div>
      <div className="mb-4"><h3 className="font-semibold mb-2">產品明細</h3>
        <div className="overflow-x-auto border rounded"><table className="w-full text-sm"><thead className={thBg}><tr><th className={thStyle}>產品編號</th><th className={thStyle}>品名</th><th className={thStyle}>數量</th><th className={thStyle}>批號</th><th className={thStyle}>備註</th><th className={thStyle}></th></tr></thead>
        <tbody>{items.map((item, i) => (<tr key={i} className="border-t"><td className="p-1"><input value={item.product_id} onChange={e => updateItem(i, 'product_id', e.target.value)} className="w-24 border rounded px-2 py-1" /></td><td className="p-1"><input value={item.product_name} onChange={e => updateItem(i, 'product_name', e.target.value)} className="w-full border rounded px-2 py-1" /></td><td className="p-1"><input type="number" value={item.qty} onChange={e => updateItem(i, 'qty', parseFloat(e.target.value) || 0)} className="w-20 border rounded px-2 py-1" /></td><td className="p-1"><input value={item.batch_number} onChange={e => updateItem(i, 'batch_number', e.target.value)} className="w-24 border rounded px-2 py-1" /></td><td className="p-1"><input value={item.notes} onChange={e => updateItem(i, 'notes', e.target.value)} className="w-32 border rounded px-2 py-1" /></td><td className="p-1"><button onClick={() => removeItem(i)} className="text-red-500">✕</button></td></tr>))}
        </tbody></table></div>
        <button onClick={addItem} className="mt-2 text-teal-600 hover:underline">+ 新增明細</button>
      </div>
      <div className="flex gap-4 justify-end pt-4 border-t"><button onClick={() => { setShowForm(false); setForm(emptyDoc); setItems([]); setEditing(null); }} className="px-6 py-2 border rounded">取消</button><button onClick={handleSubmit} disabled={loading} className="px-6 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button></div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6"><h1 className="text-2xl font-bold">調整作業</h1><div className="flex gap-3"><button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">從Excel匯入</button><button onClick={() => setShowForm(true)} className="bg-teal-600 text-white px-4 py-2 rounded-lg">+ 新增調整單</button></div></div>
      <input placeholder="搜尋..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64 mb-4" />
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr><th className={thStyle}>單據號碼</th><th className={thStyle}>日期</th><th className={thStyle}>倉庫</th><th className={thStyle}>調整原因</th><th className={thStyle}>員工</th><th className={thStyle}>備註</th><th className={`${thStyle} text-center`}>操作</th></tr></thead>
        <tbody>{filtered.map(d => (<tr key={d.id} className="border-t hover:bg-gray-50"><td className="px-3 py-2">{d.doc_number}</td><td className="px-3 py-2">{d.adjust_date}</td><td className="px-3 py-2">{d.warehouse}</td><td className="px-3 py-2">{d.adjust_reason}</td><td className="px-3 py-2">{d.employee_id}</td><td className="px-3 py-2">{d.notes}</td><td className="px-3 py-2 text-center space-x-2"><button onClick={() => handleEdit(d)} className="text-blue-600 hover:underline">編輯</button><button onClick={() => handleDelete(d.id!)} className="text-red-600 hover:underline">刪除</button></td></tr>))}
        {filtered.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">尚無資料</td></tr>}</tbody></table>
      </div>
    </div>
  );
}


// Supplier Select Component
export function SupplierSelect({ value, onChange, onSelect, placeholder = '請選擇廠商', className = '' }: {
  value: string; onChange: (val: string, name?: string) => void; onSelect?: (s: any) => void; placeholder?: string; className?: string;
}) {
  const [list, setList] = useState<any[]>([]);
  useEffect(() => {
    supabase.from('suppliers').select('id, code, short_name, full_name, supplier_type, phone, address, payment_method').order('code').then(({ data }) => setList(data || []));
  }, []);
  return (
    <select value={value} onChange={e => {
      const s = list.find(x => x.code === e.target.value);
      onChange(e.target.value, s?.short_name || '');
      if (onSelect) onSelect(s || null);
    }} className={`border rounded px-3 py-2 ${className}`}>
      <option value="">{placeholder}</option>
      {list.map(s => <option key={s.id} value={s.code}>{s.code} {s.short_name}</option>)}
    </select>
  );
}

// Currency Select Component
export function CurrencySelect({ value, onChange, onSelect, className = '' }: {
  value: string; onChange: (val: string) => void; onSelect?: (c: any) => void; className?: string;
}) {
  const [list, setList] = useState<any[]>([]);
  useEffect(() => { supabase.from('currencies').select('*').eq('is_active', true).order('is_default', { ascending: false }).then(({ data }) => setList(data || [])); }, []);
  return (
    <select value={value} onChange={e => {
      const c = list.find(x => x.code === e.target.value);
      onChange(e.target.value);
      if (onSelect) onSelect(c || null);
    }} className={`border rounded px-3 py-2 ${className}`}>
      <option value="">請選擇幣別</option>
      {list.map(c => <option key={c.id} value={c.code}>{c.code} - {c.name}</option>)}
    </select>
  );
}

// Payment Method Select Component
export function PaymentMethodSelect({ value, onChange, onSelect, type = 'all', className = '' }: {
  value: string; onChange: (val: string) => void; onSelect?: (p: any) => void; type?: 'all' | 'receipt' | 'payment'; className?: string;
}) {
  const [list, setList] = useState<any[]>([]);
  useEffect(() => {
    let query = supabase.from('payment_methods').select('*, accounting_subjects(code, name)').eq('is_active', true);
    if (type === 'receipt') query = query.eq('type', '收款');
    else if (type === 'payment') query = query.eq('type', '付款');
    query.order('code').then(({ data }) => setList(data || []));
  }, [type]);
  return (
    <select value={value} onChange={e => {
      const p = list.find(x => x.code === e.target.value);
      onChange(e.target.value);
      if (onSelect) onSelect(p || null);
    }} className={`border rounded px-3 py-2 ${className}`}>
      <option value="">請選擇</option>
      {list.map(p => <option key={p.id} value={p.code}>{p.code} - {p.name}</option>)}
    </select>
  );
}

// Adjustment Reason Select Component
export function AdjustmentReasonSelect({ value, onChange, onSelect, className = '' }: {
  value: string; onChange: (val: string) => void; onSelect?: (r: any) => void; className?: string;
}) {
  const [list, setList] = useState<any[]>([]);
  useEffect(() => { supabase.from('adjustment_reasons').select('*').eq('is_active', true).order('code').then(({ data }) => setList(data || [])); }, []);
  return (
    <select value={value} onChange={e => {
      const r = list.find(x => x.code === e.target.value);
      onChange(e.target.value);
      if (onSelect) onSelect(r || null);
    }} className={`border rounded px-3 py-2 ${className}`}>
      <option value="">請選擇原因</option>
      {list.map(r => <option key={r.id} value={r.code}>{r.name} ({r.type})</option>)}
    </select>
  );
}

// Staff Select for purchases
function StaffSelectPO({ value, onChange, placeholder = '請選擇人員', className = '' }: {
  value: string; onChange: (val: string, name?: string) => void; placeholder?: string; className?: string;
}) {
  const [list, setList] = useState<StaffMember[]>([]);
  useEffect(() => {
    supabase.from('staff_members').select('*').eq('status', '在職').order('employee_id').then(({ data }) => setList(data || []));
  }, []);
  return (
    <select value={value} onChange={e => {
      const s = list.find(x => x.employee_id === e.target.value);
      onChange(e.target.value, s?.name || '');
    }} className={`border rounded px-3 py-2 ${className}`}>
      <option value="">{placeholder}</option>
      {list.map(s => <option key={s.id} value={s.employee_id}>{s.employee_id} - {s.name}</option>)}
    </select>
  );
}

// Warehouse Select for purchases
function WarehouseSelectPO({ value, onChange, placeholder = '請選擇倉庫', className = '' }: {
  value: string; onChange: (val: string, name?: string) => void; placeholder?: string; className?: string;
}) {
  const [list, setList] = useState<Warehouse[]>([]);
  useEffect(() => {
    supabase.from('warehouses').select('*').eq('status', '啟用').order('warehouse_id').then(({ data }) => setList(data || []));
  }, []);
  return (
    <select value={value} onChange={e => {
      const w = list.find(x => x.warehouse_id === e.target.value);
      onChange(e.target.value, w?.warehouse_name || '');
    }} className={`border rounded px-3 py-2 ${className}`}>
      <option value="">{placeholder}</option>
      {list.map(w => <option key={w.id} value={w.warehouse_id}>{w.warehouse_id} {w.warehouse_name}</option>)}
    </select>
  );
}

// Purchase Order Excel fields
const PO_IMPORT_FIELDS = [
  { key: 'order_date', label: '單據日期' },
  { key: 'supplier_id', label: '廠商' },
  { key: 'employee_id', label: '業務' },
  { key: 'product_id', label: '產品編號' },
  { key: 'product_name', label: '品名' },
  { key: 'unit', label: '單位' },
  { key: 'qty', label: '數量' },
  { key: 'unit_price', label: '單價' },
  { key: 'amount', label: '金額' },
  { key: 'purchase_order_ref', label: '採購訂單' },
  { key: 'warehouse_id', label: '倉庫' },
  { key: 'doc_number', label: '進貨單號' },
  { key: 'notes', label: '備註' },
];

// ==================== PURCHASE ORDERS PAGE ====================
export function PurchaseOrdersPage() {
  const [list, setList] = useState<PurchaseOrder[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PurchaseOrder | null>(null);
  const [items, setItems] = useState<PurchaseOrderItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [supplierFilter, setSupplierFilter] = useState('');
  
  // Import states
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [excelColumns, setExcelColumns] = useState<string[]>([]);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getDefaultAccountMonth = () => { const d = new Date(); return `${d.getFullYear() - 1911}.${String(d.getMonth() + 1).padStart(2, '0')}`; };
  const emptyDoc: PurchaseOrder = { doc_number: '', order_date: new Date().toISOString().split('T')[0], supplier_id: '', supplier_name: '', supplier_order_no: '', employee_id: '', employee_name: '', purchase_method: '', delivery_address: '', payment_method: '', warehouse_id: '', warehouse_name: '', account_month: getDefaultAccountMonth(), tax_type: '應稅', po_no: '', discount: 0, net_amount: 0, currency: 'TWD', tax_amount: 0, exchange_rate: 1, total_amount: 0, purchase_order_ref: '', notes: '', status: 'draft' };
  const emptyItem: PurchaseOrderItem = { product_id: '', product_name: '', unit: '', qty: 0, unit_price: 0, discount_percent: 0, amount: 0, batch_number: '', expiry_date: '', current_stock: 0, notes: '' };
  const [form, setForm] = useState<PurchaseOrder>(emptyDoc);

  useEffect(() => { load(); }, [dateFrom, dateTo, supplierFilter]);
  
  const load = async () => {
    let q = supabase.from('purchase_orders').select('*').order('created_at', { ascending: false });
    if (dateFrom) q = q.gte('order_date', dateFrom);
    if (dateTo) q = q.lte('order_date', dateTo);
    if (supplierFilter) q = q.eq('supplier_id', supplierFilter);
    const { data } = await q;
    setList(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Auto-create new products if needed
      const processedItems = [...items];
      for (let i = 0; i < processedItems.length; i++) {
        const item = processedItems[i];
        if (!item.product_id && item.product_name) {
          // Generate new product code
          const newCode = 'P' + Date.now().toString().slice(-8) + String(i).padStart(2, '0');
          const newProduct = {
            code: newCode,
            name: item.product_name,
            unit: item.unit || '\u500b',
            cost_price: item.unit_price || 0,
            selling_price: item.unit_price || 0,
            status: 'active'
          };
          await supabase.from('products').insert(newProduct);
          processedItems[i] = { ...item, product_id: newCode };
        }
      }
      const total = processedItems.reduce((s, i) => s + (i.amount || 0), 0);
      const finalForm = { ...form, total_amount: total };
      let docId = editing?.id;
      if (editing) {
        await supabase.from('purchase_orders').update(finalForm).eq('id', editing.id);
      } else {
        finalForm.doc_number = genDocNumber('TI');
        const { data } = await supabase.from('purchase_orders').insert(finalForm).select().single();
        docId = data?.id;
      }
      if (docId) {
        await supabase.from('purchase_order_items').delete().eq('purchase_order_id', docId);
        if (processedItems.length > 0) await supabase.from('purchase_order_items').insert(processedItems.map(i => ({ ...i, purchase_order_id: docId })));
        // 更新产品平均成本 (加权平均法)
        for (const item of processedItems) {
          if (item.product_id && item.qty > 0) {
            const { data: prod } = await supabase.from('products').select('code, avg_cost, stock_qty').eq('code', item.product_id).single();
            if (prod) {
              const oldQty = prod.stock_qty || 0;
              const oldCost = prod.avg_cost || 0;
              const newQty = item.qty;
              const newCost = item.unit_price || 0;
              const newAvgCost = oldQty + newQty > 0 ? (oldQty * oldCost + newQty * newCost) / (oldQty + newQty) : newCost;
              await supabase.from('products').update({ avg_cost: Math.round(newAvgCost * 100) / 100 }).eq('code', item.product_id);
            }
          }
        }
      }
      setShowForm(false); setForm(emptyDoc); setItems([]); setEditing(null); load();
    } finally { setLoading(false); }
  };

  const handleEdit = async (doc: PurchaseOrder) => {
    setForm(doc); setEditing(doc);
    const { data } = await supabase.from('purchase_order_items').select('*').eq('purchase_order_id', doc.id);
    setItems(data || []); setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定刪除此進貨單？')) return;
    await supabase.from('purchase_order_items').delete().eq('purchase_order_id', id);
    await supabase.from('purchase_orders').delete().eq('id', id); load();
  };

  const addItem = () => setItems([...items, { ...emptyItem }]);
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i: number, field: string, val: unknown) => {
    const newItems = [...items];
    (newItems[i] as unknown as Record<string, unknown>)[field] = val;
    if (field === 'qty' || field === 'unit_price' || field === 'discount_percent') {
      const base = (newItems[i].qty || 0) * (newItems[i].unit_price || 0);
      const disc = newItems[i].discount_percent || 0;
      newItems[i].amount = base * (1 - disc / 100);
    }
    setItems(newItems);
    // Update form totals
    const netAmt = newItems.reduce((s, it) => s + (it.amount || 0), 0);
    const taxRate = getTaxRate(form.tax_type || '應稅');
    const taxAmt = Math.round(netAmt * taxRate);
    setForm(f => ({ ...f, net_amount: netAmt, tax_amount: taxAmt, total_amount: netAmt + taxAmt - (f.discount || 0) }));
  };
  const selectPurchaseProduct = (i: number, p: Partial<Product> | null) => {
    if (p) {
      const newItems = [...items];
      newItems[i] = { ...newItems[i], product_id: p.code || '', product_name: p.name || '', unit: p.unit || '', unit_price: p.cost_price || 0 };
      const base = (newItems[i].qty || 0) * (newItems[i].unit_price || 0);
      newItems[i].amount = base * (1 - (newItems[i].discount_percent || 0) / 100);
      setItems(newItems);
    }
  };

  // Excel import handlers
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target?.result, { type: 'binary' });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as unknown[][];
      // Find header row (contains 單據日期, 廠商, etc.)
      let headerIdx = 0;
      for (let i = 0; i < Math.min(10, json.length); i++) {
        const row = json[i] as string[];
        if (row && row.some(c => c === '單據日期' || c === '廠商')) { headerIdx = i; break; }
      }
      const headers = (json[headerIdx] as string[]).map(h => String(h || '').trim());
      const dataRows = json.slice(headerIdx + 1).filter(r => (r as unknown[]).some(c => c)).map(row => {
        const obj: Record<string, unknown> = {};
        headers.forEach((h, idx) => { if (h) obj[h] = (row as unknown[])[idx]; });
        return obj;
      });
      if (dataRows.length > 0) {
        setExcelColumns(headers.filter(h => h));
        setExcelData(dataRows);
        const auto: Record<string, string> = {};
        PO_IMPORT_FIELDS.forEach(f => {
          const m = headers.find(h => h === f.label || h.includes(f.label));
          if (m) auto[f.key] = m;
        });
        setFieldMapping(auto);
        setImportStep('mapping');
      }
    };
    reader.readAsBinaryString(file);
  };

  const parseExcelDate = (val: unknown): string => {
    if (!val) return '';
    if (typeof val === 'number') {
      const d = new Date((val - 25569) * 86400 * 1000);
      return d.toISOString().split('T')[0];
    }
    const s = String(val);
    // Handle ROC date format like 111.05.01
    const m = s.match(/(\d+)\.(\d+)\.(\d+)/);
    if (m) {
      const y = parseInt(m[1]) + 1911;
      return `${y}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`;
    }
    return s;
  };

  const executeImport = async () => {
    if (!fieldMapping.doc_number) { alert('請至少對應「進貨單號」欄位'); return; }
    setImporting(true);
    try {
      // Group by doc_number
      const grouped: Record<string, { header: Record<string, unknown>; items: Record<string, unknown>[] }> = {};
      excelData.forEach(row => {
        const docNum = String(row[fieldMapping.doc_number] || '').trim();
        if (!docNum) return;
        if (!grouped[docNum]) {
          grouped[docNum] = {
            header: {
              doc_number: docNum,
              order_date: parseExcelDate(row[fieldMapping.order_date]),
              supplier_id: String(row[fieldMapping.supplier_id] || '').trim(),
              supplier_name: String(row[fieldMapping.supplier_id] || '').trim(),
              employee_id: String(row[fieldMapping.employee_id] || '').trim(),
              employee_name: String(row[fieldMapping.employee_id] || '').trim(),
              warehouse_id: String(row[fieldMapping.warehouse_id] || '').trim(),
              warehouse_name: String(row[fieldMapping.warehouse_id] || '').trim(),
              purchase_order_ref: String(row[fieldMapping.purchase_order_ref] || '').trim(),
              notes: String(row[fieldMapping.notes] || '').trim(),
              status: 'draft',
            },
            items: []
          };
        }
        grouped[docNum].items.push({
          product_id: String(row[fieldMapping.product_id] || '').trim(),
          product_name: String(row[fieldMapping.product_name] || '').trim(),
          unit: String(row[fieldMapping.unit] || '').trim(),
          qty: parseFloat(String(row[fieldMapping.qty])) || 0,
          unit_price: parseFloat(String(row[fieldMapping.unit_price])) || 0,
          amount: parseFloat(String(row[fieldMapping.amount])) || 0,
        });
      });

      let cnt = 0;
      for (const docNum of Object.keys(grouped)) {
        const g = grouped[docNum];
        const total = g.items.reduce((s, i) => s + (parseFloat(String(i.amount)) || 0), 0);
        const headerData = { ...g.header, total_amount: total };
        
        // Upsert header
        const { data: existing } = await supabase.from('purchase_orders').select('id').eq('doc_number', docNum).single();
        let poId: string;
        if (existing) {
          await supabase.from('purchase_orders').update(headerData).eq('id', existing.id);
          poId = existing.id;
        } else {
          const { data: newDoc } = await supabase.from('purchase_orders').insert(headerData).select().single();
          poId = newDoc?.id;
        }
        
        if (poId) {
          await supabase.from('purchase_order_items').delete().eq('purchase_order_id', poId);
          await supabase.from('purchase_order_items').insert(g.items.map(i => ({ ...i, purchase_order_id: poId })));
        }
        cnt++;
      }
      alert(`成功匯入 ${cnt} 筆進貨單`);
      resetImport(); load();
    } catch (err) { alert('匯入失敗: ' + (err instanceof Error ? err.message : '')); }
    finally { setImporting(false); }
  };

  const resetImport = () => {
    setShowImport(false); setImportStep('upload'); setExcelData([]); setExcelColumns([]);
    setFieldMapping({}); if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const filtered = list.filter(d => d.doc_number.includes(search) || (d.supplier_name || '').includes(search));

  // Import dialog
  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">從 Excel 匯入進貨單</h2><button onClick={resetImport} className="text-gray-500">✕</button></div>
      <div className="flex items-center mb-8">{['upload', 'mapping', 'preview'].map((s, i) => (
        <div key={s} className="flex items-center"><div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${importStep === s ? 'bg-teal-600 text-white' : 'bg-gray-200'}`}>{i + 1}</div>
        <span className="ml-2 mr-4 text-sm">{s === 'upload' ? '上傳' : s === 'mapping' ? '對應' : '預覽'}</span>{i < 2 && <div className="w-8 h-0.5 bg-gray-300 mr-4" />}</div>
      ))}</div>
      {importStep === 'upload' && <div className="border-2 border-dashed rounded-lg p-12 text-center"><input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" /><button onClick={() => fileInputRef.current?.click()} className="bg-teal-600 text-white px-6 py-2 rounded-lg">選擇檔案</button><p className="mt-4 text-gray-500">支援 .xlsx, .xls 格式</p></div>}
      {importStep === 'mapping' && <div><p className="text-gray-600 mb-4">請將 Excel 欄位對應到資料庫欄位：</p><div className="grid grid-cols-2 gap-3 mb-6 max-h-80 overflow-y-auto">{PO_IMPORT_FIELDS.map(f => (<div key={f.key} className="flex items-center gap-2"><label className="w-24 text-sm">{f.label}</label><select value={fieldMapping[f.key] || ''} onChange={e => setFieldMapping({...fieldMapping, [f.key]: e.target.value})} className="flex-1 border rounded px-2 py-1 text-sm"><option value="">--</option>{excelColumns.map(c => <option key={c} value={c}>{c}</option>)}</select></div>))}</div><div className="flex gap-4"><button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button><button onClick={() => setImportStep('preview')} className="px-4 py-2 bg-teal-600 text-white rounded">下一步</button></div></div>}
      {importStep === 'preview' && <div><p className="text-gray-600 mb-4">預覽前 10 筆資料：</p><div className="overflow-x-auto mb-4 border rounded max-h-64"><table className="w-full text-sm"><thead className={thBg}><tr><th className={thStyle}>單號</th><th className={thStyle}>日期</th><th className={thStyle}>廠商</th><th className={thStyle}>產品</th><th className={thStyle}>數量</th><th className={thStyle}>金額</th></tr></thead><tbody>{excelData.slice(0, 10).map((r, i) => <tr key={i} className="border-t"><td className="px-2 py-1">{String(r[fieldMapping.doc_number] || '')}</td><td className="px-2 py-1">{String(r[fieldMapping.order_date] || '')}</td><td className="px-2 py-1">{String(r[fieldMapping.supplier_id] || '')}</td><td className="px-2 py-1">{String(r[fieldMapping.product_name] || '')}</td><td className="px-2 py-1">{String(r[fieldMapping.qty] || '')}</td><td className="px-2 py-1">{String(r[fieldMapping.amount] || '')}</td></tr>)}</tbody></table></div><p className="text-sm text-gray-500 mb-4">共 {excelData.length} 筆明細資料</p><div className="flex gap-4"><button onClick={() => setImportStep('mapping')} className="px-4 py-2 border rounded">上一步</button><button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button></div></div>}
    </div></div>
  );

  // Form dialog
  if (showForm) return (
    <div className="p-6"><div className="max-w-6xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯進貨單' : '新增進貨單'}</h2>
      <div className="grid grid-cols-2 gap-x-8 gap-y-3 mb-6">
        {/* 左欄 */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">單據號碼</label><input value={form.doc_number || '(AI自動產生)'} disabled className="w-full border rounded px-3 py-2 bg-gray-100 text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1">單據日期</label><input type="date" value={form.order_date} onChange={e => setForm({...form, order_date: e.target.value})} className="w-full border rounded px-3 py-2 text-sm" /></div>
          </div>
          <div><label className="block text-sm font-medium mb-1">廠商</label><SupplierSelect value={form.supplier_id} onChange={(v, n) => setForm({...form, supplier_id: v, supplier_name: n || ''})} onSelect={(s) => { if (s) setForm(f => ({...f, delivery_address: s.address || '', payment_method: s.payment_method || '', supplier_phone: s.phone || '', supplier_category: s.supplier_type || ''})); }} className="w-full" /></div>
          <div><label className="block text-sm font-medium mb-1">廠商單號</label><input value={form.supplier_order_no || ''} onChange={e => setForm({...form, supplier_order_no: e.target.value})} className="w-full border rounded px-3 py-2 text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">業務編號</label><StaffSelectPO value={form.employee_id} onChange={(v, n) => setForm({...form, employee_id: v, employee_name: n || ''})} /></div>
          <div><label className="block text-sm font-medium mb-1">進貨方式</label><select value={form.purchase_method || ''} onChange={e => setForm({...form, purchase_method: e.target.value})} className="w-full border rounded px-3 py-2 text-sm"><option value="">請選擇</option><option value="送貨">送貨</option><option value="自取">自取</option><option value="空運">空運</option><option value="海運">海運</option></select></div>
          <div><label className="block text-sm font-medium mb-1">交貨地址</label><input value={form.delivery_address || ''} onChange={e => setForm({...form, delivery_address: e.target.value})} className="w-full border rounded px-3 py-2 text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">付款方式</label><PaymentMethodSelect value={form.payment_method || ''} onChange={v => setForm({...form, payment_method: v})} onSelect={p => { if (p) setForm(f => ({...f, accounting_subject: p.accounting_subjects?.name || '', fee_rate: p.fee_rate || 0})); }} type="payment" className="w-full text-sm" /></div>
        </div>
        {/* 右欄 */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">倉庫</label><WarehouseSelectPO value={form.warehouse_id} onChange={(v, n) => setForm({...form, warehouse_id: v, warehouse_name: n || ''})} /></div>
            <div><label className="block text-sm font-medium mb-1">帳款月份</label><input value={form.account_month || ''} onChange={e => setForm({...form, account_month: e.target.value})} placeholder="如:114.01" className="w-full border rounded px-3 py-2 text-sm" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">稅別</label><select value={form.tax_type || '應稅'} onChange={e => setForm({...form, tax_type: e.target.value})} className="w-full border rounded px-3 py-2 text-sm">{TAX_TYPE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}</select></div>
            <div><label className="block text-sm font-medium mb-1">採購單號</label><input value={form.po_no || ''} onChange={e => setForm({...form, po_no: e.target.value})} className="w-full border rounded px-3 py-2 text-sm" /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="block text-sm font-medium mb-1">折讓</label><input type="number" value={form.discount || 0} onChange={e => setForm({...form, discount: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2 text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1">幣別</label><CurrencySelect value={form.currency || 'TWD'} onChange={v => setForm({...form, currency: v})} onSelect={c => { if (c) setForm(f => ({...f, exchange_rate: parseFloat(c.exchange_rate) || 1})); }} className="w-full text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1">匯率</label><input type="number" step="0.0001" value={form.exchange_rate || 1} onChange={e => setForm({...form, exchange_rate: parseFloat(e.target.value) || 1})} className="w-full border rounded px-3 py-2 text-sm" /></div>
          </div>
          <div className="grid grid-cols-3 gap-3 bg-gray-50 p-3 rounded">
            <div><label className="block text-sm font-medium mb-1">進貨淨額</label><input type="number" value={form.net_amount || 0} readOnly className="w-full border rounded px-3 py-2 text-sm bg-gray-100" /></div>
            <div><label className="block text-sm font-medium mb-1">稅額</label><input type="number" value={form.tax_amount || 0} readOnly className="w-full border rounded px-3 py-2 text-sm bg-gray-100" /></div>
            <div><label className="block text-sm font-medium mb-1">進貨總額</label><input type="number" value={form.total_amount || 0} readOnly className="w-full border rounded px-3 py-2 text-sm bg-gray-100 font-bold" /></div>
          </div>
          <div><label className="block text-sm font-medium mb-1">備註</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2 text-sm" rows={2} /></div>
        </div>
      </div>
      <div className="mb-4"><h3 className="font-semibold mb-2">產品明細</h3>
        <div className="overflow-x-auto border rounded"><table className="w-full text-sm"><thead className={thBg}><tr><th className={thStyle}>產品編號</th><th className={thStyle}>品名</th><th className={thStyle}>單位</th><th className={thStyle}>數量</th><th className={thStyle}>單價</th><th className={thStyle}>折扣%</th><th className={thStyle}>金額</th><th className={thStyle}>庫存</th><th className={thStyle}>備註</th><th className={thStyle}></th></tr></thead>
        <tbody>{items.map((item, i) => (<tr key={i} className="border-t">
          <td className="p-1"><ProductSelect value={item.product_id} onChange={v => updateItem(i, 'product_id', v)} onSelect={p => selectPurchaseProduct(i, p)} className="w-28 text-xs" /></td>
          <td className="p-1"><input value={item.product_name} readOnly className="w-32 border rounded px-2 py-1 text-xs bg-gray-50" /></td>
          <td className="p-1"><input value={item.unit} readOnly className="w-14 border rounded px-2 py-1 text-xs bg-gray-50" /></td>
          <td className="p-1"><input type="number" value={item.qty} onChange={e => updateItem(i, 'qty', parseFloat(e.target.value) || 0)} className="w-16 border rounded px-2 py-1 text-xs" /></td>
          <td className="p-1"><input type="number" value={item.unit_price} onChange={e => updateItem(i, 'unit_price', parseFloat(e.target.value) || 0)} className="w-20 border rounded px-2 py-1 text-xs" /></td>
          <td className="p-1"><input type="number" value={item.discount_percent || 0} onChange={e => updateItem(i, 'discount_percent', parseFloat(e.target.value) || 0)} className="w-14 border rounded px-2 py-1 text-xs" /></td>
          <td className="p-1 text-right font-medium text-xs">{item.amount?.toLocaleString()}</td>
          <td className="p-1 text-center text-xs text-gray-500">{item.current_stock || 0}</td>
          <td className="p-1"><input value={item.notes || ''} onChange={e => updateItem(i, 'notes', e.target.value)} className="w-20 border rounded px-2 py-1 text-xs" /></td>
          <td className="p-1"><button onClick={() => removeItem(i)} className="text-red-500">✕</button></td>
        </tr>))}</tbody></table></div>
        <button onClick={addItem} className="mt-2 text-teal-600 hover:underline text-sm">+ 新增明細</button>
      </div>
      <div className="flex gap-4 justify-end pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyDoc); setItems([]); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading} className="px-6 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  // List view
  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">進貨單</h1>
        <div className="flex gap-3">
          <button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">從Excel匯入</button>
          <button onClick={() => setShowForm(true)} className="bg-teal-600 text-white px-4 py-2 rounded-lg">+ 新增進貨單</button>
        </div>
      </div>
      <div className="flex flex-wrap gap-4 mb-4">
        <input placeholder="搜尋單號/廠商..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">日期:</span>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border rounded px-3 py-2" />
          <span>~</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border rounded px-3 py-2" />
        </div>
        <SupplierSelect value={supplierFilter} onChange={v => setSupplierFilter(v)} placeholder="全部廠商" className="w-48" />
        {(dateFrom || dateTo || supplierFilter) && <button onClick={() => { setDateFrom(''); setDateTo(''); setSupplierFilter(''); }} className="text-sm text-gray-500 hover:underline">清除篩選</button>}
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr><th className={thStyle}>進貨單號</th><th className={thStyle}>日期</th><th className={thStyle}>廠商</th><th className={thStyle}>倉庫</th><th className={thStyle}>業務</th><th className={thStyle}>金額</th><th className={thStyle}>狀態</th><th className={`${thStyle} text-center`}>操作</th></tr></thead>
        <tbody>{filtered.map(d => (<tr key={d.id} className="border-t hover:bg-gray-50">
          <td className="px-3 py-2 font-medium">{d.doc_number}</td>
          <td className="px-3 py-2">{d.order_date}</td>
          <td className="px-3 py-2">{d.supplier_name || d.supplier_id}</td>
          <td className="px-3 py-2">{d.warehouse_name || d.warehouse_id}</td>
          <td className="px-3 py-2">{d.employee_name || d.employee_id}</td>
          <td className="px-3 py-2 text-right">${d.total_amount?.toLocaleString()}</td>
          <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${d.status === 'confirmed' ? 'bg-green-100 text-green-800' : d.status === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-gray-100'}`}>{d.status === 'confirmed' ? '已確認' : d.status === 'cancelled' ? '已取消' : '草稿'}</span></td>
          <td className="px-3 py-2 text-center space-x-2"><button onClick={() => handleEdit(d)} className="text-blue-600 hover:underline">編輯</button><button onClick={() => handleDelete(d.id!)} className="text-red-600 hover:underline">刪除</button></td>
        </tr>))}
        {filtered.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚無進貨單資料</td></tr>}</tbody></table>
      </div>
    </div>
  );
}


// ==================== SALES ORDERS PAGE ====================
interface Customer { id?: string; customer_id: string; short_name: string; full_name: string; }

function CustomerSelect({ value, onChange, onSelect, placeholder = '請選擇客戶', className = '' }: {
  value: string; onChange: (val: string) => void; onSelect?: (c: any) => void; placeholder?: string; className?: string;
}) {
  const [list, setList] = useState<any[]>([]);
  useEffect(() => { supabase.from('customers').select('id, customer_id, short_name, full_name, customer_type, region, phone, shipping_address, payment_method').order('customer_id').then(({ data }) => setList(data || [])); }, []);
  return (
    <select value={value} onChange={e => {
      const c = list.find(x => x.customer_id === e.target.value);
      onChange(e.target.value);
      if (onSelect) onSelect(c || null);
    }} className={`border rounded px-3 py-2 ${className}`}>
      <option value="">{placeholder}</option>
      {list.map(c => <option key={c.id} value={c.customer_id}>{c.customer_id} - {c.short_name || c.full_name}</option>)}
    </select>
  );
}

// Tax type options
const TAX_TYPE_OPTIONS = [
  { value: '應稅', label: '應稅(5%)', rate: 0.05 },
  { value: '零稅率', label: '零稅率', rate: 0 },
  { value: '免稅', label: '免稅', rate: 0 },
];

const getTaxRate = (taxType: string) => {
  const opt = TAX_TYPE_OPTIONS.find(o => o.value === taxType);
  return opt?.rate || 0;
};

// Searchable Product Select with create-new capability
function ProductSelect({ value, onChange, onSelect, className = '', onCreateNew }: {
  value: string; onChange: (val: string) => void; onSelect?: (p: Partial<Product> | null) => void; className?: string; onCreateNew?: (name: string) => void;
}) {
  const [list, setList] = useState<Partial<Product>[]>([]);
  const [searchText, setSearchText] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.from('products').select('id, code, name, unit, selling_price, cost_price, color, brand, origin, certification').eq('status', 'active').order('code').then(({ data }) => setList(data || []));
  }, []);

  useEffect(() => {
    // Set initial display text
    if (value && list.length > 0) {
      const found = list.find(p => p.code === value);
      if (found) setSearchText(`${found.code} - ${found.name}`);
    }
  }, [value, list]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node) && inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = list.filter(p => 
    (p.code || '').toLowerCase().includes(searchText.toLowerCase()) ||
    (p.name || '').toLowerCase().includes(searchText.toLowerCase())
  );

  const handleSelect = (p: Partial<Product>) => {
    setSearchText(`${p.code} - ${p.name}`);
    onChange(p.code || '');
    setIsNewProduct(false);
    if (onSelect) onSelect(p);
    setShowDropdown(false);
  };

  const handleInputChange = (text: string) => {
    setSearchText(text);
    setShowDropdown(true);
    // Check if it's a new product
    const exactMatch = list.find(p => p.code === text || p.name === text || `${p.code} - ${p.name}` === text);
    if (!exactMatch && text.trim()) {
      setIsNewProduct(true);
      onChange(''); // Clear code since it's new
      if (onSelect) onSelect({ name: text.trim() }); // Pass name for new product
    } else if (exactMatch) {
      setIsNewProduct(false);
      onChange(exactMatch.code || '');
      if (onSelect) onSelect(exactMatch);
    }
  };

  const handleCreateNew = () => {
    if (onCreateNew && searchText.trim()) {
      onCreateNew(searchText.trim());
      setShowDropdown(false);
    }
  };

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="text"
        value={searchText}
        onChange={e => handleInputChange(e.target.value)}
        onFocus={() => setShowDropdown(true)}
        placeholder="搜尋或輸入產品"
        className={`border rounded px-2 py-1 ${className} ${isNewProduct ? 'border-orange-400 bg-orange-50' : ''}`}
      />
      {isNewProduct && <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-orange-600">新</span>}
      {showDropdown && (
        <div ref={dropdownRef} className="absolute z-50 w-full mt-1 bg-white border rounded shadow-lg max-h-48 overflow-y-auto">
          {filtered.length > 0 ? (
            filtered.slice(0, 20).map(p => (
              <div key={p.id} onClick={() => handleSelect(p)} className="px-2 py-1 hover:bg-teal-50 cursor-pointer text-sm">
                {p.code} - {p.name}
              </div>
            ))
          ) : (
            <div className="px-2 py-2 text-sm text-gray-500">
              {searchText.trim() ? (
                <div>
                  <p>找不到符合的產品</p>
                  {onCreateNew && (
                    <button onClick={handleCreateNew} className="mt-1 text-teal-600 hover:underline">+ 新增「{searchText}」為新產品</button>
                  )}
                </div>
              ) : '請輸入產品編號或名稱'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const SALES_ORDER_FIELDS = [
  { key: 'doc_number', label: '銷貨單號', required: true },
  { key: 'order_date', label: '單據日期', required: false },
  { key: 'ship_date', label: '出貨日期', required: false },
  { key: 'customer_id', label: '客戶', required: false },
  { key: 'employee_id', label: '業務', required: false },
  { key: 'warehouse_id', label: '倉庫', required: false },
  { key: 'sales_order_ref', label: '訂單號', required: false },
  { key: 'notes', label: '備註', required: false },
];

const SALES_ITEM_FIELDS = [
  { key: 'product_id', label: '產品編號', required: false },
  { key: 'product_name', label: '品名', required: false },
  { key: 'unit', label: '單位', required: false },
  { key: 'qty', label: '數量', required: false },
  { key: 'unit_price', label: '單價', required: false },
  { key: 'discount', label: '折扣%', required: false },
  { key: 'amount', label: '金額', required: false },
  { key: 'batch_number', label: '批號', required: false },
  { key: 'label_number', label: '標章號碼', required: false },
  { key: 'notes', label: '備註', required: false },
];

// Using SalesOrderItem and SalesOrder from types.ts

export function SalesOrdersPage() {
  const [list, setList] = useState<SalesOrder[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<SalesOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [customerFilter, setCustomerFilter] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [excelColumns, setExcelColumns] = useState<string[]>([]);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // 對帳相關狀態
  const [reconciliationFilter, setReconciliationFilter] = useState('');
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());
  const [showReconcileModal, setShowReconcileModal] = useState(false);
  const [reconcileNotes, setReconcileNotes] = useState('');
  const [reconcileStatus, setReconcileStatus] = useState('已確認');
  const [labelImports, setLabelImports] = useState<{id: string; roll_number: string; start_number: number; end_number: number; remaining_sheets: number}[]>([]);

  const getDefaultMonth = () => { const d = new Date(); return `${d.getFullYear() - 1911}.${String(d.getMonth() + 1).padStart(2, '0')}`; };
  const emptyDoc: SalesOrder = { doc_number: genDocNumber('AV'), order_date: new Date().toISOString().split('T')[0], ship_date: '', customer_id: '', employee_id: '', shipping_method: '', ref_order_no: '', delivery_address: '', warehouse_id: '', account_month: getDefaultMonth(), collection_method: '', currency: 'TWD', discount: 0, tax_type: '應稅', net_amount: 0, tax_amount: 0, exchange_rate: 1, total_amount: 0, receivable_balance: 0, sales_order_ref: '', discount_rate: 0, discount_amount: 0, notes: '', status: '草稿' };
  const emptyItem: SalesOrderItem = { product_id: '', product_name: '', unit: '', qty: 0, unit_price: 0, discount_percent: 0, discount: 0, amount: 0, batch_number: '', label_number: '', notes: '', label_type: '', single_label_number: 0, label_start: 0, label_end: 0, label_import_batch: '' };
  const [form, setForm] = useState<SalesOrder>(emptyDoc);
  const [items, setItems] = useState<SalesOrderItem[]>([emptyItem]);

  useEffect(() => { load(); }, [dateFrom, dateTo, customerFilter]);

  const load = async () => {
    let q = supabase.from('sales_orders').select('*').order('created_at', { ascending: false });
    if (dateFrom) q = q.gte('order_date', dateFrom);
    if (dateTo) q = q.lte('order_date', dateTo);
    if (customerFilter) q = q.eq('customer_id', customerFilter);
    const { data } = await q;
    // Enrich with names
    const customers = (await supabase.from('customers').select('customer_id, short_name')).data || [];
    const staff = (await supabase.from('staff_members').select('employee_id, name')).data || [];
    const whs = (await supabase.from('warehouses').select('warehouse_id, warehouse_name')).data || [];
    const lblImports = (await supabase.from('organic_label_imports').select('id, roll_number, start_number, end_number, remaining_sheets').gt('remaining_sheets', 0)).data || [];
    setLabelImports(lblImports);
    const enriched = (data || []).map((d: SalesOrder) => ({
      ...d,
      customer_name: customers.find((c: { customer_id: string }) => c.customer_id === d.customer_id)?.short_name || d.customer_id,
      employee_name: staff.find((s: { employee_id: string }) => s.employee_id === d.employee_id)?.name || d.employee_id,
      warehouse_name: whs.find((w: { warehouse_id: string }) => w.warehouse_id === d.warehouse_id)?.warehouse_name || d.warehouse_id,
    }));
    setList(enriched);
  };

  const calcItems = (its: SalesOrderItem[]) => its.map(i => ({ ...i, amount: Math.round(i.qty * i.unit_price * (100 - (i.discount || 0)) / 100) }));
  const calcTotals = (its: SalesOrderItem[], discRate: number) => {
    const total = its.reduce((s, i) => s + (i.amount || 0), 0);
    const discAmt = Math.round(total * discRate / 100);
    return { total_amount: total, discount_amount: discAmt, net_amount: total - discAmt };
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Validate label numbers
      for (const item of items) {
        if (item.label_type && item.label_import_batch) {
          const batch = labelImports.find(l => l.roll_number === item.label_import_batch);
          if (batch) {
            if (item.label_type === 'single' && item.single_label_number) {
              if (item.single_label_number < batch.start_number || item.single_label_number > batch.end_number) {
                alert(`標章號碼 ${item.single_label_number} 不在批次 ${batch.roll_number} 的範圍內 (${batch.start_number}~${batch.end_number})`);
                setLoading(false); return;
              }
            } else if (item.label_type === 'range' && item.label_start && item.label_end) {
              if (item.label_start < batch.start_number || item.label_end > batch.end_number) {
                alert(`標章號碼範圍 ${item.label_start}~${item.label_end} 不在批次 ${batch.roll_number} 的範圍內 (${batch.start_number}~${batch.end_number})`);
                setLoading(false); return;
              }
            }
          }
        }
      }
      // Auto-create new products if needed
      const processedItems = [...items];
      for (let i = 0; i < processedItems.length; i++) {
        const item = processedItems[i];
        if (!item.product_id && item.product_name) {
          const newCode = 'P' + Date.now().toString().slice(-8) + String(i).padStart(2, '0');
          const newProduct = {
            code: newCode,
            name: item.product_name,
            unit: item.unit || '\u500b',
            cost_price: item.unit_price || 0,
            selling_price: item.unit_price || 0,
            status: 'active'
          };
          await supabase.from('products').insert(newProduct);
          processedItems[i] = { ...item, product_id: newCode };
        }
      }
      const calced = calcItems(processedItems);
      const totals = calcTotals(calced, form.discount_rate);
      const payload = { ...form, ...totals };
      let orderId = editing?.id;
      if (editing?.id) {
        await supabase.from('sales_orders').update(payload).eq('id', editing.id);
      } else {
        const { data } = await supabase.from('sales_orders').insert(payload).select().single();
        orderId = data?.id;
      }
      if (orderId) {
        await supabase.from('sales_order_items').delete().eq('sales_order_id', orderId);
        if (calced.length > 0) {
          await supabase.from('sales_order_items').insert(calced.map(i => ({ ...i, sales_order_id: orderId })));
        }
        // Deduct label inventory and create usage records
        for (const item of calced) {
          if (item.label_type && item.label_import_batch) {
            const batch = labelImports.find(l => l.roll_number === item.label_import_batch);
            if (batch) {
              let usedCount = 0;
              let labelStart = 0, labelEnd = 0;
              if (item.label_type === 'single' && item.single_label_number) {
                usedCount = 1;
                labelStart = labelEnd = item.single_label_number;
              } else if (item.label_type === 'range' && item.label_start && item.label_end) {
                usedCount = item.label_end - item.label_start + 1;
                labelStart = item.label_start;
                labelEnd = item.label_end;
              }
              if (usedCount > 0) {
                await supabase.from('organic_label_imports').update({
                  remaining_sheets: Math.max(0, (batch.remaining_sheets || 0) - usedCount)
                }).eq('id', batch.id);
                await supabase.from('organic_label_usage').insert({
                  usage_date: form.order_date,
                  product_name: item.product_name,
                  product_spec: item.unit,
                  package_count: item.qty,
                  label_batch: item.label_import_batch,
                  label_start: labelStart,
                  label_end: labelEnd,
                  sales_location: form.customer_id,
                  source_type: 'sales',
                  source_doc_id: orderId,
                  source_doc_number: form.doc_number
                });
              }
            }
          }
        }
      }
      setShowForm(false); setForm({ ...emptyDoc, doc_number: genDocNumber('AV') }); setItems([emptyItem]); setEditing(null); load();
    } finally { setLoading(false); }
  };

  const handleEdit = async (doc: SalesOrder) => {
    setForm(doc); setEditing(doc);
    const { data } = await supabase.from('sales_order_items').select('*').eq('sales_order_id', doc.id);
    setItems(data?.length ? data : [emptyItem]);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定刪除？')) return;
    await supabase.from('sales_order_items').delete().eq('sales_order_id', id);
    await supabase.from('sales_orders').delete().eq('id', id);
    load();
  };

  // 對帳確認功能
  const handleReconcile = async (status: string) => {
    if (selectedOrders.size === 0) { alert('請先選擇銷貨單'); return; }
    setLoading(true);
    try {
      const ids = Array.from(selectedOrders);
      await supabase.from('sales_orders').update({
        reconciliation_status: status,
        reconciled_at: new Date().toISOString(),
        reconciled_by: 'system',
        reconciliation_notes: reconcileNotes
      }).in('id', ids);
      setSelectedOrders(new Set());
      setShowReconcileModal(false);
      setReconcileNotes('');
      load();
      alert(`已更新 ${ids.length} 筆銷貨單對帳狀態為「${status}」`);
    } finally { setLoading(false); }
  };

  const toggleOrderSelect = (id: string) => {
    const newSet = new Set(selectedOrders);
    if (newSet.has(id)) newSet.delete(id); else newSet.add(id);
    setSelectedOrders(newSet);
  };

  const toggleSelectAll = () => {
    if (selectedOrders.size === filtered.length) {
      setSelectedOrders(new Set());
    } else {
      setSelectedOrders(new Set(filtered.map(d => d.id!)));
    }
  };

  const getReconciliationBadge = (status: string) => {
    const styles: Record<string, string> = {
      '待確認': 'bg-yellow-100 text-yellow-800',
      '已確認': 'bg-green-100 text-green-800',
      '有異議': 'bg-red-100 text-red-800',
    };
    return <span className={`px-2 py-1 rounded text-xs ${styles[status] || 'bg-gray-100'}`}>{status || '待確認'}</span>;
  };

  const addItem = () => setItems([...items, { ...emptyItem }]);
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i: number, field: string, val: unknown) => {
    const newItems = [...items];
    (newItems[i] as any)[field] = val;
    if (['qty', 'unit_price', 'discount', 'discount_percent'].includes(field)) {
      const it = newItems[i];
      const disc = it.discount_percent || it.discount || 0;
      it.amount = Math.round(it.qty * it.unit_price * (100 - disc) / 100);
    }
    setItems(newItems);
    // Update form totals
    const netAmt = newItems.reduce((s, it) => s + (it.amount || 0), 0);
    const taxRate = getTaxRate(form.tax_type || '應稅');
    const taxAmt = Math.round(netAmt * taxRate);
    setForm(f => ({ ...f, net_amount: netAmt, tax_amount: taxAmt, total_amount: netAmt + taxAmt - (f.discount || 0) }));
  };
  const selectProduct = (i: number, p: Partial<Product> | null) => {
    if (p) {
      const newItems = [...items];
      newItems[i] = { ...newItems[i], product_id: p.code, product_name: p.name, unit: p.unit, unit_price: p.selling_price || 0 };
      newItems[i].amount = Math.round(newItems[i].qty * newItems[i].unit_price * (100 - (newItems[i].discount || 0)) / 100);
      setItems(newItems);
    }
  };

  // Excel import
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target?.result, { type: 'binary' });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet) as Record<string, unknown>[];
      if (json.length > 0) {
        const cols = Object.keys(json[0]);
        setExcelColumns(cols); setExcelData(json);
        const auto: Record<string, string> = {};
        [...SALES_ORDER_FIELDS, ...SALES_ITEM_FIELDS].forEach(f => {
          const m = cols.find(c => c === f.label || c.includes(f.label));
          if (m) auto[f.key] = m;
        });
        setFieldMapping(auto); setImportStep('mapping');
      }
    };
    reader.readAsBinaryString(file);
  };

  const parseDate = (val: unknown): string => {
    if (!val) return '';
    if (typeof val === 'number') return new Date((val - 25569) * 86400 * 1000).toISOString().split('T')[0];
    return String(val);
  };

  const executeImport = async () => {
    setImporting(true);
    try {
      const grouped: Record<string, { order: Partial<SalesOrder>; items: Partial<SalesOrderItem>[] }> = {};
      for (const row of excelData) {
        const docNum = String(row[fieldMapping.doc_number] || genDocNumber('AV'));
        if (!grouped[docNum]) {
          grouped[docNum] = {
            order: {
              doc_number: docNum,
              order_date: parseDate(row[fieldMapping.order_date]) || new Date().toISOString().split('T')[0],
              ship_date: parseDate(row[fieldMapping.ship_date]) || '',
              customer_id: String(row[fieldMapping.customer_id] || ''),
              employee_id: String(row[fieldMapping.employee_id] || ''),
              warehouse_id: String(row[fieldMapping.warehouse_id] || ''),
              sales_order_ref: String(row[fieldMapping.sales_order_ref] || ''),
              notes: String(row[fieldMapping.notes] || ''),
              status: '草稿',
            },
            items: []
          };
        }
        const qty = parseFloat(String(row[fieldMapping.qty] || 0));
        const price = parseFloat(String(row[fieldMapping.unit_price] || 0));
        const disc = parseFloat(String(row[fieldMapping.discount] || 0));
        grouped[docNum].items.push({
          product_id: String(row[fieldMapping.product_id] || ''),
          product_name: String(row[fieldMapping.product_name] || ''),
          unit: String(row[fieldMapping.unit] || ''),
          qty, unit_price: price, discount: disc,
          amount: Math.round(qty * price * (100 - disc) / 100),
          batch_number: String(row[fieldMapping.batch_number] || ''),
          label_number: String(row[fieldMapping.label_number] || ''),
          notes: String(row[fieldMapping.notes] || ''),
        });
      }
      let cnt = 0;
      for (const key of Object.keys(grouped)) {
        const g = grouped[key];
        const total = g.items.reduce((s, i) => s + (i.amount || 0), 0);
        const { data } = await supabase.from('sales_orders').upsert({ ...g.order, total_amount: total, net_amount: total }, { onConflict: 'doc_number' }).select().single();
        if (data?.id) {
          await supabase.from('sales_order_items').delete().eq('sales_order_id', data.id);
          await supabase.from('sales_order_items').insert(g.items.map(i => ({ ...i, sales_order_id: data.id })));
        }
        cnt++;
      }
      alert(`成功匯入 ${cnt} 張銷貨單`); resetImport(); load();
    } catch (err) { alert('匯入失敗: ' + (err instanceof Error ? err.message : 'Unknown error')); }
    finally { setImporting(false); }
  };

  const resetImport = () => { setShowImport(false); setImportStep('upload'); setExcelData([]); setExcelColumns([]); setFieldMapping({}); if (fileInputRef.current) fileInputRef.current.value = ''; };

  const filtered = list.filter(d => {
    const matchSearch = (d.doc_number || '').includes(search) || (d.customer_name || '').includes(search) || (d.customer_id || '').includes(search);
    const matchReconciliation = !reconciliationFilter || (d.reconciliation_status || '待確認') === reconciliationFilter;
    return matchSearch && matchReconciliation;
  });

  // Import dialog
  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">從 Excel 匯入銷貨單</h2><button onClick={resetImport} className="text-gray-500">X</button></div>
      <div className="flex items-center mb-8">
        {['upload', 'mapping', 'preview'].map((step, i) => (
          <div key={step} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${importStep === step ? 'bg-teal-600 text-white' : ['upload', 'mapping', 'preview'].indexOf(importStep) > i ? 'bg-teal-200 text-teal-800' : 'bg-gray-200'}`}>{i + 1}</div>
            <span className="ml-2 mr-4 text-sm">{step === 'upload' ? '上傳檔案' : step === 'mapping' ? '欄位對應' : '預覽確認'}</span>
            {i < 2 && <div className="w-12 h-0.5 bg-gray-300 mr-4" />}
          </div>
        ))}
      </div>
      {importStep === 'upload' && (
        <div className="border-2 border-dashed rounded-lg p-12 text-center">
          <input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" />
          <button onClick={() => fileInputRef.current?.click()} className="bg-teal-600 text-white px-6 py-3 rounded-lg">選擇 Excel 檔案</button>
        </div>
      )}
      {importStep === 'mapping' && (
        <div>
          <p className="text-gray-600 mb-4">請將 Excel 欄位對應到資料庫欄位：</p>
          <div className="grid grid-cols-2 gap-3 mb-6 max-h-80 overflow-y-auto">
            {[...SALES_ORDER_FIELDS, ...SALES_ITEM_FIELDS].map(f => (
              <div key={f.key} className="flex items-center gap-2">
                <label className="w-24 text-sm">{f.label}</label>
                <select value={fieldMapping[f.key] || ''} onChange={e => setFieldMapping({ ...fieldMapping, [f.key]: e.target.value })} className="flex-1 border rounded px-2 py-1 text-sm">
                  <option value="">-- 不匯入 --</option>
                  {excelColumns.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            ))}
          </div>
          <div className="flex gap-4">
            <button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button>
            <button onClick={() => setImportStep('preview')} className="px-4 py-2 bg-teal-600 text-white rounded">下一步</button>
          </div>
        </div>
      )}
      {importStep === 'preview' && (
        <div>
          <p className="text-gray-600 mb-4">預覽前 10 筆資料（共 {excelData.length} 筆）</p>
          <div className="overflow-x-auto mb-6 max-h-64 border rounded">
            <table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0"><tr>
              <th className="px-2 py-1 text-left">單號</th><th className="px-2 py-1 text-left">日期</th><th className="px-2 py-1 text-left">客戶</th><th className="px-2 py-1 text-left">產品</th><th className="px-2 py-1 text-left">數量</th><th className="px-2 py-1 text-left">金額</th>
            </tr></thead><tbody>
              {excelData.slice(0, 10).map((row, i) => {
                const qty = parseFloat(String(row[fieldMapping.qty] || 0));
                const price = parseFloat(String(row[fieldMapping.unit_price] || 0));
                return (<tr key={i} className="border-t">
                  <td className="px-2 py-1">{String(row[fieldMapping.doc_number] || '')}</td>
                  <td className="px-2 py-1">{parseDate(row[fieldMapping.order_date])}</td>
                  <td className="px-2 py-1">{String(row[fieldMapping.customer_id] || '')}</td>
                  <td className="px-2 py-1">{String(row[fieldMapping.product_name] || '')}</td>
                  <td className="px-2 py-1">{qty}</td>
                  <td className="px-2 py-1">{Math.round(qty * price)}</td>
                </tr>);
              })}
            </tbody></table>
          </div>
          <div className="flex gap-4">
            <button onClick={() => setImportStep('mapping')} className="px-4 py-2 border rounded">上一步</button>
            <button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button>
          </div>
        </div>
      )}
    </div></div>
  );

  // Form view
  if (showForm) return (
    <div className="p-6"><div className="max-w-6xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯銷貨單' : '新增銷貨單'}</h2>
      <div className="grid grid-cols-2 gap-x-8 gap-y-3 mb-6">
        {/* 左欄 */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">單據號碼</label><input value={form.doc_number} disabled className="w-full border rounded px-3 py-2 bg-gray-100 text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1">單據日期</label><input type="date" value={form.order_date} onChange={e => setForm({ ...form, order_date: e.target.value })} className="w-full border rounded px-3 py-2 text-sm" /></div>
          </div>
          <div><label className="block text-sm font-medium mb-1">客戶</label><CustomerSelect value={form.customer_id} onChange={v => setForm({ ...form, customer_id: v })} onSelect={(c) => { if (c) setForm(f => ({...f, delivery_address: c.shipping_address || '', customer_phone: c.phone || '', customer_category: c.customer_type || '', customer_region: c.region || '', collection_method: c.payment_method || ''})); }} className="w-full" /></div>
          <div><label className="block text-sm font-medium mb-1">業務編號</label><StaffSelect value={form.employee_id} onChange={v => setForm({ ...form, employee_id: v })} className="w-full" /></div>
          <div><label className="block text-sm font-medium mb-1">出貨方式</label><select value={form.shipping_method || ''} onChange={e => setForm({ ...form, shipping_method: e.target.value })} className="w-full border rounded px-3 py-2 text-sm"><option value="">請選擇</option><option value="宅配">宅配</option><option value="貨運">貨運</option><option value="自取">自取</option><option value="郵寄">郵寄</option></select></div>
          <div><label className="block text-sm font-medium mb-1">訂單單號</label><input value={form.ref_order_no || ''} onChange={e => setForm({ ...form, ref_order_no: e.target.value })} className="w-full border rounded px-3 py-2 text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">送貨地址</label><input value={form.delivery_address || ''} onChange={e => setForm({ ...form, delivery_address: e.target.value })} className="w-full border rounded px-3 py-2 text-sm" /></div>
        </div>
        {/* 右欄 */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">倉庫</label><WarehouseSelect value={form.warehouse_id} onChange={v => setForm({ ...form, warehouse_id: v })} className="w-full" /></div>
            <div><label className="block text-sm font-medium mb-1">帳款月份</label><input value={form.account_month || ''} onChange={e => setForm({ ...form, account_month: e.target.value })} placeholder="如:114.01" className="w-full border rounded px-3 py-2 text-sm" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">收款方式</label><PaymentMethodSelect value={form.collection_method || ''} onChange={v => setForm({ ...form, collection_method: v })} onSelect={p => { if (p) setForm(f => ({...f, accounting_subject: p.accounting_subjects?.name || '', fee_rate: p.fee_rate || 0})); }} type="receipt" className="w-full text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1">稅別</label><select value={form.tax_type || '內含'} onChange={e => setForm({ ...form, tax_type: e.target.value })} className="w-full border rounded px-3 py-2 text-sm"><option value="內含">內含</option><option value="外加">外加</option><option value="免稅">免稅</option></select></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="block text-sm font-medium mb-1">幣別</label><CurrencySelect value={form.currency || 'TWD'} onChange={v => setForm({ ...form, currency: v })} onSelect={c => { if (c) setForm(f => ({...f, exchange_rate: parseFloat(c.exchange_rate) || 1})); }} className="w-full text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1">匯率</label><input type="number" step="0.0001" value={form.exchange_rate || 1} onChange={e => setForm({ ...form, exchange_rate: parseFloat(e.target.value) || 1 })} className="w-full border rounded px-3 py-2 text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1">狀態</label><select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full border rounded px-3 py-2 text-sm"><option value="草稿">草稿</option><option value="已確認">已確認</option><option value="已出貨">已出貨</option><option value="已取消">已取消</option></select></div>
          </div>
          <div className="grid grid-cols-3 gap-3 bg-gray-50 p-3 rounded">
            <div><label className="block text-sm font-medium mb-1">銷貨淨額</label><input type="number" value={form.net_amount || 0} readOnly className="w-full border rounded px-3 py-2 text-sm bg-gray-100" /></div>
            <div><label className="block text-sm font-medium mb-1">稅額</label><input type="number" value={form.tax_amount || 0} readOnly className="w-full border rounded px-3 py-2 text-sm bg-gray-100" /></div>
            <div><label className="block text-sm font-medium mb-1">銷貨總額</label><input type="number" value={form.total_amount || 0} readOnly className="w-full border rounded px-3 py-2 text-sm bg-gray-100 font-bold" /></div>
          </div>
          <div><label className="block text-sm font-medium mb-1">備註</label><textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="w-full border rounded px-3 py-2 text-sm" rows={2} /></div>
        </div>
      </div>
      <h3 className="font-semibold mb-2">產品明細</h3>
      <div className="overflow-x-auto border rounded mb-4">
        <table className="w-full text-sm"><thead className={thBg}><tr>
          <th className={thStyle}>產品編號</th><th className={thStyle}>品名</th><th className={thStyle}>單位</th><th className={thStyle}>數量</th><th className={thStyle}>單價</th><th className={thStyle}>折扣%</th><th className={thStyle}>金額</th><th className={thStyle}>批號</th><th className={thStyle}>標章</th><th className={thStyle}>備註</th><th className={thStyle}></th>
        </tr></thead><tbody>{items.map((item, i) => (<tr key={i} className="border-t">
          <td className="p-1"><ProductSelect value={item.product_id} onChange={v => updateItem(i, 'product_id', v)} onSelect={p => selectProduct(i, p)} className="w-28 text-xs" /></td>
          <td className="p-1"><input value={item.product_name} onChange={e => updateItem(i, 'product_name', e.target.value)} className="w-28 border rounded px-2 py-1 text-xs" readOnly /></td>
          <td className="p-1"><input value={item.unit} onChange={e => updateItem(i, 'unit', e.target.value)} className="w-14 border rounded px-2 py-1 text-xs" readOnly /></td>
          <td className="p-1"><input type="number" value={item.qty} onChange={e => updateItem(i, 'qty', parseFloat(e.target.value) || 0)} className="w-16 border rounded px-2 py-1 text-xs" /></td>
          <td className="p-1"><input type="number" value={item.unit_price} onChange={e => updateItem(i, 'unit_price', parseFloat(e.target.value) || 0)} className="w-20 border rounded px-2 py-1 text-xs" /></td>
          <td className="p-1"><input type="number" value={item.discount_percent || item.discount || 0} onChange={e => updateItem(i, 'discount_percent', parseFloat(e.target.value) || 0)} className="w-14 border rounded px-2 py-1 text-xs" /></td>
          <td className="p-1 text-right font-medium text-xs">{item.amount?.toLocaleString()}</td>
          <td className="p-1"><input value={item.batch_number} onChange={e => updateItem(i, 'batch_number', e.target.value)} className="w-20 border rounded px-2 py-1 text-xs" /></td>
          <td className="p-1">
            <div className="flex flex-col gap-1">
              <select value={item.label_type || ''} onChange={e => updateItem(i, 'label_type', e.target.value)} className="w-20 border rounded px-1 py-0.5 text-xs">
                <option value="">無</option><option value="single">單一</option><option value="range">範圍</option>
              </select>
              {item.label_type === 'single' && <input type="number" value={item.single_label_number || ''} onChange={e => updateItem(i, 'single_label_number', parseInt(e.target.value) || 0)} placeholder="號碼" className="w-20 border rounded px-1 py-0.5 text-xs" />}
              {item.label_type === 'range' && <div className="flex gap-1"><input type="number" value={item.label_start || ''} onChange={e => updateItem(i, 'label_start', parseInt(e.target.value) || 0)} placeholder="起" className="w-12 border rounded px-1 py-0.5 text-xs" /><input type="number" value={item.label_end || ''} onChange={e => updateItem(i, 'label_end', parseInt(e.target.value) || 0)} placeholder="迄" className="w-12 border rounded px-1 py-0.5 text-xs" /></div>}
              {item.label_type && <select value={item.label_import_batch || ''} onChange={e => updateItem(i, 'label_import_batch', e.target.value)} className="w-20 border rounded px-1 py-0.5 text-xs"><option value="">批次</option>{labelImports.map(l => <option key={l.id} value={l.roll_number}>{l.roll_number}</option>)}</select>}
            </div>
          </td>
          <td className="p-1"><input value={item.notes} onChange={e => updateItem(i, 'notes', e.target.value)} className="w-20 border rounded px-2 py-1 text-xs" /></td>
          <td className="p-1"><button onClick={() => removeItem(i)} className="text-red-500">X</button></td>
        </tr>))}</tbody></table>
      </div>
      <button onClick={addItem} className="mt-2 text-teal-600 hover:underline text-sm">+ 新增明細</button>
      <div className="flex gap-4 justify-end pt-4 border-t mt-4">
        <button onClick={() => { setShowForm(false); setForm({ ...emptyDoc, doc_number: genDocNumber('AV') }); setItems([emptyItem]); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading} className="px-6 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  // 對帳確認 Modal
  if (showReconcileModal) return (
    <div className="p-6"><div className="max-w-lg mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">對帳確認</h2><button onClick={() => setShowReconcileModal(false)} className="text-gray-500 text-xl">x</button></div>
      <p className="text-gray-600 mb-4">已選擇 {selectedOrders.size} 筆銷貨單</p>
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">對帳狀態</label>
        <select value={reconcileStatus} onChange={e => setReconcileStatus(e.target.value)} className="w-full border rounded px-3 py-2">
          <option value="已確認">已確認</option>
          <option value="有異議">有異議</option>
          <option value="待確認">待確認</option>
        </select>
      </div>
      <div className="mb-6">
        <label className="block text-sm font-medium mb-1">對帳備註</label>
        <textarea value={reconcileNotes} onChange={e => setReconcileNotes(e.target.value)} className="w-full border rounded px-3 py-2" rows={3} placeholder="輸入對帳備註..." />
      </div>
      <div className="flex gap-4 justify-end">
        <button onClick={() => setShowReconcileModal(false)} className="px-6 py-2 border rounded">取消</button>
        <button onClick={() => handleReconcile(reconcileStatus)} disabled={loading} className="px-6 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{loading ? '處理中...' : '確認'}</button>
      </div>
    </div></div>
  );

  // List view
  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">銷貨單</h1>
        <div className="flex gap-3">
          <button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">從Excel匯入</button>
          <button onClick={() => setShowForm(true)} className="bg-teal-600 text-white px-4 py-2 rounded-lg">+ 新增銷貨單</button>
        </div>
      </div>
      <div className="flex flex-wrap gap-4 mb-4">
        <input placeholder="搜尋單號/客戶..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">日期:</span>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border rounded px-3 py-2" />
          <span>~</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border rounded px-3 py-2" />
        </div>
        <CustomerSelect value={customerFilter} onChange={v => setCustomerFilter(v)} placeholder="全部客戶" className="w-48" />
        <select value={reconciliationFilter} onChange={e => setReconciliationFilter(e.target.value)} className="border rounded px-3 py-2">
          <option value="">全部對帳狀態</option>
          <option value="待確認">待確認</option>
          <option value="已確認">已確認</option>
          <option value="有異議">有異議</option>
        </select>
        {(dateFrom || dateTo || customerFilter || reconciliationFilter) && <button onClick={() => { setDateFrom(''); setDateTo(''); setCustomerFilter(''); setReconciliationFilter(''); }} className="text-sm text-gray-500 hover:underline">清除篩選</button>}
      </div>
      {selectedOrders.size > 0 && (
        <div className="flex items-center gap-4 mb-4 p-3 bg-teal-50 rounded-lg">
          <span className="text-teal-800">已選擇 {selectedOrders.size} 筆</span>
          <button onClick={() => setShowReconcileModal(true)} className="bg-teal-600 text-white px-4 py-1.5 rounded text-sm">批次對帳確認</button>
          <button onClick={() => setSelectedOrders(new Set())} className="text-gray-500 text-sm">取消選擇</button>
        </div>
      )}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr>
          <th className={thStyle}><input type="checkbox" checked={selectedOrders.size === filtered.length && filtered.length > 0} onChange={toggleSelectAll} /></th>
          <th className={thStyle}>銷貨單號</th><th className={thStyle}>單據日期</th><th className={thStyle}>客戶</th><th className={thStyle}>應收金額</th><th className={thStyle}>單據狀態</th><th className={thStyle}>對帳狀態</th><th className={`${thStyle} text-center`}>操作</th>
        </tr></thead><tbody>{filtered.map(d => (<tr key={d.id} className={`border-t hover:bg-gray-50 ${selectedOrders.has(d.id!) ? 'bg-teal-50' : ''}`}>
          <td className="px-3 py-2"><input type="checkbox" checked={selectedOrders.has(d.id!)} onChange={() => toggleOrderSelect(d.id!)} /></td>
          <td className="px-3 py-2 font-medium">{d.doc_number}</td>
          <td className="px-3 py-2">{d.order_date}</td>
          <td className="px-3 py-2">{d.customer_name || d.customer_id}</td>
          <td className="px-3 py-2 text-right">${d.net_amount?.toLocaleString()}</td>
          <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${d.status === '已確認' ? 'bg-green-100 text-green-800' : d.status === '已出貨' ? 'bg-blue-100 text-blue-800' : d.status === '已取消' ? 'bg-red-100 text-red-800' : 'bg-gray-100'}`}>{d.status}</span></td>
          <td className="px-3 py-2">{getReconciliationBadge(d.reconciliation_status || '待確認')}</td>
          <td className="px-3 py-2 text-center space-x-2"><button onClick={() => handleEdit(d)} className="text-blue-600 hover:underline">編輯</button><button onClick={() => handleDelete(d.id!)} className="text-red-600 hover:underline">刪除</button></td>
        </tr>))}
        {filtered.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚無銷貨單資料</td></tr>}</tbody></table>
        <div className="p-4 border-t bg-gray-50 text-sm text-gray-600">
          共 {filtered.length} 筆 | 合計應收金額: ${filtered.reduce((s, d) => s + (d.net_amount || 0), 0).toLocaleString()}
        </div>
      </div>
    </div>
  );
}


// ==================== RETURN ORDERS PAGE ====================
const RETURN_TYPES = ['銷退', '進退'];
const RETURN_REASONS = ['品質不良', '數量錯誤', '規格不符', '過期', '其他'];
const RETURN_STATUS = ['草稿', '已確認', '已完成', '已取消'];

const RETURN_ORDER_FIELDS = [
  { key: 'doc_number', label: '退貨單號', required: true },
  { key: 'return_date', label: '退貨日期', required: false },
  { key: 'return_type', label: '退貨類型', required: false },
  { key: 'customer_id', label: '客戶', required: false },
  { key: 'supplier_id', label: '供應商', required: false },
  { key: 'original_doc_number', label: '原單據號碼', required: false },
  { key: 'employee_id', label: '經辦人員', required: false },
  { key: 'warehouse_id', label: '倉庫', required: false },
  { key: 'return_reason', label: '退貨原因', required: false },
  { key: 'notes', label: '備註', required: false },
];

const RETURN_ITEM_FIELDS = [
  { key: 'product_id', label: '產品編號', required: false },
  { key: 'product_name', label: '品名', required: false },
  { key: 'unit', label: '單位', required: false },
  { key: 'qty', label: '退貨數量', required: false },
  { key: 'unit_price', label: '單價', required: false },
  { key: 'amount', label: '金額', required: false },
  { key: 'batch_number', label: '批號', required: false },
  { key: 'return_reason', label: '明細退貨原因', required: false },
  { key: 'notes', label: '備註', required: false },
];

interface ReturnProduct { id?: string; code: string; name: string; unit: string; selling_price: number; color?: string; brand?: string; origin?: string; certification?: string; }

function ReturnProductSelect({ value, onChange, onSelect, className = '' }: {
  value: string; onChange: (val: string) => void; onSelect?: (p: ReturnProduct | null) => void; className?: string;
}) {
  const [list, setList] = useState<ReturnProduct[]>([]);
  useEffect(() => { supabase.from('products').select('id, code, name, unit, selling_price, color, brand, origin, certification').eq('status', 'active').order('code').then(({ data }) => setList(data || [])); }, []);
  const handleChange = (code: string) => {
    onChange(code);
    if (onSelect) onSelect(list.find(p => p.code === code) || null);
  };
  return (
    <select value={value} onChange={e => handleChange(e.target.value)} className={`border rounded px-2 py-1 ${className}`}>
      <option value="">選擇產品</option>
      {list.map(p => <option key={p.id} value={p.code}>{p.code} - {p.name}</option>)}
    </select>
  );
}

function ReturnCustomerSelect({ value, onChange, placeholder = '請選擇客戶', className = '' }: {
  value: string; onChange: (val: string, name?: string) => void; placeholder?: string; className?: string;
}) {
  const [list, setList] = useState<Customer[]>([]);
  useEffect(() => { supabase.from('customers').select('*').order('customer_id').then(({ data }) => setList(data || [])); }, []);
  const handleChange = (v: string) => {
    const found = list.find(c => c.customer_id === v);
    onChange(v, found?.short_name || found?.full_name || '');
  };
  return (
    <select value={value} onChange={e => handleChange(e.target.value)} className={`border rounded px-3 py-2 ${className}`}>
      <option value="">{placeholder}</option>
      {list.map(c => <option key={c.id} value={c.customer_id}>{c.customer_id} - {c.short_name || c.full_name}</option>)}
    </select>
  );
}

function ReturnSupplierSelect({ value, onChange, placeholder = '請選擇供應商', className = '' }: {
  value: string; onChange: (val: string, name?: string) => void; placeholder?: string; className?: string;
}) {
  const [list, setList] = useState<Supplier[]>([]);
  useEffect(() => { supabase.from('suppliers').select('*').order('code').then(({ data }) => setList(data || [])); }, []);
  const handleChange = (v: string) => {
    const found = list.find(s => s.code === v);
    onChange(v, found?.short_name || '');
  };
  return (
    <select value={value} onChange={e => handleChange(e.target.value)} className={`border rounded px-3 py-2 ${className}`}>
      <option value="">{placeholder}</option>
      {list.map(s => <option key={s.id} value={s.code}>{s.code} - {s.short_name}</option>)}
    </select>
  );
}

export function ReturnOrdersPage() {
  const [list, setList] = useState<ReturnOrder[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ReturnOrder | null>(null);
  const [items, setItems] = useState<ReturnOrderItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [excelColumns, setExcelColumns] = useState<string[]>([]);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getReturnMonth = () => { const d = new Date(); return `${d.getFullYear() - 1911}.${String(d.getMonth() + 1).padStart(2, '0')}`; };
  const emptyDoc: ReturnOrder = {
    doc_number: '', return_date: new Date().toISOString().split('T')[0], return_type: '銷退',
    customer_id: '', supplier_id: '', original_doc_number: '', employee_id: '', warehouse_id: '',
    return_reason: '品質不良', account_month: getReturnMonth(), tax_type: '應稅', discount: 0, net_amount: 0, tax_amount: 0, delivery_address: '', payment_method: '', total_amount: 0, notes: '', status: '草稿'
  };
  const emptyItem: ReturnOrderItem = { product_id: '', product_name: '', unit: '', qty: 0, unit_price: 0, amount: 0, batch_number: '', return_reason: '', notes: '' };
  const [form, setForm] = useState<ReturnOrder>(emptyDoc);

  useEffect(() => { load(); }, [dateFrom, dateTo, typeFilter]);

  const load = async () => {
    let q = supabase.from('return_orders').select('*').order('created_at', { ascending: false });
    if (dateFrom) q = q.gte('return_date', dateFrom);
    if (dateTo) q = q.lte('return_date', dateTo);
    if (typeFilter) q = q.eq('return_type', typeFilter);
    const { data } = await q;
    // Enrich with names
    const customers = (await supabase.from('customers').select('customer_id, short_name')).data || [];
    const suppliers = (await supabase.from('suppliers').select('code, short_name')).data || [];
    const staff = (await supabase.from('staff_members').select('employee_id, name')).data || [];
    const whs = (await supabase.from('warehouses').select('warehouse_id, warehouse_name')).data || [];
    const enriched = (data || []).map((d: ReturnOrder) => ({
      ...d,
      customer_name: customers.find((c: { customer_id: string }) => c.customer_id === d.customer_id)?.short_name || d.customer_id,
      supplier_name: suppliers.find((s: { code: string }) => s.code === d.supplier_id)?.short_name || d.supplier_id,
      employee_name: staff.find((s: { employee_id: string }) => s.employee_id === d.employee_id)?.name || d.employee_id,
      warehouse_name: whs.find((w: { warehouse_id: string }) => w.warehouse_id === d.warehouse_id)?.warehouse_name || d.warehouse_id,
    }));
    setList(enriched);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const total = items.reduce((s, i) => s + (i.amount || 0), 0);
      const finalForm = { ...form, total_amount: total };
      let docId = editing?.id;
      if (editing) {
        await supabase.from('return_orders').update(finalForm).eq('id', editing.id);
      } else {
        finalForm.doc_number = genDocNumber('RT');
        const { data } = await supabase.from('return_orders').insert(finalForm).select().single();
        docId = data?.id;
      }
      if (docId) {
        await supabase.from('return_order_items').delete().eq('return_order_id', docId);
        if (items.length > 0) await supabase.from('return_order_items').insert(items.map(i => ({ ...i, return_order_id: docId })));
      }
      setShowForm(false); setForm(emptyDoc); setItems([]); setEditing(null); load();
    } finally { setLoading(false); }
  };

  const handleEdit = async (doc: ReturnOrder) => {
    setForm(doc); setEditing(doc);
    const { data } = await supabase.from('return_order_items').select('*').eq('return_order_id', doc.id);
    setItems(data || []); setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定刪除？')) return;
    await supabase.from('return_order_items').delete().eq('return_order_id', id);
    await supabase.from('return_orders').delete().eq('id', id); load();
  };

  const addItem = () => setItems([...items, { ...emptyItem }]);
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i: number, field: string, val: unknown) => {
    const newItems = [...items];
    (newItems[i] as any)[field] = val;
    if (field === 'qty' || field === 'unit_price') {
      newItems[i].amount = (newItems[i].qty || 0) * (newItems[i].unit_price || 0);
    }
    setItems(newItems);
  };
  const selectProduct = (i: number, p: ReturnProduct | null) => {
    if (p) {
      const newItems = [...items];
      newItems[i] = { ...newItems[i], product_id: p.code, product_name: p.name, unit: p.unit, unit_price: p.selling_price || 0 };
      newItems[i].amount = (newItems[i].qty || 0) * (newItems[i].unit_price || 0);
      setItems(newItems);
    }
  };

  // Excel import
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target?.result, { type: 'binary' });
      const json = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]) as Record<string, unknown>[];
      if (json.length > 0) {
        const cols = Object.keys(json[0]);
        setExcelColumns(cols); setExcelData(json);
        const auto: Record<string, string> = {};
        [...RETURN_ORDER_FIELDS, ...RETURN_ITEM_FIELDS].forEach(f => {
          const m = cols.find(c => c === f.label || c.includes(f.label));
          if (m) auto[f.key] = m;
        });
        setFieldMapping(auto); setImportStep('mapping');
      }
    };
    reader.readAsBinaryString(file);
  };

  const parseDate = (val: unknown): string => {
    if (!val) return '';
    if (typeof val === 'number') return new Date((val - 25569) * 86400 * 1000).toISOString().split('T')[0];
    return String(val);
  };

  const executeImport = async () => {
    setImporting(true);
    try {
      const grouped: Record<string, { order: Partial<ReturnOrder>; items: Partial<ReturnOrderItem>[] }> = {};
      for (const row of excelData) {
        const docNum = String(row[fieldMapping.doc_number] || genDocNumber('RT'));
        if (!grouped[docNum]) {
          grouped[docNum] = {
            order: {
              doc_number: docNum,
              return_date: parseDate(row[fieldMapping.return_date]) || new Date().toISOString().split('T')[0],
              return_type: String(row[fieldMapping.return_type] || '銷退'),
              customer_id: String(row[fieldMapping.customer_id] || ''),
              supplier_id: String(row[fieldMapping.supplier_id] || ''),
              original_doc_number: String(row[fieldMapping.original_doc_number] || ''),
              employee_id: String(row[fieldMapping.employee_id] || ''),
              warehouse_id: String(row[fieldMapping.warehouse_id] || ''),
              return_reason: String(row[fieldMapping.return_reason] || ''),
              notes: String(row[fieldMapping.notes] || ''),
              status: '草稿',
            },
            items: []
          };
        }
        const qty = parseFloat(String(row[fieldMapping.qty] || 0));
        const price = parseFloat(String(row[fieldMapping.unit_price] || 0));
        grouped[docNum].items.push({
          product_id: String(row[fieldMapping.product_id] || ''),
          product_name: String(row[fieldMapping.product_name] || ''),
          unit: String(row[fieldMapping.unit] || ''),
          qty, unit_price: price, amount: qty * price,
          batch_number: String(row[fieldMapping.batch_number] || ''),
          return_reason: String(row[fieldMapping.return_reason] || ''),
          notes: String(row[fieldMapping.notes] || ''),
        });
      }
      let cnt = 0;
      for (const key of Object.keys(grouped)) {
        const g = grouped[key];
        const total = g.items.reduce((s, i) => s + (i.amount || 0), 0);
        const { data } = await supabase.from('return_orders').upsert({ ...g.order, total_amount: total }, { onConflict: 'doc_number' }).select().single();
        if (data?.id) {
          await supabase.from('return_order_items').delete().eq('return_order_id', data.id);
          await supabase.from('return_order_items').insert(g.items.map(i => ({ ...i, return_order_id: data.id })));
        }
        cnt++;
      }
      alert(`成功匯入 ${cnt} 張退貨單`); resetImport(); load();
    } catch (err) { alert('匯入失敗: ' + (err instanceof Error ? err.message : 'Unknown')); }
    finally { setImporting(false); }
  };

  const resetImport = () => { setShowImport(false); setImportStep('upload'); setExcelData([]); setExcelColumns([]); setFieldMapping({}); if (fileInputRef.current) fileInputRef.current.value = ''; };

  const filtered = list.filter(d => d.doc_number.includes(search) || (d.customer_name || '').includes(search) || (d.supplier_name || '').includes(search));

  // Import dialog
  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">從 Excel 匯入退貨單</h2><button onClick={resetImport} className="text-gray-500">✕</button></div>
      <div className="flex items-center mb-8">{['upload', 'mapping', 'preview'].map((s, i) => (
        <div key={s} className="flex items-center"><div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${importStep === s ? 'bg-teal-600 text-white' : 'bg-gray-200'}`}>{i + 1}</div>
        <span className="ml-2 mr-4 text-sm">{s === 'upload' ? '上傳' : s === 'mapping' ? '對應' : '預覽'}</span>{i < 2 && <div className="w-8 h-0.5 bg-gray-300 mr-4" />}</div>
      ))}</div>
      {importStep === 'upload' && <div className="border-2 border-dashed rounded-lg p-12 text-center"><input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" /><button onClick={() => fileInputRef.current?.click()} className="bg-teal-600 text-white px-6 py-2 rounded-lg">選擇檔案</button></div>}
      {importStep === 'mapping' && <div><p className="text-gray-600 mb-4">請將 Excel 欄位對應到資料庫欄位：</p><div className="grid grid-cols-2 gap-3 mb-6 max-h-80 overflow-y-auto">{[...RETURN_ORDER_FIELDS, ...RETURN_ITEM_FIELDS].map(f => (<div key={f.key} className="flex items-center gap-2"><label className="w-28 text-sm">{f.label}</label><select value={fieldMapping[f.key] || ''} onChange={e => setFieldMapping({...fieldMapping, [f.key]: e.target.value})} className="flex-1 border rounded px-2 py-1 text-sm"><option value="">--</option>{excelColumns.map(c => <option key={c} value={c}>{c}</option>)}</select></div>))}</div><div className="flex gap-4"><button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button><button onClick={() => setImportStep('preview')} className="px-4 py-2 bg-teal-600 text-white rounded">下一步</button></div></div>}
      {importStep === 'preview' && <div><p className="text-gray-600 mb-4">預覽前 10 筆資料（共 {excelData.length} 筆）</p><div className="overflow-x-auto mb-4 border rounded max-h-64"><table className="w-full text-sm"><thead className={thBg}><tr><th className={thStyle}>單號</th><th className={thStyle}>日期</th><th className={thStyle}>類型</th><th className={thStyle}>產品</th><th className={thStyle}>數量</th><th className={thStyle}>金額</th></tr></thead><tbody>{excelData.slice(0, 10).map((r, i) => {const qty=parseFloat(String(r[fieldMapping.qty]||0));const price=parseFloat(String(r[fieldMapping.unit_price]||0));return(<tr key={i} className="border-t"><td className="px-2 py-1">{String(r[fieldMapping.doc_number] || '')}</td><td className="px-2 py-1">{parseDate(r[fieldMapping.return_date])}</td><td className="px-2 py-1">{String(r[fieldMapping.return_type] || '')}</td><td className="px-2 py-1">{String(r[fieldMapping.product_name] || '')}</td><td className="px-2 py-1">{qty}</td><td className="px-2 py-1">{Math.round(qty*price)}</td></tr>);})}</tbody></table></div><div className="flex gap-4"><button onClick={() => setImportStep('mapping')} className="px-4 py-2 border rounded">上一步</button><button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button></div></div>}
    </div></div>
  );

  // Form view
  if (showForm) return (
    <div className="p-6"><div className="max-w-5xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯退貨單' : '新增退貨單'}</h2>
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div><label className="block text-sm font-medium mb-1">退貨單號</label><input value={form.doc_number || '(自動產生)'} disabled className="w-full border rounded px-3 py-2 bg-gray-100" /></div>
        <div><label className="block text-sm font-medium mb-1">退貨日期</label><input type="date" value={form.return_date} onChange={e => setForm({...form, return_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">退貨類型</label><select value={form.return_type} onChange={e => setForm({...form, return_type: e.target.value, customer_id: '', supplier_id: ''})} className="w-full border rounded px-3 py-2">{RETURN_TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
        <div><label className="block text-sm font-medium mb-1">狀態</label><select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="w-full border rounded px-3 py-2">{RETURN_STATUS.map(s => <option key={s}>{s}</option>)}</select></div>
        {form.return_type === '銷退' ? (
          <div className="col-span-2"><label className="block text-sm font-medium mb-1">客戶</label><ReturnCustomerSelect value={form.customer_id} onChange={(v) => setForm({...form, customer_id: v})} className="w-full" /></div>
        ) : (
          <div className="col-span-2"><label className="block text-sm font-medium mb-1">供應商</label><ReturnSupplierSelect value={form.supplier_id} onChange={(v) => setForm({...form, supplier_id: v})} className="w-full" /></div>
        )}
        <div><label className="block text-sm font-medium mb-1">原單據號碼</label><input value={form.original_doc_number} onChange={e => setForm({...form, original_doc_number: e.target.value})} className="w-full border rounded px-3 py-2" placeholder={form.return_type === '銷退' ? '銷貨單號' : '進貨單號'} /></div>
        <div><label className="block text-sm font-medium mb-1">退貨原因</label><select value={form.return_reason} onChange={e => setForm({...form, return_reason: e.target.value})} className="w-full border rounded px-3 py-2">{RETURN_REASONS.map(r => <option key={r}>{r}</option>)}</select></div>
        <div><label className="block text-sm font-medium mb-1">經辦人員</label><StaffSelect value={form.employee_id} onChange={v => setForm({...form, employee_id: v})} className="w-full" /></div>
        <div><label className="block text-sm font-medium mb-1">倉庫</label><WarehouseSelect value={form.warehouse_id} onChange={v => setForm({...form, warehouse_id: v})} className="w-full" /></div>
        <div className="col-span-2"><label className="block text-sm font-medium mb-1">備註</label><input value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
      </div>

      <h3 className="font-semibold mb-2">退貨明細</h3>
      <div className="overflow-x-auto border rounded mb-4">
        <table className="w-full text-sm"><thead className={thBg}><tr>
          <th className={thStyle}>產品</th><th className={thStyle}>品名</th><th className={thStyle}>單位</th><th className={thStyle}>數量</th><th className={thStyle}>單價</th><th className={thStyle}>金額</th><th className={thStyle}>批號</th><th className={thStyle}>退貨原因</th><th className={thStyle}>備註</th><th className={thStyle}></th>
        </tr></thead><tbody>{items.map((item, i) => (<tr key={i} className="border-t">
          <td className="p-1"><ReturnProductSelect value={item.product_id} onChange={v => updateItem(i, 'product_id', v)} onSelect={p => selectProduct(i, p)} className="w-32" /></td>
          <td className="p-1"><input value={item.product_name} readOnly className="w-full border rounded px-2 py-1 bg-gray-50" /></td>
          <td className="p-1"><input value={item.unit} readOnly className="w-16 border rounded px-2 py-1 bg-gray-50" /></td>
          <td className="p-1"><input type="number" value={item.qty} onChange={e => updateItem(i, 'qty', parseFloat(e.target.value) || 0)} className="w-20 border rounded px-2 py-1" /></td>
          <td className="p-1"><input type="number" value={item.unit_price} onChange={e => updateItem(i, 'unit_price', parseFloat(e.target.value) || 0)} className="w-20 border rounded px-2 py-1" /></td>
          <td className="p-1 text-right font-medium">{item.amount?.toLocaleString()}</td>
          <td className="p-1"><input value={item.batch_number} onChange={e => updateItem(i, 'batch_number', e.target.value)} className="w-20 border rounded px-2 py-1" /></td>
          <td className="p-1"><select value={item.return_reason} onChange={e => updateItem(i, 'return_reason', e.target.value)} className="w-24 border rounded px-2 py-1"><option value="">--</option>{RETURN_REASONS.map(r => <option key={r}>{r}</option>)}</select></td>
          <td className="p-1"><input value={item.notes} onChange={e => updateItem(i, 'notes', e.target.value)} className="w-20 border rounded px-2 py-1" /></td>
          <td className="p-1"><button onClick={() => removeItem(i)} className="text-red-500">✕</button></td>
        </tr>))}</tbody></table>
      </div>
      <button onClick={addItem} className="text-teal-600 hover:underline">+ 新增明細</button>
      <div className="text-right mt-2 font-semibold text-lg">退貨金額: ${items.reduce((s, i) => s + (i.amount || 0), 0).toLocaleString()}</div>

      <div className="flex gap-4 justify-end pt-4 border-t mt-4">
        <button onClick={() => { setShowForm(false); setForm(emptyDoc); setItems([]); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading} className="px-6 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  // List view
  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">退貨單</h1>
        <div className="flex gap-3">
          <button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">從Excel匯入</button>
          <button onClick={() => setShowForm(true)} className="bg-teal-600 text-white px-4 py-2 rounded-lg">+ 新增退貨單</button>
        </div>
      </div>
      <div className="flex flex-wrap gap-4 mb-4">
        <input placeholder="搜尋單號/客戶/供應商..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">日期:</span>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border rounded px-3 py-2" />
          <span>~</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border rounded px-3 py-2" />
        </div>
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="border rounded px-3 py-2">
          <option value="">全部類型</option>
          {RETURN_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        {(dateFrom || dateTo || typeFilter) && <button onClick={() => { setDateFrom(''); setDateTo(''); setTypeFilter(''); }} className="text-sm text-gray-500 hover:underline">清除篩選</button>}
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr>
          <th className={thStyle}>退貨單號</th><th className={thStyle}>日期</th><th className={thStyle}>類型</th><th className={thStyle}>客戶/供應商</th><th className={thStyle}>倉庫</th><th className={thStyle}>經辦</th><th className={thStyle}>金額</th><th className={thStyle}>狀態</th><th className={`${thStyle} text-center`}>操作</th>
        </tr></thead><tbody>{filtered.map(d => (<tr key={d.id} className="border-t hover:bg-gray-50">
          <td className="px-3 py-2 font-medium">{d.doc_number}</td>
          <td className="px-3 py-2">{d.return_date}</td>
          <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${d.return_type === '銷退' ? 'bg-orange-100 text-orange-800' : 'bg-purple-100 text-purple-800'}`}>{d.return_type}</span></td>
          <td className="px-3 py-2">{d.return_type === '銷退' ? (d.customer_name || d.customer_id) : (d.supplier_name || d.supplier_id)}</td>
          <td className="px-3 py-2">{d.warehouse_name || d.warehouse_id}</td>
          <td className="px-3 py-2">{d.employee_name || d.employee_id}</td>
          <td className="px-3 py-2 text-right">${d.total_amount?.toLocaleString()}</td>
          <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${d.status === '已確認' ? 'bg-blue-100 text-blue-800' : d.status === '已完成' ? 'bg-green-100 text-green-800' : d.status === '已取消' ? 'bg-red-100 text-red-800' : 'bg-gray-100'}`}>{d.status}</span></td>
          <td className="px-3 py-2 text-center space-x-2"><button onClick={() => handleEdit(d)} className="text-blue-600 hover:underline">編輯</button><button onClick={() => handleDelete(d.id!)} className="text-red-600 hover:underline">刪除</button></td>
        </tr>))}
        {filtered.length === 0 && <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">尚無退貨單資料</td></tr>}</tbody></table>
      </div>
    </div>
  );
}


// ==================== PRODUCTS PAGE ====================
const PRODUCT_FIELDS = [
  { key: 'code', label: '產品編號', required: true },
  { key: 'name', label: '品名', required: true },
  { key: 'product_type', label: '類型', required: false },
  { key: 'product_attribute', label: '屬性', required: false },
  { key: 'spec', label: '規格', required: false },
  { key: 'barcode', label: '條碼', required: false },
  { key: 'unit', label: '單位', required: false },
  { key: 'supplier_id', label: '主供應商', required: false },
  { key: 'category_id', label: '類別編號', required: false },
  { key: 'purchase_price', label: '進貨價', required: false },
  { key: 'wholesale_price', label: '批發價', required: false },
  { key: 'retail_price', label: '定價', required: false },
  { key: 'list_price', label: '定價', required: false },
  { key: 'cost_price', label: '成本', required: false },
  { key: 'selling_price', label: '售價', required: false },
  { key: 'total_stock', label: '總庫存', required: false },
  { key: 'avg_cost', label: '平均成本', required: false },
  { key: 'origin', label: '產地', required: false },
  { key: 'brand', label: '品牌', required: false },
  { key: 'notes', label: '備註', required: false },
  { key: 'stop_selling', label: '停止銷售', required: false },
  { key: 'stop_purchase', label: '停止採購', required: false },
  { key: 'tax_exempt', label: '免稅商品', required: false },
  { key: 'batch_required', label: '批號Y', required: false },
];

export function ProductsPage() {
  const [list, setList] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 50;
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [excelColumns, setExcelColumns] = useState<string[]>([]);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [categories, setCategories] = useState<{id: string; code: string; name: string}[]>([]);
  const [suppliers, setSuppliers] = useState<{id: string; code: string; short_name: string}[]>([]);

  const emptyProduct: Product = {
    code: '', name: '', spec: '', barcode: '', unit: '', supplier_id: '', category_id: '',
    product_type: '40', product_attribute: '一般商品', model: '', batch_no2: '',
    purchase_price: 0, wholesale_price: 0, selling_price: 0, list_price: 0, cost_price: 0, retail_price: 0, 
    standard_cost: 0, stock_qty: 0, total_stock: 0, avg_cost: 0,
    price_list: [], discount_rate: 0,
    origin: '', brand: '', color: '', certification: '', notes: '', stop_selling: false, stop_purchase: false, 
    tax_exempt: false, batch_required: false, is_virtual: false, image_url: '', status: 'active'
  };
  const [form, setForm] = useState<Product>(emptyProduct);

  useEffect(() => { 
    load(); 
    loadCategories();
    loadSuppliers();
  }, [statusFilter, categoryFilter, currentPage, search]);

  const loadCategories = async () => {
    const { data } = await supabase.from('product_categories').select('id, code, name').order('code');
    setCategories(data || []);
  };
  const loadSuppliers = async () => {
    const { data } = await supabase.from('suppliers').select('id, code, short_name').order('code');
    setSuppliers(data || []);
  };

  const load = async () => {
    const from = (currentPage - 1) * pageSize;
    const to = from + pageSize - 1;
    let q = supabase.from('products').select('*', { count: 'exact' }).order('code');
    if (statusFilter !== 'all') q = q.eq('status', statusFilter);
    if (categoryFilter) q = q.eq('category_id', categoryFilter);
    if (search.trim()) {
      q = q.or(`code.ilike.%${search.trim()}%,name.ilike.%${search.trim()}%,barcode.ilike.%${search.trim()}%`);
    }
    q = q.range(from, to);
    const { data, count } = await q;
    setList(data || []);
    setTotal(count || 0);
  };

  // 當搜尋條件改變時重置頁碼
  useEffect(() => { setCurrentPage(1); }, [search, categoryFilter, statusFilter]);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) await supabase.from('products').update(form).eq('id', editing.id);
      else await supabase.from('products').insert(form);
      setShowForm(false); setForm(emptyProduct); setEditing(null); load();
    } finally { setLoading(false); }
  };

  const handleEdit = (p: Product) => { setForm(p); setEditing(p); setShowForm(true); };
  const handleDelete = async (id: string) => {
    if (!confirm('確定刪除此產品？')) return;
    await supabase.from('products').delete().eq('id', id); load();
  };

  // 自动生成产品编号
  const generateProductCode = async () => {
    if (!form.product_type || !form.category_id) {
      alert('請先選擇類型和類別');
      return;
    }
    
    const typeCode = form.product_type;
    const categoryCode = form.category_id;
    const prefix = typeCode + categoryCode;
    
    // 查询同类型同分类的最大序号
    const { data, error } = await supabase
      .from('products')
      .select('code')
      .like('code', `${prefix}%`)
      .order('code', { ascending: false })
      .limit(1);
    
    let nextSerial = '001';
    if (data && data.length > 0) {
      const lastCode = data[0].code;
      const lastSerial = lastCode.substring(prefix.length);
      const nextNum = (parseInt(lastSerial) || 0) + 1;
      nextSerial = String(nextNum).padStart(3, '0');
    }
    
    const newCode = prefix + nextSerial;
    setForm({...form, code: newCode});
  };

  // 添加/删除客户定价项
  const addPriceItem = () => {
    const newPriceList = [...(form.price_list || []), { customer_type: '', customer_id: '', customer_name: '', price: null, discount_rate: null }];
    setForm({...form, price_list: newPriceList});
  };
  
  const removePriceItem = (index: number) => {
    const newPriceList = form.price_list.filter((_, i) => i !== index);
    setForm({...form, price_list: newPriceList});
  };
  
  const updatePriceItem = (index: number, field: string, value: string | number | null) => {
    const newPriceList = [...form.price_list];
    newPriceList[index] = { ...newPriceList[index], [field]: value };
    // 金额和折数二选一
    if (field === 'price' && value) {
      newPriceList[index].discount_rate = null;
    } else if (field === 'discount_rate' && value) {
      newPriceList[index].price = null;
    }
    setForm({...form, price_list: newPriceList});
  };

  // Excel import
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target?.result, { type: 'binary' });
      const json = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]) as Record<string, unknown>[];
      if (json.length > 0) {
        const cols = Object.keys(json[0]);
        setExcelColumns(cols); setExcelData(json);
        // Auto-map columns
        const autoMap: Record<string, string> = {};
        const labelMap: Record<string, string[]> = {
          'code': ['產品編號', '貨號', '商品編號', '編號'],
          'name': ['品名', '產品名稱', '商品名稱', '名稱'],
          'product_type': ['類型', '產品類型'],
          'product_attribute': ['屬性', '產品屬性'],
          'spec': ['規格'],
          'barcode': ['條碼', 'EAN', 'UPC'],
          'unit': ['單位'],
          'supplier_id': ['主供應商', '供應商', '廠商'],
          'category_id': ['類別編號', '類別', '分類'],
          'purchase_price': ['進貨價', '採購價'],
          'wholesale_price': ['批發價'],
          'retail_price': ['定價', '零售價'],
          'list_price': ['定價'],
          'cost_price': ['進價', '成本'],
          'selling_price': ['售價', '銷售價'],
          'total_stock': ['總庫存', '庫存'],
          'avg_cost': ['平均成本'],
          'origin': ['產地'],
          'brand': ['品牌'],
          'notes': ['備註'],
          'stop_selling': ['停止銷售'],
          'stop_purchase': ['停止採購'],
          'tax_exempt': ['免稅商品'],
          'batch_required': ['批號Y', '批號'],
        };
        Object.entries(labelMap).forEach(([key, labels]) => {
          const match = cols.find(c => labels.some(l => c === l || c.includes(l)));
          if (match) autoMap[key] = match;
        });
        setFieldMapping(autoMap); setImportStep('mapping');
      }
    };
    reader.readAsBinaryString(file);
  };

  const mapRow = (row: Record<string, unknown>): Partial<Product> => {
    const rec: Record<string, unknown> = {};
    PRODUCT_FIELDS.forEach(f => {
      const col = fieldMapping[f.key];
      if (col && row[col] !== undefined) {
        let val = row[col];
        if (['list_price', 'cost_price', 'selling_price', 'retail_price', 'total_stock', 'avg_cost', 'purchase_price', 'wholesale_price'].includes(f.key)) {
          val = parseFloat(String(val)) || 0;
        } else if (['stop_selling', 'stop_purchase', 'tax_exempt', 'batch_required'].includes(f.key)) {
          val = val === true || val === 't' || val === 'Y' || val === '是' || val === 1;
        } else {
          val = String(val || '').trim();
        }
        rec[f.key] = val;
      }
    });
    if (!rec.status) rec.status = 'active';
    if (!rec.product_type) rec.product_type = '40';
    if (!rec.product_attribute) rec.product_attribute = '一般商品';
    return rec as Partial<Product>;
  };

  const executeImport = async () => {
    if (!fieldMapping.code || !fieldMapping.name) { alert('請對應「產品編號」和「品名」'); return; }
    setImporting(true);
    try {
      let cnt = 0;
      for (const row of excelData) {
        const rec = mapRow(row);
        if (rec.code && rec.name) {
          await supabase.from('products').upsert(rec, { onConflict: 'code' });
          cnt++;
        }
      }
      alert(`成功匯入 ${cnt} 筆產品`); resetImport(); load();
    } catch (err) { alert('匯入失敗: ' + (err instanceof Error ? err.message : '')); }
    finally { setImporting(false); }
  };

  const resetImport = () => { setShowImport(false); setImportStep('upload'); setExcelData([]); setExcelColumns([]); setFieldMapping({}); if (fileInputRef.current) fileInputRef.current.value = ''; };
  const previewData = excelData.slice(0, 10).map(mapRow);
  // 已在後端過濾，直接使用 list
  const filtered = list;
  const totalPages = Math.ceil(total / pageSize) || 1;

  // Import dialog
  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">從 Excel 匯入產品</h2><button onClick={resetImport} className="text-gray-500">✕</button></div>
      <div className="flex items-center mb-8">{['upload', 'mapping', 'preview'].map((s, i) => (
        <div key={s} className="flex items-center"><div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${importStep === s ? 'bg-teal-600 text-white' : 'bg-gray-200'}`}>{i + 1}</div>
        <span className="ml-2 mr-4 text-sm">{s === 'upload' ? '上傳' : s === 'mapping' ? '對應' : '預覽'}</span>{i < 2 && <div className="w-8 h-0.5 bg-gray-300 mr-4" />}</div>
      ))}</div>
      {importStep === 'upload' && <div className="border-2 border-dashed rounded-lg p-12 text-center"><input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" /><button onClick={() => fileInputRef.current?.click()} className="bg-teal-600 text-white px-6 py-2 rounded-lg">選擇檔案</button><p className="mt-4 text-gray-500">支援 .xlsx, .xls</p></div>}
      {importStep === 'mapping' && <div><p className="text-gray-600 mb-4">請將 Excel 欄位對應到資料庫欄位：</p><div className="grid grid-cols-2 gap-3 mb-6 max-h-96 overflow-y-auto">{PRODUCT_FIELDS.map(f => (<div key={f.key} className="flex items-center gap-2"><label className="w-24 text-sm">{f.label} {f.required && <span className="text-red-500">*</span>}</label><select value={fieldMapping[f.key] || ''} onChange={e => setFieldMapping({...fieldMapping, [f.key]: e.target.value})} className="flex-1 border rounded px-2 py-1 text-sm"><option value="">--</option>{excelColumns.map(c => <option key={c} value={c}>{c}</option>)}</select></div>))}</div><div className="flex gap-4"><button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button><button onClick={() => setImportStep('preview')} disabled={!fieldMapping.code || !fieldMapping.name} className="px-4 py-2 bg-teal-600 text-white rounded disabled:opacity-50">下一步</button></div></div>}
      {importStep === 'preview' && <div><p className="text-gray-600 mb-4">預覽前 10 筆（共 {excelData.length} 筆）</p><div className="overflow-x-auto mb-4 border rounded max-h-64"><table className="w-full text-sm"><thead className={thBg}><tr><th className={thStyle}>編號</th><th className={thStyle}>品名</th><th className={thStyle}>規格</th><th className={thStyle}>單位</th><th className={thStyle}>售價</th><th className={thStyle}>庫存</th></tr></thead><tbody>{previewData.map((r, i) => <tr key={i} className="border-t"><td className="px-2 py-1">{r.code}</td><td className="px-2 py-1">{r.name}</td><td className="px-2 py-1">{r.spec}</td><td className="px-2 py-1">{r.unit}</td><td className="px-2 py-1">{r.selling_price}</td><td className="px-2 py-1">{r.total_stock}</td></tr>)}</tbody></table></div><div className="flex gap-4"><button onClick={() => setImportStep('mapping')} className="px-4 py-2 border rounded">上一步</button><button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button></div></div>}
    </div></div>
  );

  // Form view
  if (showForm) return (
    <div className="p-6"><div className="max-w-6xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯產品' : '新增產品'}</h2>
      <div className="grid grid-cols-4 gap-4">
        {/* 基本信息 */}
        <div><label className="block text-sm font-medium mb-1">產品編號 *</label><div className="flex gap-2"><input value={form.code} onChange={e => setForm({...form, code: e.target.value})} className="flex-1 border rounded px-3 py-2" required /><button type="button" onClick={generateProductCode} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-semibold">A+</button></div></div>
        <div><label className="block text-sm font-medium mb-1">條碼 *</label><input value={form.barcode} onChange={e => setForm({...form, barcode: e.target.value})} className="w-full border rounded px-3 py-2" required /></div>
        <div><label className="block text-sm font-medium mb-1">單位 *</label><input value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} className="w-full border rounded px-3 py-2" required /></div>
        <div><label className="block text-sm font-medium mb-1">產品別</label><select value={form.product_attribute} onChange={e => setForm({...form, product_attribute: e.target.value})} className="w-full border rounded px-3 py-2"><option value="一般商品">一般商品</option><option value="批號商品">批號商品</option></select></div>
        
        <div className="col-span-2"><label className="block text-sm font-medium mb-1">品名 *</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border rounded px-3 py-2" required /></div>
        <div><label className="block text-sm font-medium mb-1">屬性 *</label><input value={form.model} onChange={e => setForm({...form, model: e.target.value})} className="w-full border rounded px-3 py-2" required placeholder="原為型號" /></div>
        <div><label className="block text-sm font-medium mb-1">品牌 *</label><input value={form.brand} onChange={e => setForm({...form, brand: e.target.value})} className="w-full border rounded px-3 py-2" required /></div>
        
        <div><label className="block text-sm font-medium mb-1">規格 *</label><input value={form.spec} onChange={e => setForm({...form, spec: e.target.value})} className="w-full border rounded px-3 py-2" required /></div>
        <div><label className="block text-sm font-medium mb-1">批號2 *</label><input value={form.batch_no2} onChange={e => setForm({...form, batch_no2: e.target.value})} className="w-full border rounded px-3 py-2" required placeholder="原為類別編號" /></div>
        <div><label className="block text-sm font-medium mb-1">主供應商 *</label><select value={form.supplier_id} onChange={e => setForm({...form, supplier_id: e.target.value})} className="w-full border rounded px-3 py-2" required><option value="">--</option>{suppliers.map(s => <option key={s.id} value={s.code}>{s.code} - {s.short_name}</option>)}</select></div>
        <div><label className="block text-sm font-medium mb-1">廠商型號 *</label><input value={form.color} onChange={e => setForm({...form, color: e.target.value})} className="w-full border rounded px-3 py-2" required placeholder="原為顏色" /></div>

        {/* 价格区块 */}
        <div className="col-span-4 border-t pt-4 mt-2"><h3 className="font-semibold mb-3">價格設定</h3></div>
        
        <div><label className="block text-sm font-medium mb-1">平均成本</label><input type="number" value={form.avg_cost} readOnly className="w-full border rounded px-3 py-2 bg-gray-100" /><p className="text-xs text-gray-500 mt-1">由進貨單自動計算（加權平均法）</p></div>
        <div><label className="block text-sm font-medium mb-1">標準成本</label><input type="number" value={form.standard_cost} onChange={e => setForm({...form, standard_cost: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /><p className="text-xs text-gray-500 mt-1">手動設定的參考成本</p></div>
        <div><label className="block text-sm font-medium mb-1">售價</label><input type="number" value={form.selling_price} onChange={e => setForm({...form, selling_price: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">定價</label><input type="number" value={form.retail_price} onChange={e => setForm({...form, retail_price: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>

        {/* 客户定价列表 */}
        <div className="col-span-4">
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium">客戶定價列表</label>
            <button type="button" onClick={addPriceItem} className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700">+ 新增客戶定價</button>
          </div>
          <div className="text-xs text-gray-500 mb-2">金額和折數二擇一，不能同時填寫</div>
          <div className="space-y-2">
            {(form.price_list || []).map((item, index) => (
              <div key={index} className="flex gap-2 items-center bg-gray-50 p-2 rounded">
                <select value={item.customer_type || ''} onChange={e => updatePriceItem(index, 'customer_type', e.target.value)} className="w-28 border rounded px-2 py-1 text-sm">
                  <option value="">選擇類型</option>
                  <option value="批發商">批發商</option>
                  <option value="零售商">零售商</option>
                  <option value="經銷商">經銷商</option>
                  <option value="VIP">VIP客戶</option>
                  <option value="指定客戶">指定客戶</option>
                </select>
                <CustomerSelectForPrice value={item.customer_id || ''} onChange={(id, name) => { updatePriceItem(index, 'customer_id', id); updatePriceItem(index, 'customer_name', name || ''); }} disabled={item.customer_type !== '指定客戶'} />
                <input type="number" value={item.price || ''} onChange={e => updatePriceItem(index, 'price', e.target.value ? parseFloat(e.target.value) : null)} placeholder="金額" className={`w-24 border rounded px-2 py-1 text-sm ${item.discount_rate ? 'bg-gray-200' : ''}`} disabled={!!item.discount_rate} />
                <input type="number" step="0.01" value={item.discount_rate || ''} onChange={e => updatePriceItem(index, 'discount_rate', e.target.value ? parseFloat(e.target.value) : null)} placeholder="折數(0.9)" className={`w-24 border rounded px-2 py-1 text-sm ${item.price ? 'bg-gray-200' : ''}`} disabled={!!item.price} />
                <button type="button" onClick={() => removePriceItem(index)} className="px-2 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700">刪除</button>
              </div>
            ))}
            {(form.price_list || []).length === 0 && <p className="text-sm text-gray-500">尚未新增客戶定價，點擊上方按鈕新增</p>}
          </div>
        </div>

        {/* 其他设置 */}
        <div className="col-span-4 border-t pt-4 mt-2"><h3 className="font-semibold mb-3">其他設定</h3></div>
        
        <div className="col-span-4 flex flex-wrap gap-4">
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.stop_selling} onChange={e => setForm({...form, stop_selling: e.target.checked})} />停用</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.tax_exempt} onChange={e => setForm({...form, tax_exempt: e.target.checked})} />免稅商品</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_virtual} onChange={e => setForm({...form, is_virtual: e.target.checked})} />虛擬商品（不扣庫存）</label>
        </div>
        
        <div className="col-span-4"><label className="block text-sm font-medium mb-1">備註</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} /></div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyProduct); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading || !form.code || !form.name} className="px-6 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  // List view
  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">產品主檔</h1>
        <div className="flex gap-3">
          <button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">從Excel匯入</button>
          <button onClick={() => setShowForm(true)} className="bg-teal-600 text-white px-4 py-2 rounded-lg">+ 新增產品</button>
        </div>
      </div>
      <div className="flex flex-wrap gap-4 mb-4">
        <input placeholder="搜尋編號/品名/條碼..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="border rounded px-3 py-2">
          <option value="">全部類別</option>
          {categories.map(c => <option key={c.id} value={c.code}>{c.name}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded px-3 py-2">
          <option value="active">啟用</option>
          <option value="inactive">停用</option>
          <option value="all">全部</option>
        </select>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr>
          <th className={thStyle}>編號</th><th className={thStyle}>品名</th><th className={thStyle}>類型</th><th className={thStyle}>屬性</th><th className={thStyle}>規格</th><th className={thStyle}>單位</th><th className={thStyle}>售價</th><th className={thStyle}>庫存</th><th className={thStyle}>狀態</th><th className={`${thStyle} text-center`}>操作</th>
        </tr></thead><tbody>{filtered.map(p => (<tr key={p.id} className="border-t hover:bg-gray-50">
          <td className="px-3 py-2">{p.code}</td>
          <td className="px-3 py-2">{p.name}</td>
          <td className="px-3 py-2">{p.product_type === '10' ? '原料' : p.product_type === '20' ? '半成品' : p.product_type === '30' ? '成品' : '其他'}</td>
          <td className="px-3 py-2">{p.product_attribute}</td>
          <td className="px-3 py-2">{p.spec}</td>
          <td className="px-3 py-2">{p.unit}</td>
          <td className="px-3 py-2 text-right">${p.selling_price?.toLocaleString()}</td>
          <td className="px-3 py-2 text-right">{p.total_stock?.toLocaleString()}</td>
          <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${p.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100'}`}>{p.status === 'active' ? '啟用' : '停用'}</span></td>
          <td className="px-3 py-2 text-center space-x-2"><button onClick={() => handleEdit(p)} className="text-blue-600 hover:underline">編輯</button><button onClick={() => handleDelete(p.id!)} className="text-red-600 hover:underline">刪除</button></td>
        </tr>))}
        {filtered.length === 0 && <tr><td colSpan={10} className="px-4 py-8 text-center text-gray-500">尚無產品資料</td></tr>}</tbody></table>
      </div>

      <div className="flex justify-between items-center mt-4">
        <span className="text-sm text-gray-600">總共 {total} 筆資料</span>
        <div className="flex gap-2">
          <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-3 py-1 border rounded disabled:opacity-50">上一頁</button>
          <span className="px-3 py-1">第 {currentPage} / {totalPages} 頁</span>
          <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage >= totalPages} className="px-3 py-1 border rounded disabled:opacity-50">下一頁</button>
        </div>
      </div>
    </div>
  );
}

// ==================== INVENTORY PAGE ====================
interface InventoryItem {
  id?: string;
  warehouse_id: string;
  product_id: string;
  batch_number: string;
  expiry_date: string;
  qty: number;
  avg_cost: number;
  last_update?: string;
  warehouse_name?: string;
  product_name?: string;
}

export function InventoryPage() {
  const [list, setList] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('');
  const [showAdjust, setShowAdjust] = useState(false);
  const [adjustItem, setAdjustItem] = useState<InventoryItem | null>(null);
  const [adjustQty, setAdjustQty] = useState(0);
  const [adjustReason, setAdjustReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [warehouses, setWarehouses] = useState<{warehouse_id: string; warehouse_name: string}[]>([]);
  const [products, setProducts] = useState<{code: string; name: string}[]>([]);
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [excelColumns, setExcelColumns] = useState<string[]>([]);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { load(); loadMasters(); }, [warehouseFilter]);

  const loadMasters = async () => {
    const [whRes, prodRes] = await Promise.all([
      supabase.from('warehouses').select('warehouse_id, warehouse_name').order('warehouse_id'),
      supabase.from('products').select('code, name').eq('status', 'active').order('code')
    ]);
    setWarehouses(whRes.data || []);
    setProducts(prodRes.data || []);
  };

  const load = async () => {
    let q = supabase.from('inventory').select('*').order('product_id');
    if (warehouseFilter) q = q.eq('warehouse_id', warehouseFilter);
    const { data } = await q;
    // Enrich
    const enriched = (data || []).map((inv: InventoryItem) => ({
      ...inv,
      warehouse_name: warehouses.find(w => w.warehouse_id === inv.warehouse_id)?.warehouse_name || inv.warehouse_id,
      product_name: products.find(p => p.code === inv.product_id)?.name || inv.product_id,
    }));
    setList(enriched);
  };

  const openAdjust = (item: InventoryItem) => {
    setAdjustItem(item);
    setAdjustQty(item.qty);
    setAdjustReason('');
    setShowAdjust(true);
  };

  const handleAdjust = async () => {
    if (!adjustItem) return;
    setLoading(true);
    try {
      await supabase.from('inventory').update({ qty: adjustQty, last_update: new Date().toISOString() }).eq('id', adjustItem.id);
      // Create adjustment record
      const adjDocNum = genDocNumber('AD');
      const { data: adjDoc } = await supabase.from('stock_adjustments').insert({
        doc_number: adjDocNum,
        adjust_date: new Date().toISOString().split('T')[0],
        warehouse: adjustItem.warehouse_id,
        adjust_reason: adjustReason || '手動調整',
        notes: `從 ${adjustItem.qty} 調整為 ${adjustQty}`,
      }).select().single();
      if (adjDoc?.id) {
        await supabase.from('stock_adjustment_items').insert({
          adjustment_id: adjDoc.id,
          product_id: adjustItem.product_id,
          product_name: adjustItem.product_name,
          qty: adjustQty - adjustItem.qty,
          batch_number: adjustItem.batch_number,
          notes: adjustReason,
        });
      }
      setShowAdjust(false); setAdjustItem(null); load();
    } finally { setLoading(false); }
  };

  // Excel import
  const INVENTORY_FIELDS = [
    { key: 'warehouse_id', label: '倉庫' },
    { key: 'product_id', label: '產品編號' },
    { key: 'batch_number', label: '批號' },
    { key: 'expiry_date', label: '效期' },
    { key: 'qty', label: '數量' },
    { key: 'avg_cost', label: '平均成本' },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target?.result, { type: 'binary' });
      const json = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]) as Record<string, unknown>[];
      if (json.length > 0) {
        const cols = Object.keys(json[0]);
        setExcelColumns(cols); setExcelData(json);
        const auto: Record<string, string> = {};
        INVENTORY_FIELDS.forEach(f => {
          const m = cols.find(c => c === f.label || c.includes(f.label));
          if (m) auto[f.key] = m;
        });
        setFieldMapping(auto); setImportStep('mapping');
      }
    };
    reader.readAsBinaryString(file);
  };

  const parseDate = (val: unknown): string => {
    if (!val) return '';
    if (typeof val === 'number') return new Date((val - 25569) * 86400 * 1000).toISOString().split('T')[0];
    return String(val);
  };

  const executeImport = async () => {
    if (!fieldMapping.warehouse_id || !fieldMapping.product_id) { alert('請對應「倉庫」和「產品編號」'); return; }
    setImporting(true);
    try {
      let cnt = 0;
      for (const row of excelData) {
        const rec = {
          warehouse_id: String(row[fieldMapping.warehouse_id] || '').trim(),
          product_id: String(row[fieldMapping.product_id] || '').trim(),
          batch_number: String(row[fieldMapping.batch_number] || '').trim(),
          expiry_date: parseDate(row[fieldMapping.expiry_date]) || null,
          qty: parseFloat(String(row[fieldMapping.qty])) || 0,
          avg_cost: parseFloat(String(row[fieldMapping.avg_cost])) || 0,
          last_update: new Date().toISOString(),
        };
        if (rec.warehouse_id && rec.product_id) {
          await supabase.from('inventory').upsert(rec, { onConflict: 'warehouse_id,product_id,batch_number' });
          cnt++;
        }
      }
      alert(`成功匯入 ${cnt} 筆庫存`); resetImport(); load();
    } catch (err) { alert('匯入失敗: ' + (err instanceof Error ? err.message : '')); }
    finally { setImporting(false); }
  };

  const resetImport = () => { setShowImport(false); setImportStep('upload'); setExcelData([]); setExcelColumns([]); setFieldMapping({}); if (fileInputRef.current) fileInputRef.current.value = ''; };

  const filtered = list.filter(inv => 
    (inv.product_id || '').includes(search) || 
    (inv.product_name || '').includes(search) || 
    (inv.batch_number || '').includes(search)
  );

  // Low stock warning
  const lowStockItems = filtered.filter(inv => inv.qty <= 10 && inv.qty > 0);

  // Import dialog
  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">從 Excel 匯入庫存</h2><button onClick={resetImport} className="text-gray-500">✕</button></div>
      <div className="flex items-center mb-8">{['upload', 'mapping', 'preview'].map((s, i) => (
        <div key={s} className="flex items-center"><div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${importStep === s ? 'bg-teal-600 text-white' : 'bg-gray-200'}`}>{i + 1}</div>
        <span className="ml-2 mr-4 text-sm">{s === 'upload' ? '上傳' : s === 'mapping' ? '對應' : '預覽'}</span>{i < 2 && <div className="w-8 h-0.5 bg-gray-300 mr-4" />}</div>
      ))}</div>
      {importStep === 'upload' && <div className="border-2 border-dashed rounded-lg p-12 text-center"><input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" /><button onClick={() => fileInputRef.current?.click()} className="bg-teal-600 text-white px-6 py-2 rounded-lg">選擇檔案</button></div>}
      {importStep === 'mapping' && <div><div className="grid grid-cols-2 gap-3 mb-6">{INVENTORY_FIELDS.map(f => (<div key={f.key} className="flex items-center gap-2"><label className="w-24 text-sm">{f.label}</label><select value={fieldMapping[f.key] || ''} onChange={e => setFieldMapping({...fieldMapping, [f.key]: e.target.value})} className="flex-1 border rounded px-2 py-1 text-sm"><option value="">--</option>{excelColumns.map(c => <option key={c} value={c}>{c}</option>)}</select></div>))}</div><div className="flex gap-4"><button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button><button onClick={() => setImportStep('preview')} className="px-4 py-2 bg-teal-600 text-white rounded">下一步</button></div></div>}
      {importStep === 'preview' && <div><p className="text-gray-600 mb-4">共 {excelData.length} 筆</p><div className="flex gap-4"><button onClick={() => setImportStep('mapping')} className="px-4 py-2 border rounded">上一步</button><button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button></div></div>}
    </div></div>
  );

  // Adjust dialog
  if (showAdjust && adjustItem) return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-96">
        <h3 className="text-lg font-bold mb-4">庫存調整</h3>
        <div className="space-y-4">
          <div><label className="block text-sm font-medium mb-1">產品</label><div className="p-2 bg-gray-100 rounded">{adjustItem.product_name} ({adjustItem.product_id})</div></div>
          <div><label className="block text-sm font-medium mb-1">倉庫</label><div className="p-2 bg-gray-100 rounded">{adjustItem.warehouse_name}</div></div>
          <div><label className="block text-sm font-medium mb-1">批號</label><div className="p-2 bg-gray-100 rounded">{adjustItem.batch_number || '-'}</div></div>
          <div><label className="block text-sm font-medium mb-1">原數量</label><div className="p-2 bg-gray-100 rounded">{adjustItem.qty}</div></div>
          <div><label className="block text-sm font-medium mb-1">調整後數量</label><input type="number" value={adjustQty} onChange={e => setAdjustQty(parseFloat(e.target.value) || 0)} className="w-full border rounded px-3 py-2" /></div>
          <div><label className="block text-sm font-medium mb-1">調整原因</label><input value={adjustReason} onChange={e => setAdjustReason(e.target.value)} className="w-full border rounded px-3 py-2" placeholder="請輸入原因" /></div>
        </div>
        <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
          <button onClick={() => { setShowAdjust(false); setAdjustItem(null); }} className="px-4 py-2 border rounded">取消</button>
          <button onClick={handleAdjust} disabled={loading} className="px-4 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{loading ? '處理中...' : '確認調整'}</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">庫存查詢</h1>
        <button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">從Excel匯入</button>
      </div>

      {/* Low stock warning */}
      {lowStockItems.length > 0 && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-center gap-2 text-yellow-800 font-medium">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            庫存預警：{lowStockItems.length} 項產品庫存偏低
          </div>
          <div className="mt-2 text-sm text-yellow-700">
            {lowStockItems.slice(0, 5).map(inv => (
              <span key={inv.id} className="mr-3">{inv.product_name}: {inv.qty}</span>
            ))}
            {lowStockItems.length > 5 && <span>...等</span>}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-4 mb-4">
        <input placeholder="搜尋產品/批號..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <select value={warehouseFilter} onChange={e => setWarehouseFilter(e.target.value)} className="border rounded px-3 py-2">
          <option value="">全部倉庫</option>
          {warehouses.map(w => <option key={w.warehouse_id} value={w.warehouse_id}>{w.warehouse_name}</option>)}
        </select>
        {warehouseFilter && <button onClick={() => setWarehouseFilter('')} className="text-sm text-gray-500 hover:underline">清除篩選</button>}
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr>
          <th className={thStyle}>倉庫</th><th className={thStyle}>產品編號</th><th className={thStyle}>品名</th><th className={thStyle}>批號</th><th className={thStyle}>效期</th><th className={thStyle}>數量</th><th className={thStyle}>平均成本</th><th className={thStyle}>最後更新</th><th className={`${thStyle} text-center`}>操作</th>
        </tr></thead><tbody>{filtered.slice(0, 100).map(inv => (<tr key={inv.id} className={`border-t hover:bg-gray-50 ${inv.qty <= 10 ? 'bg-yellow-50' : ''}`}>
          <td className="px-3 py-2">{inv.warehouse_name || inv.warehouse_id}</td>
          <td className="px-3 py-2">{inv.product_id}</td>
          <td className="px-3 py-2">{inv.product_name}</td>
          <td className="px-3 py-2">{inv.batch_number || '-'}</td>
          <td className="px-3 py-2">{inv.expiry_date || '-'}</td>
          <td className={`px-3 py-2 text-right font-medium ${inv.qty <= 10 ? 'text-red-600' : ''}`}>{inv.qty?.toLocaleString()}</td>
          <td className="px-3 py-2 text-right">${inv.avg_cost?.toLocaleString()}</td>
          <td className="px-3 py-2 text-sm text-gray-500">{inv.last_update ? new Date(inv.last_update).toLocaleDateString() : '-'}</td>
          <td className="px-3 py-2 text-center"><button onClick={() => openAdjust(inv)} className="text-blue-600 hover:underline">調整</button></td>
        </tr>))}
        {filtered.length === 0 && <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">尚無庫存資料</td></tr>}</tbody></table>
        {filtered.length > 100 && <div className="p-4 text-center text-gray-500">顯示前 100 筆，共 {filtered.length} 筆</div>}
      </div>
    </div>
  );
}


// BOM分裝表頁面
export function BOMPage() {
  const [list, setList] = useState<BOMHeader[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<BOMHeader | null>(null);
  const [items, setItems] = useState<BOMItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showTrace, setShowTrace] = useState(false);
  const [traceData, setTraceData] = useState<{header: BOMHeader; items: BOMItem[]} | null>(null);
  const [showReverseTrace, setShowReverseTrace] = useState(false);
  const [reverseTraceData, setReverseTraceData] = useState<{batch: string; boms: {header: BOMHeader; item: BOMItem}[]} | null>(null);
  const [reverseSearch, setReverseSearch] = useState('');
  
  // Excel import states
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'preview'>('upload');
  const [importData, setImportData] = useState<{header: Partial<BOMHeader>; items: Partial<BOMItem>[]}[]>([]);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const emptyBOM: BOMHeader = {
    bom_id: '', bom_date: new Date().toISOString().split('T')[0], finished_product_id: '',
    finished_product_name: '', finished_batch_number: '', finished_qty: 0, finished_unit: '',
    warehouse_id: '', employee_id: '', expiry_date: '', notes: '', status: '草稿'
  };
  const [form, setForm] = useState<BOMHeader>(emptyBOM);

  useEffect(() => { load(); }, [statusFilter]);
  
  const load = async () => {
    let q = supabase.from('bom_headers').select('*').order('created_at', { ascending: false });
    if (statusFilter !== 'all') q = q.eq('status', statusFilter);
    const { data } = await q;
    setList(data || []);
  };

  const generateBOMId = () => {
    const now = new Date();
    const y = String(now.getFullYear()).slice(-2);
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const r = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
    return `BOM${y}${m}${d}${r}`;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const finalForm: Record<string, unknown> = { ...form, bom_id: form.bom_id || generateBOMId() };
      // 清理空的 uuid 字段
      if (!finalForm.warehouse_id || finalForm.warehouse_id === '') delete finalForm.warehouse_id;
      if (!finalForm.finished_product_id || finalForm.finished_product_id === '') delete finalForm.finished_product_id;
      
      let bomId = editing?.id;
      if (editing) {
        await supabase.from('bom_headers').update(finalForm).eq('id', editing.id);
      } else {
        delete finalForm.id; // 新增時刪除 id，讓資料庫自動生成
        const { data, error } = await supabase.from('bom_headers').insert(finalForm).select().single();
        if (error) { console.error('Insert error:', error); alert('儲存失敗: ' + error.message); return; }
        bomId = data?.id;
      }
      if (bomId) {
        await supabase.from('bom_items').delete().eq('bom_header_id', bomId);
        if (items.length > 0) {
          await supabase.from('bom_items').insert(items.map(it => ({ ...it, bom_header_id: bomId })));
        }
      }
      setShowForm(false);
      setForm(emptyBOM);
      setItems([]);
      setEditing(null);
      load();
    } finally { setLoading(false); }
  };

  const handleEdit = async (bom: BOMHeader) => {
    setForm(bom);
    setEditing(bom);
    const { data } = await supabase.from('bom_items').select('*').eq('bom_header_id', bom.id);
    setItems(data || []);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此BOM分裝表嗎？')) return;
    await supabase.from('bom_items').delete().eq('bom_header_id', id);
    await supabase.from('bom_headers').delete().eq('id', id);
    load();
  };

  const addItem = () => {
    setItems([...items, { material_product_id: '', material_product_name: '', material_batch_number: '', material_unit: '', usage_qty: 0, total_qty: 0, notes: '' }]);
  };

  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));

  const updateItem = (i: number, field: keyof BOMItem, val: unknown) => {
    const newItems = [...items];
    (newItems[i] as unknown as Record<string, unknown>)[field] = val;
    // 自動計算總用量
    if (field === 'usage_qty') {
      newItems[i].total_qty = (form.finished_qty || 0) * (Number(val) || 0);
    }
    setItems(newItems);
  };

  const selectMaterial = (i: number, p: Partial<Product> | null) => {
    if (!p) return;
    const newItems = [...items];
    newItems[i].material_product_name = p.name || '';
    newItems[i].material_unit = p.unit || '';
    setItems(newItems);
  };

  const selectFinishedProduct = (p: Partial<Product> | null) => {
    if (!p) return;
    setForm({ ...form, finished_product_name: p.name || '', finished_unit: p.unit || '' });
  };

  // 重新計算所有明細的總用量
  useEffect(() => {
    if (items.length > 0 && form.finished_qty > 0) {
      setItems(items.map(it => ({ ...it, total_qty: (form.finished_qty || 0) * (it.usage_qty || 0) })));
    }
  }, [form.finished_qty]);

  const handleTrace = async (bom: BOMHeader) => {
    const { data: itemsData } = await supabase.from('bom_items').select('*').eq('bom_header_id', bom.id);
    setTraceData({ header: bom, items: itemsData || [] });
    setShowTrace(true);
  };

  const generateLabels = async (bom: BOMHeader) => {
    const labelId = `LBL${Date.now()}`;
    const labelContent = {
      product_name: bom.finished_product_name,
      batch_number: bom.finished_batch_number,
      expiry_date: bom.expiry_date,
      qty: bom.finished_qty,
      unit: bom.finished_unit
    };
    await supabase.from('product_labels').insert({
      label_id: labelId,
      bom_id: bom.bom_id,
      product_id: bom.finished_product_id,
      batch_number: bom.finished_batch_number,
      expiry_date: bom.expiry_date,
      print_date: new Date().toISOString().split('T')[0],
      qty: bom.finished_qty,
      label_content: labelContent,
      status: '待列印'
    });
    alert('標籤已產生，請至標籤管理查看');
  };

  // Excel 匯入功能
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target?.result;
      const workbook = XLSX.read(data, { type: 'binary' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet) as Record<string, unknown>[];
      
      // 解析資料：每列代表一筆明細，主表資料從第一列取得
      const grouped: Record<string, {header: Partial<BOMHeader>; items: Partial<BOMItem>[]}> = {};
      jsonData.forEach(row => {
        const bomId = String(row['BOM編號'] || row['bom_id'] || '');
        if (!bomId) return;
        if (!grouped[bomId]) {
          grouped[bomId] = {
            header: {
              bom_id: bomId,
              bom_date: String(row['分裝日期'] || row['bom_date'] || new Date().toISOString().split('T')[0]),
              finished_product_id: String(row['成品編號'] || row['finished_product_id'] || ''),
              finished_product_name: String(row['成品名稱'] || row['finished_product_name'] || ''),
              finished_batch_number: String(row['成品批號'] || row['finished_batch_number'] || ''),
              finished_qty: Number(row['成品數量'] || row['finished_qty'] || 0),
              finished_unit: String(row['成品單位'] || row['finished_unit'] || ''),
              expiry_date: String(row['效期'] || row['expiry_date'] || ''),
              notes: String(row['備註'] || row['notes'] || ''),
              status: '草稿'
            },
            items: []
          };
        }
        if (row['原料編號'] || row['material_product_id']) {
          grouped[bomId].items.push({
            material_product_id: String(row['原料編號'] || row['material_product_id'] || ''),
            material_product_name: String(row['原料品名'] || row['material_product_name'] || ''),
            material_batch_number: String(row['原料批號'] || row['material_batch_number'] || ''),
            material_unit: String(row['原料單位'] || row['material_unit'] || ''),
            usage_qty: Number(row['用量'] || row['usage_qty'] || 0),
            total_qty: Number(row['總用量'] || row['total_qty'] || 0),
            notes: String(row['明細備註'] || '')
          });
        }
      });
      setImportData(Object.values(grouped));
      setImportStep('preview');
    };
    reader.readAsBinaryString(file);
  };

  const executeImport = async () => {
    setImporting(true);
    try {
      let cnt = 0;
      for (const bom of importData) {
        const { data } = await supabase.from('bom_headers').insert(bom.header).select().single();
        if (data?.id && bom.items.length > 0) {
          await supabase.from('bom_items').insert(bom.items.map(it => ({ ...it, bom_header_id: data.id })));
        }
        cnt++;
      }
      alert(`成功匯入 ${cnt} 筆 BOM 分裝表`);
      resetImport();
      load();
    } catch (err) {
      alert('匯入失敗: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally { setImporting(false); }
  };

  const resetImport = () => {
    setShowImport(false);
    setImportStep('upload');
    setImportData([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // 反向追溯：查詢原料批號用於哪些成品
  const handleReverseTrace = async () => {
    if (!reverseSearch.trim()) { alert('請輸入原料批號'); return; }
    const { data: itemsData } = await supabase.from('bom_items').select('*').ilike('material_batch_number', `%${reverseSearch}%`);
    if (!itemsData || itemsData.length === 0) {
      alert('查無相關紀錄');
      return;
    }
    const headerIds = [...new Set(itemsData.map(it => it.bom_header_id))];
    const { data: headersData } = await supabase.from('bom_headers').select('*').in('id', headerIds);
    const results = itemsData.map(item => ({
      header: headersData?.find(h => h.id === item.bom_header_id) as BOMHeader,
      item: item as BOMItem
    })).filter(r => r.header);
    setReverseTraceData({ batch: reverseSearch, boms: results });
    setShowReverseTrace(true);
  };

  const filtered = list.filter(b => 
    (b.bom_id || '').includes(search) || 
    (b.finished_product_name || '').includes(search) ||
    (b.finished_batch_number || '').includes(search)
  );

  const thBg = 'bg-indigo-600 text-white';
  const thStyle = 'px-3 py-2 text-left text-sm';

  // 批號追溯對話框
  if (showTrace && traceData) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">批號追溯</h2>
            <button onClick={() => { setShowTrace(false); setTraceData(null); }} className="text-gray-500 hover:text-gray-700">✕</button>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-indigo-50 rounded-lg">
            <div><span className="font-medium">成品：</span>{traceData.header.finished_product_name}</div>
            <div><span className="font-medium">成品批號：</span>{traceData.header.finished_batch_number}</div>
            <div><span className="font-medium">數量：</span>{traceData.header.finished_qty} {traceData.header.finished_unit}</div>
            <div><span className="font-medium">效期：</span>{traceData.header.expiry_date}</div>
          </div>
          <h3 className="font-bold mb-3">原料批號追溯</h3>
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-3 py-2 text-left">原料編號</th>
                <th className="px-3 py-2 text-left">原料品名</th>
                <th className="px-3 py-2 text-left">原料批號</th>
                <th className="px-3 py-2 text-right">用量</th>
                <th className="px-3 py-2 text-right">總用量</th>
              </tr>
            </thead>
            <tbody>
              {traceData.items.map((it, i) => (
                <tr key={i} className="border-t">
                  <td className="px-3 py-2">{it.material_product_id}</td>
                  <td className="px-3 py-2">{it.material_product_name}</td>
                  <td className="px-3 py-2 font-medium text-indigo-600">{it.material_batch_number || '-'}</td>
                  <td className="px-3 py-2 text-right">{it.usage_qty} {it.material_unit}</td>
                  <td className="px-3 py-2 text-right">{it.total_qty} {it.material_unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-6 text-right">
            <button onClick={() => { setShowTrace(false); setTraceData(null); }} className="px-6 py-2 bg-gray-200 rounded hover:bg-gray-300">關閉</button>
          </div>
        </div>
      </div>
    );
  }

  // 反向追溯對話框
  if (showReverseTrace && reverseTraceData) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">反向追溯：原料批號 → 成品</h2>
            <button onClick={() => { setShowReverseTrace(false); setReverseTraceData(null); }} className="text-gray-500 hover:text-gray-700">✕</button>
          </div>
          <div className="mb-4 p-3 bg-amber-50 rounded-lg">
            <span className="font-medium">查詢原料批號：</span>
            <span className="text-amber-700 font-bold">{reverseTraceData.batch}</span>
            <span className="ml-4 text-gray-600">共找到 {reverseTraceData.boms.length} 筆使用紀錄</span>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-3 py-2 text-left">BOM編號</th>
                <th className="px-3 py-2 text-left">成品</th>
                <th className="px-3 py-2 text-left">成品批號</th>
                <th className="px-3 py-2 text-left">分裝日期</th>
                <th className="px-3 py-2 text-right">使用量</th>
                <th className="px-3 py-2 text-left">狀態</th>
              </tr>
            </thead>
            <tbody>
              {reverseTraceData.boms.map((r, i) => (
                <tr key={i} className="border-t hover:bg-gray-50">
                  <td className="px-3 py-2 font-medium">{r.header.bom_id}</td>
                  <td className="px-3 py-2">{r.header.finished_product_name}</td>
                  <td className="px-3 py-2 text-indigo-600">{r.header.finished_batch_number}</td>
                  <td className="px-3 py-2">{r.header.bom_date}</td>
                  <td className="px-3 py-2 text-right">{r.item.total_qty} {r.item.material_unit}</td>
                  <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${r.header.status === '已完成' ? 'bg-green-100 text-green-800' : 'bg-gray-100'}`}>{r.header.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-6 text-right">
            <button onClick={() => { setShowReverseTrace(false); setReverseTraceData(null); }} className="px-6 py-2 bg-gray-200 rounded hover:bg-gray-300">關閉</button>
          </div>
        </div>
      </div>
    );
  }

  // Excel 匯入對話框
  if (showImport) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">從 Excel 匯入 BOM 分裝表</h2>
            <button onClick={resetImport} className="text-gray-500 hover:text-gray-700">✕</button>
          </div>
          
          {importStep === 'upload' && (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
              <input ref={fileInputRef} type="file" accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" />
              <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="text-gray-600 mb-2">選擇 Excel 檔案 (.xlsx, .xls)</p>
              <p className="text-sm text-gray-500 mb-4">欄位：BOM編號、分裝日期、成品編號、成品名稱、成品批號、成品數量、成品單位、效期、原料編號、原料品名、原料批號、原料單位、用量、總用量</p>
              <button onClick={() => fileInputRef.current?.click()} className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700">選擇檔案</button>
            </div>
          )}

          {importStep === 'preview' && (
            <div>
              <p className="text-gray-600 mb-4">預覽資料：共 {importData.length} 筆 BOM 分裝表待匯入</p>
              <div className="max-h-96 overflow-y-auto mb-6">
                {importData.slice(0, 5).map((bom, i) => (
                  <div key={i} className="border rounded p-3 mb-2 bg-gray-50">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">{bom.header.bom_id}</span>
                      <span className="text-sm text-gray-500">{bom.header.bom_date}</span>
                    </div>
                    <div className="text-sm">成品：{bom.header.finished_product_name} | 批號：{bom.header.finished_batch_number} | 數量：{bom.header.finished_qty}</div>
                    <div className="text-sm text-gray-500 mt-1">原料明細：{bom.items.length} 項</div>
                  </div>
                ))}
                {importData.length > 5 && <div className="text-center text-gray-500">... 還有 {importData.length - 5} 筆</div>}
              </div>
              <div className="flex justify-between">
                <button onClick={resetImport} className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
                <button onClick={executeImport} disabled={importing} className="px-6 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50">
                  {importing ? '匯入中...' : `確認匯入 ${importData.length} 筆`}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (showForm) {
    return (
      <div className="p-6">
        <div className="max-w-5xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-6">{editing ? '編輯BOM分裝表' : '新增BOM分裝表'}</h2>
          
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-1">BOM編號</label>
              <input type="text" value={form.bom_id} readOnly placeholder="自動產生" className="w-full border rounded px-3 py-2 bg-gray-100" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">分裝日期</label>
              <input type="date" value={form.bom_date} onChange={e => setForm({...form, bom_date: e.target.value})} className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">倉庫</label>
              <WarehouseSelect value={form.warehouse_id} onChange={v => setForm({...form, warehouse_id: v})} className="w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">經辦人員</label>
              <StaffSelect value={form.employee_id} onChange={v => setForm({...form, employee_id: v})} className="w-full" />
            </div>
          </div>

          <div className="p-4 bg-indigo-50 rounded-lg mb-6">
            <h3 className="font-bold mb-3">成品資訊</h3>
            <div className="grid grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">成品</label>
                <ProductSelect value={form.finished_product_id} onChange={v => setForm({...form, finished_product_id: v})} onSelect={selectFinishedProduct} className="w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">成品名稱</label>
                <input type="text" value={form.finished_product_name} readOnly className="w-full border rounded px-3 py-2 bg-gray-100" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">成品批號</label>
                <input type="text" value={form.finished_batch_number} onChange={e => setForm({...form, finished_batch_number: e.target.value})} className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">成品數量</label>
                <input type="number" value={form.finished_qty} onChange={e => setForm({...form, finished_qty: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">效期</label>
                <input type="date" value={form.expiry_date} onChange={e => setForm({...form, expiry_date: e.target.value})} className="w-full border rounded px-3 py-2" />
              </div>
            </div>
          </div>

          <div className="mb-6">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold">原料明細</h3>
              <button onClick={addItem} className="bg-indigo-600 text-white px-4 py-1 rounded text-sm hover:bg-indigo-700">+ 新增原料</button>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-2 py-2 text-left">原料</th>
                  <th className="px-2 py-2 text-left">品名</th>
                  <th className="px-2 py-2 text-left">批號</th>
                  <th className="px-2 py-2 text-left">單位</th>
                  <th className="px-2 py-2 text-right">用量/單位</th>
                  <th className="px-2 py-2 text-right">總用量</th>
                  <th className="px-2 py-2 text-left">備註</th>
                  <th className="px-2 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, i) => (
                  <tr key={i} className="border-t">
                    <td className="p-1"><ProductSelect value={it.material_product_id} onChange={v => updateItem(i, 'material_product_id', v)} onSelect={p => selectMaterial(i, p)} className="w-28" /></td>
                    <td className="p-1"><input type="text" value={it.material_product_name} readOnly className="w-full border rounded px-2 py-1 bg-gray-100" /></td>
                    <td className="p-1"><input type="text" value={it.material_batch_number} onChange={e => updateItem(i, 'material_batch_number', e.target.value)} className="w-24 border rounded px-2 py-1" /></td>
                    <td className="p-1"><input type="text" value={it.material_unit} readOnly className="w-16 border rounded px-2 py-1 bg-gray-100" /></td>
                    <td className="p-1"><input type="number" value={it.usage_qty} onChange={e => updateItem(i, 'usage_qty', parseFloat(e.target.value) || 0)} className="w-20 border rounded px-2 py-1 text-right" /></td>
                    <td className="p-1"><input type="number" value={it.total_qty} readOnly className="w-20 border rounded px-2 py-1 text-right bg-gray-100" /></td>
                    <td className="p-1"><input type="text" value={it.notes} onChange={e => updateItem(i, 'notes', e.target.value)} className="w-full border rounded px-2 py-1" /></td>
                    <td className="p-1"><button onClick={() => removeItem(i)} className="text-red-600 hover:text-red-800">✕</button></td>
                  </tr>
                ))}
                {items.length === 0 && <tr><td colSpan={8} className="px-4 py-6 text-center text-gray-500">尚無原料明細</td></tr>}
              </tbody>
            </table>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium mb-1">備註</label>
            <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} />
          </div>

          <div className="flex justify-between pt-4 border-t">
            <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="border rounded px-3 py-2">
              <option value="草稿">草稿</option>
              <option value="已確認">已確認</option>
              <option value="已完成">已完成</option>
            </select>
            <div className="flex gap-4">
              <button onClick={() => { setShowForm(false); setForm(emptyBOM); setItems([]); setEditing(null); }} className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
              <button onClick={handleSubmit} disabled={loading || !form.finished_product_id} className="px-6 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50">
                {loading ? '儲存中...' : '儲存'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">BOM分裝表</h1>
        <div className="flex gap-3">
          <button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">從Excel匯入</button>
          <button onClick={() => { setForm(emptyBOM); setItems([]); setEditing(null); setShowForm(true); }} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">+ 新增BOM</button>
        </div>
      </div>

      <div className="flex gap-4 mb-4 flex-wrap">
        <input type="text" placeholder="搜尋BOM編號/成品/批號..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded-lg px-4 py-2">
          <option value="all">全部狀態</option>
          <option value="草稿">草稿</option>
          <option value="已確認">已確認</option>
          <option value="已完成">已完成</option>
        </select>
        <div className="flex gap-2 ml-auto">
          <input type="text" placeholder="輸入原料批號..." value={reverseSearch} onChange={e => setReverseSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-48" />
          <button onClick={handleReverseTrace} className="bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700">反向追溯</button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr>
          <th className={thStyle}>BOM編號</th>
          <th className={thStyle}>分裝日期</th>
          <th className={thStyle}>成品</th>
          <th className={thStyle}>成品批號</th>
          <th className={thStyle}>數量</th>
          <th className={thStyle}>效期</th>
          <th className={thStyle}>狀態</th>
          <th className={`${thStyle} text-center`}>操作</th>
        </tr></thead><tbody>
          {filtered.slice(0, 100).map(bom => (
            <tr key={bom.id} className="border-t hover:bg-gray-50">
              <td className="px-3 py-2 font-medium">{bom.bom_id}</td>
              <td className="px-3 py-2">{bom.bom_date}</td>
              <td className="px-3 py-2">{bom.finished_product_name}</td>
              <td className="px-3 py-2">{bom.finished_batch_number}</td>
              <td className="px-3 py-2 text-right">{bom.finished_qty} {bom.finished_unit}</td>
              <td className="px-3 py-2">{bom.expiry_date}</td>
              <td className="px-3 py-2">
                <span className={`px-2 py-1 rounded text-xs ${bom.status === '已完成' ? 'bg-green-100 text-green-800' : bom.status === '已確認' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100'}`}>{bom.status}</span>
              </td>
              <td className="px-3 py-2 text-center space-x-2">
                <button onClick={() => handleEdit(bom)} className="text-blue-600 hover:underline">編輯</button>
                <button onClick={() => handleTrace(bom)} className="text-indigo-600 hover:underline">追溯</button>
                <button onClick={() => generateLabels(bom)} className="text-green-600 hover:underline">產標籤</button>
                <button onClick={() => handleDelete(bom.id!)} className="text-red-600 hover:underline">刪除</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚無BOM分裝資料</td></tr>}
        </tbody></table>
      </div>
    </div>
  );
}

// 標籤管理頁面
export function LabelsPage() {
  const [list, setList] = useState<ProductLabel[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showPreview, setShowPreview] = useState(false);
  const [previewLabel, setPreviewLabel] = useState<ProductLabel | null>(null);

  useEffect(() => { load(); }, [statusFilter]);

  const load = async () => {
    let q = supabase.from('product_labels').select('*').order('created_at', { ascending: false });
    if (statusFilter !== 'all') q = q.eq('status', statusFilter);
    const { data } = await q;
    setList(data || []);
  };

  const markPrinted = async (label: ProductLabel) => {
    await supabase.from('product_labels').update({ status: '已列印', print_date: new Date().toISOString().split('T')[0] }).eq('id', label.id);
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此標籤嗎？')) return;
    await supabase.from('product_labels').delete().eq('id', id);
    load();
  };

  const openPreview = (label: ProductLabel) => {
    setPreviewLabel(label);
    setShowPreview(true);
  };

  const filtered = list.filter(l => 
    (l.label_id || '').includes(search) || 
    (l.batch_number || '').includes(search) ||
    (l.bom_id || '').includes(search)
  );

  const thBg = 'bg-purple-600 text-white';
  const thStyle = 'px-3 py-2 text-left text-sm';

  // 標籤預覽
  if (showPreview && previewLabel) {
    const content = previewLabel.label_content as Record<string, unknown>;
    return (
      <div className="p-6">
        <div className="max-w-md mx-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">標籤預覽</h2>
            <button onClick={() => { setShowPreview(false); setPreviewLabel(null); }} className="text-gray-500 hover:text-gray-700">✕</button>
          </div>
          
          <div className="border-2 border-dashed border-gray-400 p-6 bg-white rounded-lg">
            <div className="text-center mb-4">
              <div className="text-xl font-bold">{String(content?.product_name || '')}</div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-gray-500">批號：</span>{previewLabel.batch_number}</div>
              <div><span className="text-gray-500">效期：</span>{previewLabel.expiry_date}</div>
              <div><span className="text-gray-500">數量：</span>{String(content?.qty || '')} {String(content?.unit || '')}</div>
              <div><span className="text-gray-500">列印：</span>{previewLabel.print_date || '未列印'}</div>
            </div>
            <div className="mt-4 pt-4 border-t text-center text-xs text-gray-500">
              標籤ID: {previewLabel.label_id}
            </div>
          </div>

          <div className="flex gap-4 mt-6 justify-center">
            <button onClick={() => { setShowPreview(false); setPreviewLabel(null); }} className="px-6 py-2 border rounded hover:bg-gray-100">關閉</button>
            {previewLabel.status === '待列印' && (
              <button onClick={() => { markPrinted(previewLabel); setShowPreview(false); setPreviewLabel(null); }} className="px-6 py-2 bg-purple-600 text-white rounded hover:bg-purple-700">標記為已列印</button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">標籤管理</h1>
      </div>

      <div className="flex gap-4 mb-4">
        <input type="text" placeholder="搜尋標籤ID/批號/BOM編號..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded-lg px-4 py-2">
          <option value="all">全部狀態</option>
          <option value="待列印">待列印</option>
          <option value="已列印">已列印</option>
        </select>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr>
          <th className={thStyle}>標籤ID</th>
          <th className={thStyle}>BOM編號</th>
          <th className={thStyle}>批號</th>
          <th className={thStyle}>效期</th>
          <th className={thStyle}>數量</th>
          <th className={thStyle}>列印日期</th>
          <th className={thStyle}>狀態</th>
          <th className={`${thStyle} text-center`}>操作</th>
        </tr></thead><tbody>
          {filtered.slice(0, 100).map(label => (
            <tr key={label.id} className="border-t hover:bg-gray-50">
              <td className="px-3 py-2 font-medium">{label.label_id}</td>
              <td className="px-3 py-2">{label.bom_id}</td>
              <td className="px-3 py-2">{label.batch_number}</td>
              <td className="px-3 py-2">{label.expiry_date}</td>
              <td className="px-3 py-2 text-right">{label.qty}</td>
              <td className="px-3 py-2">{label.print_date || '-'}</td>
              <td className="px-3 py-2">
                <span className={`px-2 py-1 rounded text-xs ${label.status === '已列印' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{label.status}</span>
              </td>
              <td className="px-3 py-2 text-center space-x-2">
                <button onClick={() => openPreview(label)} className="text-purple-600 hover:underline">預覽</button>
                {label.status === '待列印' && <button onClick={() => markPrinted(label)} className="text-green-600 hover:underline">已列印</button>}
                <button onClick={() => handleDelete(label.id!)} className="text-red-600 hover:underline">刪除</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚無標籤資料</td></tr>}
        </tbody></table>
      </div>
    </div>
  );
}


// Label Imports Page
export function LabelImportsPage() {
  const [list, setList] = useState<LabelImport[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<LabelImport | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [previewLabel, setPreviewLabel] = useState<LabelImport | null>(null);
  const emptyForm: LabelImport = { import_id: '', import_date: new Date().toISOString().split('T')[0], product_id: '', product_name: '', batch_number: '', expiry_date: '', certification_type: '', certification_number: '', tax_rate: 0, origin: '', spec: '', net_weight: '', qr_code_data: {}, qr_code_image: '', label_template: '標準', print_qty: 1, notes: '', status: '待列印' };
  const [form, setForm] = useState<LabelImport>(emptyForm);
  const [products, setProducts] = useState<Product[]>([]);

  const CERT_TYPES = ['有機', '友善耕作', '產銷履歷', 'CAS', '其他'];
  const thBg = 'bg-emerald-600 text-white';
  const thStyle = 'px-3 py-2 text-left text-sm font-medium';

  useEffect(() => { loadData(); loadProducts(); }, []);

  const loadData = async () => {
    const { data } = await supabase.from('label_imports').select('*').order('created_at', { ascending: false });
    if (data) setList(data as LabelImport[]);
  };

  const loadProducts = async () => {
    const { data } = await supabase.from('products').select('*');
    if (data) setProducts(data as Product[]);
  };

  const generateImportId = () => {
    const now = new Date();
    return `LI${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
  };

  const generateQRCode = (data: LabelImport) => {
    const qrData = {
      product: data.product_name,
      batch: data.batch_number,
      expiry: data.expiry_date,
      cert: data.certification_type,
      certNo: data.certification_number,
      origin: data.origin
    };
    return JSON.stringify(qrData);
  };

  const handleSave = async () => {
    const saveData = { ...form };
    if (!saveData.import_id) saveData.import_id = generateImportId();
    saveData.qr_code_data = JSON.parse(generateQRCode(saveData)) as Record<string, unknown>;
    
    if (editing?.id) {
      await supabase.from('label_imports').update(saveData).eq('id', editing.id);
    } else {
      await supabase.from('label_imports').insert([saveData]);
    }
    setShowForm(false);
    setEditing(null);
    setForm(emptyForm);
    loadData();
  };

  const handleEdit = (item: LabelImport) => {
    setEditing(item);
    setForm(item);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定刪除此標籤資料？')) return;
    await supabase.from('label_imports').delete().eq('id', id);
    loadData();
  };

  const markPrinted = async (item: LabelImport) => {
    await supabase.from('label_imports').update({ status: '已列印' }).eq('id', item.id);
    loadData();
  };

  const selectProduct = (p: Product | null) => {
    if (p) {
      setForm({ ...form, product_id: p.id || '', product_name: p.name, spec: p.spec || '', origin: p.origin || '' });
    }
  };

  // Excel Import
  const handleExcelImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const data = await file.arrayBuffer();
    const wb = XLSX.read(data);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws) as Record<string, unknown>[];
    
    const imports: Partial<LabelImport>[] = rows.map(row => ({
      import_id: generateImportId() + Math.random().toString(36).substr(2, 4),
      import_date: new Date().toISOString().split('T')[0],
      product_name: String(row['產品名稱'] || row['product_name'] || ''),
      batch_number: String(row['批號'] || row['batch_number'] || ''),
      expiry_date: String(row['效期'] || row['expiry_date'] || ''),
      certification_type: String(row['認證類型'] || row['certification_type'] || ''),
      certification_number: String(row['認證編號'] || row['certification_number'] || ''),
      tax_rate: Number(row['稅率'] || row['tax_rate'] || 0),
      origin: String(row['產地'] || row['origin'] || ''),
      spec: String(row['規格'] || row['spec'] || ''),
      net_weight: String(row['淨重'] || row['net_weight'] || ''),
      print_qty: Number(row['列印數量'] || row['print_qty'] || 1),
      notes: String(row['備註'] || row['notes'] || ''),
      status: '待列印'
    }));

    for (const imp of imports) {
      imp.qr_code_data = { product: imp.product_name, batch: imp.batch_number, expiry: imp.expiry_date, cert: imp.certification_type };
      await supabase.from('label_imports').insert([imp]);
    }
    loadData();
    alert(`成功匯入 ${imports.length} 筆標籤資料`);
    e.target.value = '';
  };

  const printLabel = (item: LabelImport) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(JSON.stringify(item.qr_code_data))}`;
    printWindow.document.write(`
      <html><head><title>標籤列印</title><style>
        body { font-family: sans-serif; padding: 20px; }
        .label { border: 2px solid #333; padding: 15px; width: 300px; }
        .title { font-size: 18px; font-weight: bold; margin-bottom: 10px; }
        .row { margin: 5px 0; font-size: 14px; }
        .qr { text-align: center; margin-top: 10px; }
      </style></head><body>
        <div class="label">
          <div class="title">${item.product_name}</div>
          <div class="row">規格：${item.spec || '-'} / 淨重：${item.net_weight || '-'}</div>
          <div class="row">產地：${item.origin || '-'}</div>
          <div class="row">認證：${item.certification_type} ${item.certification_number ? '(' + item.certification_number + ')' : ''}</div>
          <div class="row">批號：${item.batch_number}</div>
          <div class="row">效期：${item.expiry_date}</div>
          <div class="qr"><img src="${qrUrl}" /></div>
        </div>
        <script>setTimeout(() => { window.print(); }, 500);</script>
      </body></html>
    `);
  };

  const filtered = list.filter(item => {
    const matchSearch = !search || item.import_id.includes(search) || item.product_name.includes(search) || item.batch_number.includes(search);
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">標籤匯入</h1>
        <div className="flex gap-2">
          <label className="bg-blue-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-700">
            Excel 匯入
            <input type="file" accept=".xlsx,.xls" onChange={handleExcelImport} className="hidden" />
          </label>
          <button onClick={() => { setForm(emptyForm); setEditing(null); setShowForm(true); }} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">+ 新增標籤</button>
        </div>
      </div>

      <div className="flex gap-4 mb-4">
        <input type="text" placeholder="搜尋標籤ID/產品/批號..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded-lg px-4 py-2">
          <option value="all">全部狀態</option>
          <option value="待列印">待列印</option>
          <option value="已列印">已列印</option>
        </select>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr>
          <th className={thStyle}>匯入ID</th>
          <th className={thStyle}>產品名稱</th>
          <th className={thStyle}>批號</th>
          <th className={thStyle}>效期</th>
          <th className={thStyle}>認證</th>
          <th className={thStyle}>數量</th>
          <th className={thStyle}>狀態</th>
          <th className={`${thStyle} text-center`}>操作</th>
        </tr></thead><tbody>
          {filtered.slice(0, 100).map(item => (
            <tr key={item.id} className="border-t hover:bg-gray-50">
              <td className="px-3 py-2 font-medium">{item.import_id}</td>
              <td className="px-3 py-2">{item.product_name}</td>
              <td className="px-3 py-2">{item.batch_number}</td>
              <td className="px-3 py-2">{item.expiry_date}</td>
              <td className="px-3 py-2">{item.certification_type}</td>
              <td className="px-3 py-2 text-right">{item.print_qty}</td>
              <td className="px-3 py-2">
                <span className={`px-2 py-1 rounded text-xs ${item.status === '已列印' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{item.status}</span>
              </td>
              <td className="px-3 py-2 text-center space-x-2">
                <button onClick={() => setPreviewLabel(item)} className="text-purple-600 hover:underline">預覽</button>
                <button onClick={() => printLabel(item)} className="text-blue-600 hover:underline">列印</button>
                <button onClick={() => handleEdit(item)} className="text-emerald-600 hover:underline">編輯</button>
                {item.status === '待列印' && <button onClick={() => markPrinted(item)} className="text-green-600 hover:underline">已列印</button>}
                <button onClick={() => handleDelete(item.id!)} className="text-red-600 hover:underline">刪除</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚無標籤資料</td></tr>}
        </tbody></table>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">{editing ? '編輯標籤' : '新增標籤'}</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">匯入日期</label>
                  <input type="date" value={form.import_date} onChange={e => setForm({ ...form, import_date: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">產品</label>
                  <ProductSelect value={form.product_id} onChange={id => setForm({...form, product_id: id})} onSelect={selectProduct} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">批號</label>
                  <input type="text" value={form.batch_number} onChange={e => setForm({ ...form, batch_number: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">效期</label>
                  <input type="date" value={form.expiry_date} onChange={e => setForm({ ...form, expiry_date: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">認證類型</label>
                  <select value={form.certification_type} onChange={e => setForm({ ...form, certification_type: e.target.value })} className="w-full border rounded-lg px-3 py-2">
                    <option value="">請選擇</option>
                    {CERT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">認證編號</label>
                  <input type="text" value={form.certification_number} onChange={e => setForm({ ...form, certification_number: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">稅率 (%)</label>
                  <input type="number" value={form.tax_rate} onChange={e => setForm({ ...form, tax_rate: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">產地</label>
                  <input type="text" value={form.origin} onChange={e => setForm({ ...form, origin: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">規格</label>
                  <input type="text" value={form.spec} onChange={e => setForm({ ...form, spec: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">淨重</label>
                  <input type="text" value={form.net_weight} onChange={e => setForm({ ...form, net_weight: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">列印數量</label>
                  <input type="number" value={form.print_qty} onChange={e => setForm({ ...form, print_qty: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">標籤樣式</label>
                  <select value={form.label_template} onChange={e => setForm({ ...form, label_template: e.target.value })} className="w-full border rounded-lg px-3 py-2">
                    <option value="標準">標準</option>
                    <option value="簡易">簡易</option>
                    <option value="完整">完整</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">備註</label>
                  <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="w-full border rounded-lg px-3 py-2" rows={2} />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button onClick={() => { setShowForm(false); setEditing(null); }} className="px-4 py-2 border rounded-lg">取消</button>
                <button onClick={handleSave} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">儲存</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewLabel && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h2 className="text-xl font-bold mb-4">標籤預覽</h2>
            <div className="border-2 border-gray-800 p-4 rounded">
              <div className="text-lg font-bold mb-2">{previewLabel.product_name}</div>
              <div className="text-sm mb-1">規格：{previewLabel.spec || '-'} / 淨重：{previewLabel.net_weight || '-'}</div>
              <div className="text-sm mb-1">產地：{previewLabel.origin || '-'}</div>
              <div className="text-sm mb-1">認證：{previewLabel.certification_type} {previewLabel.certification_number ? `(${previewLabel.certification_number})` : ''}</div>
              <div className="text-sm mb-1">批號：{previewLabel.batch_number}</div>
              <div className="text-sm mb-2">效期：{previewLabel.expiry_date}</div>
              <div className="flex justify-center">
                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(JSON.stringify(previewLabel.qr_code_data))}`} alt="QR Code" />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setPreviewLabel(null)} className="px-4 py-2 border rounded-lg">關閉</button>
              <button onClick={() => { printLabel(previewLabel); setPreviewLabel(null); }} className="px-4 py-2 bg-blue-600 text-white rounded-lg">列印</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


// Packaging Records Page (分裝紀錄表)
export function PackagingRecordsPage() {
  const [list, setList] = useState<PackagingRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PackagingRecord | null>(null);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [staff, setStaff] = useState<StaffMember[]>([]);

  const emptyForm: PackagingRecord = {
    record_id: '', record_date: new Date().toISOString().split('T')[0], purchase_batch: '', product_id: '', product_name: '', producer: '',
    material_weight: 0, waste_weight: 0, completed_packs: 0, completed_kg: 0, balance_kg: 0,
    bag_number: '', bag_received: 0, bag_used: 0, bag_waste: 0, labels_used: 0,
    disposal_method: '無', disposal_note: '', inspector: '', registrar: '', warehouse_id: '', notes: ''
  };
  const [form, setForm] = useState<PackagingRecord>(emptyForm);

  const DISPOSAL_METHODS = ['無', '再入庫', '其他'];
  const thBg = 'bg-emerald-600 text-white';
  const thStyle = 'px-3 py-2 text-left text-sm font-medium';

  useEffect(() => { loadData(); loadStaff(); }, []);

  const loadData = async () => {
    const { data } = await supabase.from('packaging_records').select('*').order('created_at', { ascending: false });
    if (data) setList(data as PackagingRecord[]);
  };

  const loadStaff = async () => {
    const { data } = await supabase.from('staff').select('*').eq('status', '在職');
    if (data) setStaff(data as StaffMember[]);
  };

  const generateRecordId = () => {
    const now = new Date();
    return `PR${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
  };

  const calcBalance = (f: PackagingRecord) => {
    // 結餘 = 原料總量 - 已分裝量
    return Number((f.material_weight - f.completed_kg).toFixed(2));
  };

  const calcBagWaste = (f: PackagingRecord) => {
    return f.bag_received - f.bag_used;
  };

  const updateForm = (updates: Partial<PackagingRecord>) => {
    const newForm = { ...form, ...updates };
    newForm.balance_kg = calcBalance(newForm);
    newForm.bag_waste = calcBagWaste(newForm);
    setForm(newForm);
  };

  const handleSave = async () => {
    try {
      const saveData: Record<string, unknown> = { ...form };
      if (!saveData.record_id || saveData.record_id === '') saveData.record_id = generateRecordId();
      saveData.balance_kg = calcBalance(form);
      saveData.bag_waste = calcBagWaste(form);
      // 清理空的 uuid 字段
      if (!saveData.product_id || saveData.product_id === '') delete saveData.product_id;
      if (!saveData.warehouse_id || saveData.warehouse_id === '') delete saveData.warehouse_id;
      delete saveData.id; // 删除前端的 id 字段，让数据库自动生成
      // 確保必填欄位
      if (!saveData.record_date) saveData.record_date = new Date().toISOString().split('T')[0];

      console.log('Saving packaging record:', saveData);

      if (editing?.id) {
        const { error } = await supabase.from('packaging_records').update(saveData).eq('id', editing.id);
        if (error) { console.error('Update error:', error); alert('更新失敗: ' + error.message); return; }
      } else {
        const { data, error } = await supabase.from('packaging_records').insert([saveData]).select();
        console.log('Insert result:', { data, error });
        if (error) { console.error('Insert error:', error); alert('新增失敗: ' + error.message); return; }
      }
      setShowForm(false);
      setEditing(null);
      setForm(emptyForm);
      await loadData(); // 確保在成功後刷新列表
      alert('儲存成功！');
    } catch (err) {
      console.error('Save error:', err);
      alert('儲存失敗: ' + (err instanceof Error ? err.message : '未知錯誤'));
    }
  };

  const handleEdit = (item: PackagingRecord) => {
    setEditing(item);
    setForm(item);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定刪除此紀錄？')) return;
    await supabase.from('packaging_records').delete().eq('id', id);
    loadData();
  };

  const selectProduct = (p: Product | null) => {
    if (p) updateForm({ product_id: p.id || '', product_name: p.name });
  };

  // Excel Import
  const handleExcelImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const data = await file.arrayBuffer();
    const wb = XLSX.read(data);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws) as Record<string, unknown>[];

    const records: Partial<PackagingRecord>[] = rows.map(row => {
      const material = Number(row['取料(KG)'] || row['material_weight'] || 0);
      const waste = Number(row['廢葉(KG)'] || row['waste_weight'] || 0);
      const completedKg = Number(row['已完成(KG)'] || row['completed_kg'] || 0);
      const bagReceived = Number(row['包裝袋領用'] || row['bag_received'] || 0);
      const bagUsed = Number(row['包裝袋使用'] || row['bag_used'] || 0);
      return {
        record_id: generateRecordId() + Math.random().toString(36).substr(2, 4),
        record_date: String(row['分裝日期'] || row['record_date'] || new Date().toISOString().split('T')[0]),
        purchase_batch: String(row['進貨批號'] || row['purchase_batch'] || ''),
        product_name: String(row['品名'] || row['product_name'] || ''),
        producer: String(row['生產者'] || row['producer'] || ''),
        material_weight: material,
        waste_weight: waste,
        completed_packs: Number(row['已完成(包)'] || row['completed_packs'] || 0),
        completed_kg: completedKg,
        balance_kg: material - completedKg,
        bag_number: String(row['包裝袋號碼'] || row['bag_number'] || ''),
        bag_received: bagReceived,
        bag_used: bagUsed,
        bag_waste: bagReceived - bagUsed,
        labels_used: Number(row['使用標籤(張)'] || row['labels_used'] || 0),
        disposal_method: String(row['處理方式'] || row['disposal_method'] || '無'),
        disposal_note: String(row['處理方式說明'] || row['disposal_note'] || ''),
        notes: String(row['備註'] || row['notes'] || '')
      };
    });

    for (const rec of records) {
      await supabase.from('packaging_records').insert([rec]);
    }
    loadData();
    alert(`成功匯入 ${records.length} 筆分裝紀錄`);
    e.target.value = '';
  };

  const filtered = list.filter(item => {
    const matchSearch = !search || item.record_id.includes(search) || item.product_name.includes(search) || item.purchase_batch.includes(search) || item.producer.includes(search);
    const matchDateFrom = !dateFrom || item.record_date >= dateFrom;
    const matchDateTo = !dateTo || item.record_date <= dateTo;
    return matchSearch && matchDateFrom && matchDateTo;
  });

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">分裝紀錄表</h1>
        <div className="flex gap-2">
          <label className="bg-blue-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-700">
            Excel 匯入
            <input type="file" accept=".xlsx,.xls" onChange={handleExcelImport} className="hidden" />
          </label>
          <button onClick={() => { setForm(emptyForm); setEditing(null); setShowForm(true); }} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">+ 新增紀錄</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mb-4">
        <input type="text" placeholder="搜尋項次/品名/批號/生產者..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <div className="flex items-center gap-2">
          <span className="text-sm">日期範圍:</span>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border rounded-lg px-3 py-2" />
          <span>~</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border rounded-lg px-3 py-2" />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full text-sm"><thead className={thBg}><tr>
          <th className={thStyle}>項次</th>
          <th className={thStyle}>分裝日期</th>
          <th className={thStyle}>進貨批號</th>
          <th className={thStyle}>品名</th>
          <th className={thStyle}>生產者</th>
          <th className={thStyle}>取料(KG)</th>
          <th className={thStyle}>廢葉(KG)</th>
          <th className={thStyle}>已完成(包)</th>
          <th className={thStyle}>已完成(KG)</th>
          <th className={thStyle}>結餘(KG)</th>
          <th className={`${thStyle} text-center`}>操作</th>
        </tr></thead><tbody>
          {filtered.slice(0, 100).map(item => (
            <tr key={item.id} className="border-t hover:bg-gray-50">
              <td className="px-3 py-2 font-medium">{item.record_id}</td>
              <td className="px-3 py-2">{item.record_date}</td>
              <td className="px-3 py-2">{item.purchase_batch}</td>
              <td className="px-3 py-2">{item.product_name}</td>
              <td className="px-3 py-2">{item.producer}</td>
              <td className="px-3 py-2 text-right">{item.material_weight}</td>
              <td className="px-3 py-2 text-right">{item.waste_weight}</td>
              <td className="px-3 py-2 text-right">{item.completed_packs}</td>
              <td className="px-3 py-2 text-right">{item.completed_kg}</td>
              <td className="px-3 py-2 text-right">{item.balance_kg}</td>
              <td className="px-3 py-2 text-center space-x-2">
                <button onClick={() => handleEdit(item)} className="text-emerald-600 hover:underline">編輯</button>
                <button onClick={() => handleDelete(item.id!)} className="text-red-600 hover:underline">刪除</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={11} className="px-4 py-8 text-center text-gray-500">尚無分裝紀錄</td></tr>}
        </tbody></table>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">{editing ? '編輯分裝紀錄' : '新增分裝紀錄'}</h2>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">分裝日期</label>
                  <input type="date" value={form.record_date} onChange={e => updateForm({ record_date: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">進貨批號</label>
                  <input type="text" value={form.purchase_batch} onChange={e => updateForm({ purchase_batch: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">品項</label>
                  <ProductSelect value={form.product_id} onChange={id => updateForm({ product_id: id })} onSelect={selectProduct} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">生產者</label>
                  <input type="text" value={form.producer} onChange={e => updateForm({ producer: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">取料(KG)</label>
                  <input type="number" step="0.01" value={form.material_weight} onChange={e => updateForm({ material_weight: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">廢葉(KG)</label>
                  <input type="number" step="0.01" value={form.waste_weight} onChange={e => updateForm({ waste_weight: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">已完成(包)</label>
                  <input type="number" value={form.completed_packs} onChange={e => updateForm({ completed_packs: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">已完成(KG)</label>
                  <input type="number" step="0.01" value={form.completed_kg} onChange={e => updateForm({ completed_kg: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">結餘(KG)</label>
                  <input type="number" step="0.01" value={form.balance_kg} readOnly className="w-full border rounded-lg px-3 py-2 bg-gray-100" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">包裝袋號碼</label>
                  <input type="text" value={form.bag_number} onChange={e => updateForm({ bag_number: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">包裝袋領用</label>
                  <input type="number" value={form.bag_received} onChange={e => updateForm({ bag_received: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">包裝袋使用</label>
                  <input type="number" value={form.bag_used} onChange={e => updateForm({ bag_used: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">包裝袋耗損</label>
                  <input type="number" value={form.bag_waste} readOnly className="w-full border rounded-lg px-3 py-2 bg-gray-100" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">使用標籤(張)</label>
                  <input type="number" value={form.labels_used} onChange={e => updateForm({ labels_used: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">處理方式</label>
                  <select value={form.disposal_method} onChange={e => updateForm({ disposal_method: e.target.value })} className="w-full border rounded-lg px-3 py-2">
                    {DISPOSAL_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                {form.disposal_method === '其他' && (
                  <div>
                    <label className="block text-sm font-medium mb-1">處理方式說明</label>
                    <input type="text" value={form.disposal_note} onChange={e => updateForm({ disposal_note: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium mb-1">驗收人</label>
                  <select value={form.inspector} onChange={e => updateForm({ inspector: e.target.value })} className="w-full border rounded-lg px-3 py-2">
                    <option value="">請選擇</option>
                    {staff.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">登記人</label>
                  <select value={form.registrar} onChange={e => updateForm({ registrar: e.target.value })} className="w-full border rounded-lg px-3 py-2">
                    <option value="">請選擇</option>
                    {staff.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">倉庫</label>
                  <WarehouseSelect value={form.warehouse_id} onChange={id => updateForm({ warehouse_id: id })} />
                </div>
                <div className="col-span-3">
                  <label className="block text-sm font-medium mb-1">備註</label>
                  <textarea value={form.notes} onChange={e => updateForm({ notes: e.target.value })} className="w-full border rounded-lg px-3 py-2" rows={2} />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button onClick={() => { setShowForm(false); setEditing(null); }} className="px-4 py-2 border rounded-lg">取消</button>
                <button onClick={handleSave} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">儲存</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


// Label Templates Page (標籤樣式表)
export function LabelTemplatesPage() {
  const [list, setList] = useState<LabelTemplate[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [editing, setEditing] = useState<LabelTemplate | null>(null);
  const [search, setSearch] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState<LabelTemplate | null>(null);

  const defaultFields: LabelField[] = [
    { id: 'product_name', name: '品名', value: '有機小松菜 250g', x: 10, y: 10, fontSize: 16, fontWeight: 'bold', visible: true },
    { id: 'product_code', name: '產品編號', value: '1004040', x: 10, y: 35, fontSize: 12, fontWeight: 'normal', visible: true },
    { id: 'batch_number', name: '出貨批號', value: 'N80322093003', x: 10, y: 52, fontSize: 12, fontWeight: 'normal', visible: true },
    { id: 'origin', name: '產地', value: '南投縣埔里鎮', x: 10, y: 69, fontSize: 12, fontWeight: 'normal', visible: true },
    { id: 'producer', name: '生產者+電話', value: '供應商名稱 0800-202928', x: 10, y: 86, fontSize: 11, fontWeight: 'normal', visible: true },
    { id: 'operator', name: '農產品經營者', value: '部落易購企業社', x: 10, y: 103, fontSize: 11, fontWeight: 'normal', visible: true },
    { id: 'address', name: '登記地址', value: '台北市...', x: 10, y: 120, fontSize: 10, fontWeight: 'normal', visible: true },
    { id: 'facility', name: '分裝場所', value: '台北市...', x: 10, y: 135, fontSize: 10, fontWeight: 'normal', visible: true },
  ];

  const defaultLayout: LabelLayoutConfig = {
    fields: defaultFields,
    logo_url: '/images/logo.png',
    qr_position: { x: 180, y: 100 },
    barcode_position: { x: 10, y: 150 }
  };

  const emptyForm: LabelTemplate = {
    template_id: '', template_name: '', template_type: '一般商品',
    label_width: 60, label_height: 40, layout_config: defaultLayout,
    preview_image: '', is_default: false, status: '啟用'
  };
  const [form, setForm] = useState<LabelTemplate>(emptyForm);
  const [layoutConfig, setLayoutConfig] = useState<LabelLayoutConfig>(defaultLayout);
  const [selectedField, setSelectedField] = useState<string | null>(null);

  const TEMPLATE_TYPES = ['一般商品', '有機商品', '友善耕作', '其他'];
  const thBg = 'bg-emerald-600 text-white';
  const thStyle = 'px-3 py-2 text-left text-sm font-medium';

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const { data } = await supabase.from('label_templates').select('*').order('created_at', { ascending: false });
    if (data) setList(data.map(d => ({ ...d, layout_config: d.layout_config as LabelLayoutConfig })) as LabelTemplate[]);
  };

  const generateTemplateId = () => {
    const now = new Date();
    return `LT${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
  };

  const handleSave = async () => {
    const saveData = { ...form, layout_config: layoutConfig };
    if (!saveData.template_id) saveData.template_id = generateTemplateId();

    if (saveData.is_default) {
      await supabase.from('label_templates').update({ is_default: false }).neq('id', editing?.id || '');
    }

    if (editing?.id) {
      await supabase.from('label_templates').update(saveData).eq('id', editing.id);
    } else {
      await supabase.from('label_templates').insert([saveData]);
    }
    setShowForm(false);
    setShowEditor(false);
    setEditing(null);
    setForm(emptyForm);
    setLayoutConfig(defaultLayout);
    loadData();
  };

  const handleEdit = (item: LabelTemplate) => {
    setEditing(item);
    setForm(item);
    setLayoutConfig(item.layout_config || defaultLayout);
    setShowForm(true);
  };

  const openEditor = (item: LabelTemplate) => {
    setEditing(item);
    setForm(item);
    setLayoutConfig(item.layout_config || defaultLayout);
    setShowEditor(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定刪除此樣式？')) return;
    await supabase.from('label_templates').delete().eq('id', id);
    loadData();
  };

  const setAsDefault = async (item: LabelTemplate) => {
    await supabase.from('label_templates').update({ is_default: false }).neq('id', item.id);
    await supabase.from('label_templates').update({ is_default: true }).eq('id', item.id);
    loadData();
  };

  const updateField = (fieldId: string, updates: Partial<LabelField>) => {
    setLayoutConfig(prev => ({
      ...prev,
      fields: prev.fields.map(f => f.id === fieldId ? { ...f, ...updates } : f)
    }));
  };

  const filtered = list.filter(item => {
    return !search || item.template_name.includes(search) || item.template_id.includes(search) || item.template_type.includes(search);
  });

  // Label Preview Component
  const LabelPreview = ({ template, scale = 1 }: { template: LabelTemplate; scale?: number }) => {
    const config = template.layout_config || defaultLayout;
    const w = template.label_width * 4 * scale;
    const h = template.label_height * 4 * scale;
    return (
      <div className="border-2 border-gray-800 bg-white relative overflow-hidden" style={{ width: w, height: h }}>
        {config.logo_url && <img src={config.logo_url} alt="Logo" className="absolute" style={{ top: 5, right: 5, width: 40 * scale, height: 40 * scale, objectFit: 'contain' }} />}
        {config.fields.filter(f => f.visible).map(field => (
          <div key={field.id} className="absolute whitespace-nowrap" style={{
            left: field.x * scale, top: field.y * scale, fontSize: field.fontSize * scale, fontWeight: field.fontWeight
          }}>{field.value}</div>
        ))}
        {config.qr_position && (
          <div className="absolute" style={{ left: config.qr_position.x * scale, top: config.qr_position.y * scale }}>
            <div className="border border-gray-400 flex items-center justify-center" style={{ width: 50 * scale, height: 50 * scale }}>
              <span style={{ fontSize: 8 * scale }}>QR Code</span>
            </div>
          </div>
        )}
        {config.barcode_position && (
          <div className="absolute" style={{ left: config.barcode_position.x * scale, top: config.barcode_position.y * scale }}>
            <div className="bg-gray-800" style={{ width: 80 * scale, height: 20 * scale }}></div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">標籤樣式表</h1>
        <button onClick={() => { setForm(emptyForm); setLayoutConfig(defaultLayout); setEditing(null); setShowForm(true); }} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">+ 新增樣式</button>
      </div>

      <div className="flex gap-4 mb-4">
        <input type="text" placeholder="搜尋樣式名稱/ID/類型..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr>
          <th className={thStyle}>樣式ID</th>
          <th className={thStyle}>樣式名稱</th>
          <th className={thStyle}>類型</th>
          <th className={thStyle}>尺寸(mm)</th>
          <th className={thStyle}>預設</th>
          <th className={thStyle}>狀態</th>
          <th className={`${thStyle} text-center`}>操作</th>
        </tr></thead><tbody>
          {filtered.map(item => (
            <tr key={item.id} className="border-t hover:bg-gray-50">
              <td className="px-3 py-2 font-medium">{item.template_id}</td>
              <td className="px-3 py-2">{item.template_name}</td>
              <td className="px-3 py-2">{item.template_type}</td>
              <td className="px-3 py-2">{item.label_width} x {item.label_height}</td>
              <td className="px-3 py-2">{item.is_default ? <span className="text-green-600 font-bold">★</span> : '-'}</td>
              <td className="px-3 py-2">
                <span className={`px-2 py-1 rounded text-xs ${item.status === '啟用' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>{item.status}</span>
              </td>
              <td className="px-3 py-2 text-center space-x-2">
                <button onClick={() => setPreviewTemplate(item)} className="text-purple-600 hover:underline">預覽</button>
                <button onClick={() => openEditor(item)} className="text-blue-600 hover:underline">編輯排版</button>
                <button onClick={() => handleEdit(item)} className="text-emerald-600 hover:underline">編輯</button>
                {!item.is_default && <button onClick={() => setAsDefault(item)} className="text-yellow-600 hover:underline">設為預設</button>}
                <button onClick={() => handleDelete(item.id!)} className="text-red-600 hover:underline">刪除</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">尚無標籤樣式</td></tr>}
        </tbody></table>
      </div>

      {/* Basic Form Modal */}
      {showForm && !showEditor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-lg">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">{editing ? '編輯樣式' : '新增樣式'}</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">樣式名稱</label>
                  <input type="text" value={form.template_name} onChange={e => setForm({ ...form, template_name: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">標籤類型</label>
                  <select value={form.template_type} onChange={e => setForm({ ...form, template_type: e.target.value })} className="w-full border rounded-lg px-3 py-2">
                    {TEMPLATE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">寬度(mm)</label>
                    <input type="number" value={form.label_width} onChange={e => setForm({ ...form, label_width: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">高度(mm)</label>
                    <input type="number" value={form.label_height} onChange={e => setForm({ ...form, label_height: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">狀態</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full border rounded-lg px-3 py-2">
                    <option value="啟用">啟用</option>
                    <option value="停用">停用</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" checked={form.is_default} onChange={e => setForm({ ...form, is_default: e.target.checked })} />
                  <label className="text-sm">設為預設樣式</label>
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button onClick={() => { setShowForm(false); setEditing(null); }} className="px-4 py-2 border rounded-lg">取消</button>
                <button onClick={handleSave} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">儲存</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Visual Editor Modal */}
      {showEditor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-5xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">標籤排版編輯器 - {form.template_name || '新樣式'}</h2>
              <div className="grid grid-cols-3 gap-6">
                {/* Preview Area */}
                <div className="col-span-2">
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <h3 className="font-medium mb-4">標籤預覽 ({form.label_width}mm x {form.label_height}mm)</h3>
                    <div className="flex justify-center">
                      <div className="border-2 border-gray-800 bg-white relative" style={{ width: form.label_width * 4, height: form.label_height * 4 }}>
                        {layoutConfig.logo_url && <img src={layoutConfig.logo_url} alt="Logo" className="absolute" style={{ top: 5, right: 5, width: 40, height: 40, objectFit: 'contain' }} />}
                        {layoutConfig.fields.filter(f => f.visible).map(field => (
                          <div key={field.id} onClick={() => setSelectedField(field.id)}
                            className={`absolute cursor-pointer whitespace-nowrap ${selectedField === field.id ? 'ring-2 ring-blue-500 bg-blue-50' : ''}`}
                            style={{ left: field.x, top: field.y, fontSize: field.fontSize, fontWeight: field.fontWeight }}>
                            {field.value}
                          </div>
                        ))}
                        {layoutConfig.qr_position && (
                          <div className="absolute border border-gray-400 flex items-center justify-center" style={{ left: layoutConfig.qr_position.x, top: layoutConfig.qr_position.y, width: 50, height: 50 }}>
                            <span className="text-xs">QR</span>
                          </div>
                        )}
                        {layoutConfig.barcode_position && (
                          <div className="absolute bg-gray-800" style={{ left: layoutConfig.barcode_position.x, top: layoutConfig.barcode_position.y, width: 80, height: 20 }}></div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                {/* Field Settings */}
                <div className="space-y-4">
                  <h3 className="font-medium">欄位設定</h3>
                  <div className="max-h-96 overflow-y-auto space-y-2">
                    {layoutConfig.fields.map(field => (
                      <div key={field.id} className={`border rounded p-2 ${selectedField === field.id ? 'border-blue-500 bg-blue-50' : ''}`} onClick={() => setSelectedField(field.id)}>
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-medium">{field.name}</label>
                          <input type="checkbox" checked={field.visible} onChange={e => updateField(field.id, { visible: e.target.checked })} />
                        </div>
                        {selectedField === field.id && (
                          <div className="mt-2 space-y-2 text-sm">
                            <div className="grid grid-cols-2 gap-2">
                              <div><label>X:</label><input type="number" value={field.x} onChange={e => updateField(field.id, { x: Number(e.target.value) })} className="w-full border rounded px-2 py-1" /></div>
                              <div><label>Y:</label><input type="number" value={field.y} onChange={e => updateField(field.id, { y: Number(e.target.value) })} className="w-full border rounded px-2 py-1" /></div>
                            </div>
                            <div><label>字體大小:</label><input type="number" value={field.fontSize} onChange={e => updateField(field.id, { fontSize: Number(e.target.value) })} className="w-full border rounded px-2 py-1" /></div>
                            <div><label>內容:</label><input type="text" value={field.value} onChange={e => updateField(field.id, { value: e.target.value })} className="w-full border rounded px-2 py-1" /></div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="border-t pt-4">
                    <h4 className="font-medium mb-2">QR Code 位置</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <div><label className="text-sm">X:</label><input type="number" value={layoutConfig.qr_position?.x || 0} onChange={e => setLayoutConfig({ ...layoutConfig, qr_position: { x: Number(e.target.value), y: layoutConfig.qr_position?.y || 0 } })} className="w-full border rounded px-2 py-1" /></div>
                      <div><label className="text-sm">Y:</label><input type="number" value={layoutConfig.qr_position?.y || 0} onChange={e => setLayoutConfig({ ...layoutConfig, qr_position: { x: layoutConfig.qr_position?.x || 0, y: Number(e.target.value) } })} className="w-full border rounded px-2 py-1" /></div>
                    </div>
                  </div>
                  <div className="border-t pt-4">
                    <h4 className="font-medium mb-2">條碼位置</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <div><label className="text-sm">X:</label><input type="number" value={layoutConfig.barcode_position?.x || 0} onChange={e => setLayoutConfig({ ...layoutConfig, barcode_position: { x: Number(e.target.value), y: layoutConfig.barcode_position?.y || 0 } })} className="w-full border rounded px-2 py-1" /></div>
                      <div><label className="text-sm">Y:</label><input type="number" value={layoutConfig.barcode_position?.y || 0} onChange={e => setLayoutConfig({ ...layoutConfig, barcode_position: { x: layoutConfig.barcode_position?.x || 0, y: Number(e.target.value) } })} className="w-full border rounded px-2 py-1" /></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button onClick={() => { setShowEditor(false); setEditing(null); }} className="px-4 py-2 border rounded-lg">取消</button>
                <button onClick={handleSave} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">儲存排版</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">標籤預覽 - {previewTemplate.template_name}</h2>
            <div className="flex justify-center mb-4">
              <LabelPreview template={previewTemplate} scale={1.5} />
            </div>
            <div className="text-center text-sm text-gray-600 mb-4">
              尺寸: {previewTemplate.label_width}mm x {previewTemplate.label_height}mm | 類型: {previewTemplate.template_type}
            </div>
            <div className="flex justify-center">
              <button onClick={() => setPreviewTemplate(null)} className="px-4 py-2 border rounded-lg">關閉</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



// ==================== ACCOUNTS RECEIVABLE PAGE ====================
interface AccountsReceivable {
  id?: string;
  customer_id: string;
  customer_name: string;
  sales_order_id?: string;
  sales_doc_number?: string;
  invoice_no: string;
  invoice_date: string;
  due_date: string;
  total_amount: number;
  paid_amount: number;
  balance: number;
  status: string;
  notes: string;
  created_at?: string;
}

interface PaymentRecord {
  id?: string;
  ar_id: string;
  payment_date: string;
  payment_amount: number;
  payment_method: string;
  check_no: string;
  check_date: string;
  bank_name: string;
  notes: string;
  created_by: string;
  created_at?: string;
}

const PAYMENT_METHODS = ['現金', '匯款', '票據', '其他'];
const AR_STATUSES = [
  { value: 'unpaid', label: '未付' },
  { value: 'partial', label: '部分付' },
  { value: 'paid', label: '已付' },
  { value: 'overdue', label: '逾期' },
];

export function AccountsReceivablePage() {
  const [list, setList] = useState<AccountsReceivable[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [editing, setEditing] = useState<AccountsReceivable | null>(null);
  const [selectedAR, setSelectedAR] = useState<AccountsReceivable | null>(null);
  const [paymentRecords, setPaymentRecords] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [customerFilter, setCustomerFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [customers, setCustomers] = useState<{id: string; customer_id: string; short_name: string}[]>([]);
  const [salesOrders, setSalesOrders] = useState<{id: string; doc_number: string; customer_id: string; customer_name: string; net_amount: number}[]>([]);
  // 匯入相關狀態
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState({ current: 0, total: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  // 付款記錄匯入
  const [showPaymentImport, setShowPaymentImport] = useState(false);
  const [paymentImportStep, setPaymentImportStep] = useState<'upload' | 'preview'>('upload');
  const [paymentExcelData, setPaymentExcelData] = useState<Record<string, unknown>[]>([]);
  const [importingPayment, setImportingPayment] = useState(false);
  const paymentFileRef = useRef<HTMLInputElement>(null);
  // 彙整開票相關狀態
  const [activeTab, setActiveTab] = useState<'ar' | 'invoice'>('ar');
  const [confirmedOrders, setConfirmedOrders] = useState<any[]>([]);
  const [selectedSOIds, setSelectedSOIds] = useState<Set<string>>(new Set());
  const [showConsolidatedInvoice, setShowConsolidatedInvoice] = useState(false);
  const [monthlyCustomerFilter, setMonthlyCustomerFilter] = useState('');
  const [invoiceSetting, setInvoiceSetting] = useState<any>(null);
  const [consolidatedInvoiceForm, setConsolidatedInvoiceForm] = useState({
    invoice_type: 'B2B',
    invoice_date: new Date().toISOString().split('T')[0],
    invoice_number: '',
    buyer_tax_id: '',
    buyer_name: '',
    merge_items: true
  });
  const [invoicing, setInvoicing] = useState(false);

  const emptyAR: AccountsReceivable = {
    customer_id: '', customer_name: '', sales_doc_number: '', invoice_no: '',
    invoice_date: new Date().toISOString().split('T')[0],
    due_date: '', total_amount: 0, paid_amount: 0, balance: 0, status: 'unpaid', notes: ''
  };
  const [form, setForm] = useState<AccountsReceivable>(emptyAR);

  const emptyPayment: PaymentRecord = {
    ar_id: '', payment_date: new Date().toISOString().split('T')[0],
    payment_amount: 0, payment_method: '現金', check_no: '', check_date: '', bank_name: '', notes: '', created_by: ''
  };
  const [paymentForm, setPaymentForm] = useState<PaymentRecord>(emptyPayment);

  const thBg = 'bg-emerald-600 text-white';
  const thStyle = 'px-3 py-2 text-left text-sm font-medium';

  useEffect(() => { load(); loadCustomers(); loadSalesOrders(); loadConfirmedOrders(); loadInvoiceSetting(); }, [statusFilter, customerFilter, dateFrom, dateTo]);

  const loadInvoiceSetting = async () => {
    const { data } = await supabase.from('invoice_settings').select('*').eq('should_invoice', '是').limit(1).single();
    setInvoiceSetting(data);
  };

  const loadConfirmedOrders = async () => {
    const { data: orders } = await supabase
      .from('sales_orders')
      .select('*')
      .eq('reconciliation_status', '已確認')
      .order('customer_id', { ascending: true });
    
    const { data: invoiced } = await supabase.from('invoice_sales_orders').select('sales_order_id');
    const invoicedIds = new Set((invoiced || []).map(i => i.sales_order_id));
    
    const custList = (await supabase.from('customers').select('customer_id, short_name, closing_date')).data || [];
    
    const enriched = (orders || []).filter(o => !invoicedIds.has(o.id)).map(o => ({
      ...o,
      customer_name: custList.find(c => c.customer_id === o.customer_id)?.short_name || o.customer_id,
      closing_date: custList.find(c => c.customer_id === o.customer_id)?.closing_date
    }));
    setConfirmedOrders(enriched);
  };

  const loadCustomers = async () => {
    const { data } = await supabase.from('customers').select('id, customer_id, short_name').order('customer_id');
    setCustomers(data || []);
  };

  const loadSalesOrders = async () => {
    const { data } = await supabase.from('sales_orders').select('id, doc_number, customer_id, customer_name, net_amount').eq('status', 'completed').order('order_date', { ascending: false });
    setSalesOrders(data || []);
  };

  // Excel匯入處理
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const XLSX = await import('xlsx');
    const data = await file.arrayBuffer();
    const wb = XLSX.read(data);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws) as Record<string, unknown>[];
    setExcelData(rows); setImportStep('preview');
  };
  const resetImport = () => { setShowImport(false); setImportStep('upload'); setExcelData([]); setImportProgress({ current: 0, total: 0 }); if (fileInputRef.current) fileInputRef.current.value = ''; };
  const executeImport = async () => {
    setImporting(true);
    const BATCH_SIZE = 50;
    const total = excelData.length;
    setImportProgress({ current: 0, total });
    try {
      for (let i = 0; i < total; i += BATCH_SIZE) {
        const batch = excelData.slice(i, i + BATCH_SIZE);
        const docs = batch.map(row => {
          const totalAmt = parseFloat(String(row['應收金額'] || row['total_amount'] || 0));
          const paidAmt = parseFloat(String(row['已收金額'] || row['paid_amount'] || 0));
          return {
            customer_id: String(row['客戶代碼'] || row['customer_id'] || ''),
            customer_name: String(row['客戶名稱'] || row['customer_name'] || ''),
            sales_doc_number: String(row['銷貨單號'] || row['sales_doc_number'] || ''),
            invoice_no: String(row['發票號碼'] || row['invoice_no'] || ''),
            invoice_date: String(row['發票日期'] || row['invoice_date'] || new Date().toISOString().split('T')[0]),
            due_date: String(row['到期日'] || row['due_date'] || ''),
            total_amount: totalAmt,
            paid_amount: paidAmt,
            balance: totalAmt - paidAmt,
            status: paidAmt >= totalAmt ? 'paid' : paidAmt > 0 ? 'partial' : 'unpaid',
            notes: String(row['備註'] || row['notes'] || '')
          };
        }).filter(d => d.customer_id && d.total_amount > 0);
        if (docs.length > 0) await supabase.from('accounts_receivable').insert(docs);
        setImportProgress({ current: Math.min(i + BATCH_SIZE, total), total });
      }
      alert(`成功匯入 ${total} 筆應收帳款`);
      resetImport(); load();
    } catch (err) { alert('匯入失敗: ' + (err instanceof Error ? err.message : '')); }
    finally { setImporting(false); }
  };
  
  // 付款記錄匯入
  const handlePaymentFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const XLSX = await import('xlsx');
    const data = await file.arrayBuffer();
    const wb = XLSX.read(data);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws) as Record<string, unknown>[];
    setPaymentExcelData(rows); setPaymentImportStep('preview');
  };
  const resetPaymentImport = () => { setShowPaymentImport(false); setPaymentImportStep('upload'); setPaymentExcelData([]); if (paymentFileRef.current) paymentFileRef.current.value = ''; };
  const executePaymentImport = async () => {
    setImportingPayment(true);
    const BATCH_SIZE = 50;
    try {
      for (let i = 0; i < paymentExcelData.length; i += BATCH_SIZE) {
        const batch = paymentExcelData.slice(i, i + BATCH_SIZE);
        const docs = batch.map(row => ({
          ar_id: String(row['應收帳款ID'] || row['ar_id'] || ''),
          payment_date: String(row['付款日期'] || row['payment_date'] || new Date().toISOString().split('T')[0]),
          payment_amount: parseFloat(String(row['付款金額'] || row['payment_amount'] || 0)),
          payment_method: String(row['付款方式'] || row['payment_method'] || '現金'),
          check_no: String(row['支票號碼'] || row['check_no'] || ''),
          check_date: String(row['支票日期'] || row['check_date'] || ''),
          bank_name: String(row['銀行名稱'] || row['bank_name'] || ''),
          notes: String(row['備註'] || row['notes'] || ''),
          created_by: String(row['建立人'] || row['created_by'] || '')
        })).filter(d => d.payment_amount > 0);
        if (docs.length > 0) await supabase.from('payment_records').insert(docs);
      }
      alert(`成功匯入 ${paymentExcelData.length} 筆付款記錄`);
      resetPaymentImport(); load();
    } catch (err) { alert('匯入失敗: ' + (err instanceof Error ? err.message : '')); }
    finally { setImportingPayment(false); }
  };

  const load = async () => {
    let q = supabase.from('accounts_receivable').select('*').order('invoice_date', { ascending: false });
    if (statusFilter !== 'all') q = q.eq('status', statusFilter);
    if (customerFilter) q = q.eq('customer_id', customerFilter);
    if (dateFrom) q = q.gte('invoice_date', dateFrom);
    if (dateTo) q = q.lte('invoice_date', dateTo);
    const { data } = await q;
    
    // 自動更新逾期狀態
    const today = new Date().toISOString().split('T')[0];
    const updated = (data || []).map(ar => {
      if (ar.balance > 0 && ar.due_date && ar.due_date < today && ar.status !== 'overdue') {
        // Update in DB
        supabase.from('accounts_receivable').update({ status: 'overdue' }).eq('id', ar.id);
        return { ...ar, status: 'overdue' };
      }
      return ar;
    });
    setList(updated);
  };

  const loadPayments = async (arId: string) => {
    const { data } = await supabase.from('payment_records').select('*').eq('ar_id', arId).order('payment_date', { ascending: false });
    setPaymentRecords(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const balance = form.total_amount - form.paid_amount;
      let status = 'unpaid';
      if (form.paid_amount >= form.total_amount) status = 'paid';
      else if (form.paid_amount > 0) status = 'partial';
      else if (form.due_date && form.due_date < new Date().toISOString().split('T')[0]) status = 'overdue';
      
      const saveData = { ...form, balance, status };
      if (editing?.id) {
        await supabase.from('accounts_receivable').update(saveData).eq('id', editing.id);
      } else {
        await supabase.from('accounts_receivable').insert(saveData);
      }
      setShowForm(false); setForm(emptyAR); setEditing(null); load();
    } finally { setLoading(false); }
  };

  const handleEdit = (ar: AccountsReceivable) => { setForm(ar); setEditing(ar); setShowForm(true); };
  
  const handleDelete = async (id: string) => {
    if (!confirm('確定刪除此應收帳款？相關收款記錄也會一併刪除。')) return;
    await supabase.from('accounts_receivable').delete().eq('id', id);
    load();
  };

  const openPaymentDialog = async (ar: AccountsReceivable) => {
    setSelectedAR(ar);
    setPaymentForm({ ...emptyPayment, ar_id: ar.id!, payment_amount: ar.balance });
    await loadPayments(ar.id!);
    setShowPayment(true);
  };

  const handlePaymentSubmit = async () => {
    if (!selectedAR) return;
    setLoading(true);
    try {
      // Insert payment record
      await supabase.from('payment_records').insert(paymentForm);
      
      // Update AR
      const newPaid = selectedAR.paid_amount + paymentForm.payment_amount;
      const newBalance = selectedAR.total_amount - newPaid;
      let newStatus = 'partial';
      if (newBalance <= 0) newStatus = 'paid';
      else if (newPaid === 0) newStatus = 'unpaid';
      
      await supabase.from('accounts_receivable').update({
        paid_amount: newPaid, balance: newBalance, status: newStatus, updated_at: new Date().toISOString()
      }).eq('id', selectedAR.id);
      
      setShowPayment(false);
      setSelectedAR(null);
      setPaymentForm(emptyPayment);
      load();
    } finally { setLoading(false); }
  };

  const selectSalesOrder = (docNumber: string) => {
    const so = salesOrders.find(s => s.doc_number === docNumber);
    if (so) {
      const customer = customers.find(c => c.customer_id === so.customer_id);
      setForm({
        ...form,
        sales_doc_number: so.doc_number,
        sales_order_id: so.id,
        customer_id: so.customer_id,
        customer_name: customer?.short_name || '',
        total_amount: so.net_amount,
        balance: so.net_amount
      });
    }
  };

  const selectCustomer = (customerId: string) => {
    const customer = customers.find(c => c.customer_id === customerId);
    setForm({ ...form, customer_id: customerId, customer_name: customer?.short_name || '' });
  };

  // 彙整開票功能
  const groupedOrders = confirmedOrders.reduce((acc, o) => {
    const key = o.customer_id;
    if (!acc[key]) acc[key] = { customer_id: key, customer_name: o.customer_name, closing_date: o.closing_date, orders: [] };
    acc[key].orders.push(o);
    return acc;
  }, {} as Record<string, { customer_id: string; customer_name: string; closing_date: string; orders: any[] }>);

  const filteredGroupedOrders = Object.values(groupedOrders).filter((g: any) => 
    !monthlyCustomerFilter || g.customer_id === monthlyCustomerFilter
  );

  const toggleSOSelect = (id: string) => {
    const newSet = new Set(selectedSOIds);
    if (newSet.has(id)) newSet.delete(id); else newSet.add(id);
    setSelectedSOIds(newSet);
  };

  const toggleSelectAllForCustomer = (customerOrders: any[]) => {
    const ids = customerOrders.map(o => o.id);
    const allSelected = ids.every(id => selectedSOIds.has(id));
    const newSet = new Set(selectedSOIds);
    if (allSelected) {
      ids.forEach(id => newSet.delete(id));
    } else {
      ids.forEach(id => newSet.add(id));
    }
    setSelectedSOIds(newSet);
  };

  const openConsolidatedInvoiceModal = () => {
    if (selectedSOIds.size === 0) { alert('請先選擇銷貨單'); return; }
    const selectedOrders = confirmedOrders.filter(o => selectedSOIds.has(o.id));
    const firstCustomer = selectedOrders[0];
    const customer = customers.find(c => c.customer_id === firstCustomer?.customer_id);
    setConsolidatedInvoiceForm({
      ...consolidatedInvoiceForm,
      buyer_name: customer?.short_name || '',
      buyer_tax_id: '',
      invoice_date: new Date().toISOString().split('T')[0],
      invoice_number: ''
    });
    setShowConsolidatedInvoice(true);
  };

  const submitConsolidatedInvoice = async () => {
    if (selectedSOIds.size === 0) return;
    setInvoicing(true);
    try {
      const selectedOrders = confirmedOrders.filter(o => selectedSOIds.has(o.id));
      const totalAmount = selectedOrders.reduce((s, o) => s + (o.net_amount || 0), 0);
      const docNumbers = selectedOrders.map(o => o.doc_number).join(', ');

      let allItems: any[] = [];
      for (const order of selectedOrders) {
        const { data: items } = await supabase.from('sales_order_items').select('*').eq('sales_order_id', order.id);
        allItems = allItems.concat(items || []);
      }

      const { data: invoice, error } = await supabase.from('invoices').insert({
        invoice_number: consolidatedInvoiceForm.invoice_number || null,
        invoice_type: consolidatedInvoiceForm.invoice_type,
        invoice_date: consolidatedInvoiceForm.invoice_date,
        customer_name: consolidatedInvoiceForm.buyer_name,
        customer_tax_id: consolidatedInvoiceForm.buyer_tax_id,
        total_amount: totalAmount,
        tax_amount: Math.round(totalAmount * 0.05),
        items: allItems,
        status: '已開立',
        is_consolidated: true,
        consolidated_doc_numbers: docNumbers,
        sales_doc_number: docNumbers
      }).select().single();
      
      if (error) throw error;

      if (invoice?.id) {
        const relations = selectedOrders.map(o => ({ invoice_id: invoice.id, sales_order_id: o.id }));
        await supabase.from('invoice_sales_orders').insert(relations);
      }

      alert(`彙整開票成功\n發票號碼: ${consolidatedInvoiceForm.invoice_number || '(待填)'}\n含 ${selectedOrders.length} 筆銷貨單\n總金額: $${totalAmount.toLocaleString()}`);
      
      setShowConsolidatedInvoice(false);
      setSelectedSOIds(new Set());
      loadConfirmedOrders();
    } catch (err) {
      alert('開票失敗: ' + (err instanceof Error ? err.message : ''));
    } finally {
      setInvoicing(false);
    }
  };

  // 統計
  const totalReceivable = list.reduce((s, a) => s + (a.total_amount || 0), 0);
  const totalPaid = list.reduce((s, a) => s + (a.paid_amount || 0), 0);
  const totalBalance = list.reduce((s, a) => s + (a.balance || 0), 0);
  const overdueCount = list.filter(a => a.status === 'overdue').length;

  const filtered = list.filter(ar => 
    (ar.invoice_no || '').includes(search) || 
    (ar.customer_name || '').includes(search) ||
    (ar.sales_doc_number || '').includes(search)
  );

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      'unpaid': 'bg-gray-100 text-gray-800',
      'partial': 'bg-yellow-100 text-yellow-800',
      'paid': 'bg-green-100 text-green-800',
      'overdue': 'bg-red-100 text-red-800',
    };
    const labels: Record<string, string> = { 'unpaid': '未付', 'partial': '部分付', 'paid': '已付', 'overdue': '逾期' };
    return <span className={`px-2 py-1 rounded text-xs ${styles[status] || 'bg-gray-100'}`}>{labels[status] || status}</span>;
  };

  // Import Dialog
  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">從 Excel 匯入應收帳款</h2><button onClick={resetImport} className="text-gray-500">✕</button></div>
      {importStep === 'upload' && <div className="border-2 border-dashed rounded-lg p-12 text-center"><input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" /><button onClick={() => fileInputRef.current?.click()} className="bg-emerald-600 text-white px-6 py-3 rounded-lg">選擇 Excel 檔案</button><p className="text-gray-500 mt-4">支援欄位：客戶代碼、客戶名稱、銷貨單號、發票號碼、發票日期、到期日、應收金額、已收金額、備註</p></div>}
      {importStep === 'preview' && <div>
        <p className="text-gray-600 mb-4">預覽 {excelData.length} 筆資料</p>
        <div className="overflow-x-auto max-h-64 border rounded mb-6"><table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0"><tr><th className="px-2 py-1">客戶</th><th className="px-2 py-1">發票號碼</th><th className="px-2 py-1">發票日期</th><th className="px-2 py-1">應收金額</th><th className="px-2 py-1">已收金額</th></tr></thead><tbody>{excelData.slice(0, 10).map((r, i) => <tr key={i} className="border-t"><td className="px-2 py-1">{String(r['客戶名稱'] || r['customer_name'] || '')}</td><td className="px-2 py-1">{String(r['發票號碼'] || r['invoice_no'] || '')}</td><td className="px-2 py-1">{String(r['發票日期'] || r['invoice_date'] || '')}</td><td className="px-2 py-1">{String(r['應收金額'] || r['total_amount'] || '')}</td><td className="px-2 py-1">{String(r['已收金額'] || r['paid_amount'] || 0)}</td></tr>)}</tbody></table></div>
        <div className="flex gap-4"><button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button><button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button></div>
      </div>}
    </div></div>
  );

  // Payment Records Import Dialog
  if (showPaymentImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">從 Excel 匯入付款記錄</h2><button onClick={resetPaymentImport} className="text-gray-500">✕</button></div>
      {paymentImportStep === 'upload' && <div className="border-2 border-dashed rounded-lg p-12 text-center"><input type="file" ref={paymentFileRef} accept=".xlsx,.xls" onChange={handlePaymentFileUpload} className="hidden" /><button onClick={() => paymentFileRef.current?.click()} className="bg-purple-600 text-white px-6 py-3 rounded-lg">選擇 Excel 檔案</button><p className="text-gray-500 mt-4">支援欄位：應收帳款ID、付款日期、付款金額、付款方式、支票號碼、支票日期、銀行名稱、備註</p></div>}
      {paymentImportStep === 'preview' && <div>
        <p className="text-gray-600 mb-4">預覽 {paymentExcelData.length} 筆資料</p>
        <div className="overflow-x-auto max-h-64 border rounded mb-6"><table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0"><tr><th className="px-2 py-1">付款日期</th><th className="px-2 py-1">金額</th><th className="px-2 py-1">方式</th><th className="px-2 py-1">備註</th></tr></thead><tbody>{paymentExcelData.slice(0, 10).map((r, i) => <tr key={i} className="border-t"><td className="px-2 py-1">{String(r['付款日期'] || r['payment_date'] || '')}</td><td className="px-2 py-1">{String(r['付款金額'] || r['payment_amount'] || '')}</td><td className="px-2 py-1">{String(r['付款方式'] || r['payment_method'] || '')}</td><td className="px-2 py-1">{String(r['備註'] || r['notes'] || '')}</td></tr>)}</tbody></table></div>
        <div className="flex gap-4"><button onClick={() => setPaymentImportStep('upload')} className="px-4 py-2 border rounded">上一步</button><button onClick={executePaymentImport} disabled={importingPayment} className="px-4 py-2 bg-purple-600 text-white rounded disabled:opacity-50">{importingPayment ? '匯入中...' : '確認匯入'}</button></div>
      </div>}
    </div></div>
  );

  // Payment Dialog
  if (showPayment && selectedAR) return (
    <div className="p-6"><div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6">
        <h2 className="text-xl font-bold">收款作業 - {selectedAR.invoice_no || selectedAR.sales_doc_number}</h2>
        <button onClick={() => setShowPayment(false)} className="text-gray-500 text-2xl">&times;</button>
      </div>
      
      {/* AR Info */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-4 gap-4 text-sm">
          <div><span className="text-gray-500">客戶：</span>{selectedAR.customer_name}</div>
          <div><span className="text-gray-500">應收金額：</span><span className="font-semibold">${selectedAR.total_amount.toLocaleString()}</span></div>
          <div><span className="text-gray-500">已收金額：</span><span className="text-green-600 font-semibold">${selectedAR.paid_amount.toLocaleString()}</span></div>
          <div><span className="text-gray-500">待收餘額：</span><span className="text-red-600 font-semibold">${selectedAR.balance.toLocaleString()}</span></div>
        </div>
      </div>

      {/* Payment Form */}
      <div className="border rounded-lg p-4 mb-6">
        <h3 className="font-semibold mb-4">新增收款</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">收款日期</label>
            <input type="date" value={paymentForm.payment_date} onChange={e => setPaymentForm({...paymentForm, payment_date: e.target.value})} className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">收款金額</label>
            <input type="number" value={paymentForm.payment_amount} onChange={e => setPaymentForm({...paymentForm, payment_amount: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">收款方式</label>
            <select value={paymentForm.payment_method} onChange={e => setPaymentForm({...paymentForm, payment_method: e.target.value})} className="w-full border rounded px-3 py-2">
              {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          {paymentForm.payment_method === '票據' && <>
            <div>
              <label className="block text-sm font-medium mb-1">票據號碼</label>
              <input type="text" value={paymentForm.check_no} onChange={e => setPaymentForm({...paymentForm, check_no: e.target.value})} className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">票據日期</label>
              <input type="date" value={paymentForm.check_date} onChange={e => setPaymentForm({...paymentForm, check_date: e.target.value})} className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">銀行名稱</label>
              <input type="text" value={paymentForm.bank_name} onChange={e => setPaymentForm({...paymentForm, bank_name: e.target.value})} className="w-full border rounded px-3 py-2" />
            </div>
          </>}
          <div className="col-span-3">
            <label className="block text-sm font-medium mb-1">備註</label>
            <input type="text" value={paymentForm.notes} onChange={e => setPaymentForm({...paymentForm, notes: e.target.value})} className="w-full border rounded px-3 py-2" />
          </div>
        </div>
        <div className="flex justify-end mt-4">
          <button onClick={handlePaymentSubmit} disabled={loading || paymentForm.payment_amount <= 0} className="px-6 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">
            {loading ? '處理中...' : '確認收款'}
          </button>
        </div>
      </div>

      {/* Payment History */}
      <div>
        <h3 className="font-semibold mb-3">收款記錄</h3>
        <div className="border rounded overflow-hidden">
          <table className="w-full text-sm">
            <thead className={thBg}><tr>
              <th className={thStyle}>收款日期</th>
              <th className={thStyle}>金額</th>
              <th className={thStyle}>方式</th>
              <th className={thStyle}>票據號碼</th>
              <th className={thStyle}>銀行</th>
              <th className={thStyle}>備註</th>
            </tr></thead>
            <tbody>
              {paymentRecords.map(pr => (
                <tr key={pr.id} className="border-t">
                  <td className="px-3 py-2">{pr.payment_date}</td>
                  <td className="px-3 py-2 text-right font-semibold">${pr.payment_amount.toLocaleString()}</td>
                  <td className="px-3 py-2">{pr.payment_method}</td>
                  <td className="px-3 py-2">{pr.check_no || '-'}</td>
                  <td className="px-3 py-2">{pr.bank_name || '-'}</td>
                  <td className="px-3 py-2">{pr.notes || '-'}</td>
                </tr>
              ))}
              {paymentRecords.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">尚無收款記錄</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div></div>
  );

  // Form View
  if (showForm) return (
    <div className="p-6"><div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯應收帳款' : '新增應收帳款'}</h2>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">從銷貨單帶入</label>
          <select value={form.sales_doc_number || ''} onChange={e => selectSalesOrder(e.target.value)} className="w-full border rounded px-3 py-2">
            <option value="">-- 選擇銷貨單 --</option>
            {salesOrders.map(so => <option key={so.id} value={so.doc_number}>{so.doc_number}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">客戶 *</label>
          <select value={form.customer_id} onChange={e => selectCustomer(e.target.value)} className="w-full border rounded px-3 py-2">
            <option value="">-- 選擇客戶 --</option>
            {customers.map(c => <option key={c.id} value={c.customer_id}>{c.customer_id} - {c.short_name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">發票號碼</label>
          <input type="text" value={form.invoice_no} onChange={e => setForm({...form, invoice_no: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">發票日期</label>
          <input type="date" value={form.invoice_date} onChange={e => setForm({...form, invoice_date: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">到期日</label>
          <input type="date" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">應收金額 *</label>
          <input type="number" value={form.total_amount} onChange={e => setForm({...form, total_amount: parseFloat(e.target.value) || 0, balance: (parseFloat(e.target.value) || 0) - form.paid_amount})} className="w-full border rounded px-3 py-2" />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium mb-1">備註</label>
          <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} />
        </div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyAR); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading || !form.customer_id || form.total_amount <= 0} className="px-6 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">
          {loading ? '儲存中...' : '儲存'}
        </button>
      </div>
    </div></div>
  );

  // 彙整開票 Modal
  if (showConsolidatedInvoice) {
    const selectedOrders = confirmedOrders.filter(o => selectedSOIds.has(o.id));
    const totalAmount = selectedOrders.reduce((s, o) => s + (o.net_amount || 0), 0);
    return (
      <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">彙整開票</h2><button onClick={() => setShowConsolidatedInvoice(false)} className="text-gray-500 text-xl">x</button></div>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div><label className="block text-sm font-medium mb-1">發票類型</label>
            <select value={consolidatedInvoiceForm.invoice_type} onChange={e => setConsolidatedInvoiceForm({...consolidatedInvoiceForm, invoice_type: e.target.value})} className="w-full border rounded px-3 py-2">
              <option value="B2B">B2B (公司)</option><option value="B2C">B2C (個人)</option>
            </select>
          </div>
          <div><label className="block text-sm font-medium mb-1">發票日期</label>
            <input type="date" value={consolidatedInvoiceForm.invoice_date} onChange={e => setConsolidatedInvoiceForm({...consolidatedInvoiceForm, invoice_date: e.target.value})} className="w-full border rounded px-3 py-2" />
          </div>
          <div><label className="block text-sm font-medium mb-1">發票號碼</label>
            <input type="text" value={consolidatedInvoiceForm.invoice_number} onChange={e => setConsolidatedInvoiceForm({...consolidatedInvoiceForm, invoice_number: e.target.value})} className="w-full border rounded px-3 py-2" placeholder="自動產生或手動輸入" />
          </div>
          <div><label className="block text-sm font-medium mb-1">買方統編</label>
            <input type="text" value={consolidatedInvoiceForm.buyer_tax_id} onChange={e => setConsolidatedInvoiceForm({...consolidatedInvoiceForm, buyer_tax_id: e.target.value})} className="w-full border rounded px-3 py-2" />
          </div>
          <div className="col-span-2"><label className="block text-sm font-medium mb-1">買方名稱</label>
            <input type="text" value={consolidatedInvoiceForm.buyer_name} onChange={e => setConsolidatedInvoiceForm({...consolidatedInvoiceForm, buyer_name: e.target.value})} className="w-full border rounded px-3 py-2" />
          </div>
          <div className="col-span-2"><label className="flex items-center gap-2"><input type="checkbox" checked={consolidatedInvoiceForm.merge_items} onChange={e => setConsolidatedInvoiceForm({...consolidatedInvoiceForm, merge_items: e.target.checked})} /><span className="text-sm">合併同產品明細</span></label></div>
        </div>
        <div className="mb-6">
          <h3 className="font-semibold mb-2">包含銷貨單 ({selectedOrders.length} 筆)</h3>
          <div className="border rounded max-h-48 overflow-y-auto"><table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0"><tr><th className="px-3 py-2 text-left">單號</th><th className="px-3 py-2 text-left">日期</th><th className="px-3 py-2 text-right">金額</th></tr></thead><tbody>
            {selectedOrders.map(o => (<tr key={o.id} className="border-t"><td className="px-3 py-2">{o.doc_number}</td><td className="px-3 py-2">{o.order_date}</td><td className="px-3 py-2 text-right">${o.net_amount?.toLocaleString()}</td></tr>))}
          </tbody></table></div>
          <div className="mt-2 text-right font-bold">合計金額: ${totalAmount.toLocaleString()}</div>
        </div>
        <div className="flex gap-4 justify-end">
          <button onClick={() => setShowConsolidatedInvoice(false)} className="px-6 py-2 border rounded">取消</button>
          <button onClick={submitConsolidatedInvoice} disabled={invoicing} className="px-6 py-2 bg-purple-600 text-white rounded disabled:opacity-50">{invoicing ? '處理中...' : '確認開票'}</button>
        </div>
      </div></div>
    );
  }

  // List View
  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">應收帳款表</h1>
        <div className="flex gap-3">
          <button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">匯入應收帳款</button>
          <button onClick={() => setShowPaymentImport(true)} className="bg-purple-600 text-white px-4 py-2 rounded-lg">匯入付款記錄</button>
          <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg">+ 新增應收帳款</button>
        </div>
      </div>
      {/* Tab 切換 */}
      <div className="flex border-b mb-6">
        <button onClick={() => setActiveTab('ar')} className={`px-6 py-3 font-medium ${activeTab === 'ar' ? 'border-b-2 border-emerald-600 text-emerald-600' : 'text-gray-500'}`}>應收帳款</button>
        <button onClick={() => setActiveTab('invoice')} className={`px-6 py-3 font-medium ${activeTab === 'invoice' ? 'border-b-2 border-emerald-600 text-emerald-600' : 'text-gray-500'}`}>彙整開票</button>
      </div>

      {activeTab === 'invoice' && (
        <div>
          <div className="flex flex-wrap gap-4 mb-4">
            <select value={monthlyCustomerFilter} onChange={e => setMonthlyCustomerFilter(e.target.value)} className="border rounded px-3 py-2">
              <option value="">全部客戶</option>
              {Object.values(groupedOrders).map((g: any) => <option key={g.customer_id} value={g.customer_id}>{g.customer_name}</option>)}
            </select>
            {selectedSOIds.size > 0 && <button onClick={openConsolidatedInvoiceModal} className="bg-purple-600 text-white px-4 py-2 rounded-lg">彙整開票 ({selectedSOIds.size} 筆)</button>}
          </div>
          {filteredGroupedOrders.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">無已確認對帳待開票的銷貨單</div>
          ) : (
            <div className="space-y-6">
              {filteredGroupedOrders.map((group: any) => (
                <div key={group.customer_id} className="bg-white rounded-lg shadow overflow-hidden">
                  <div className="bg-gray-100 px-4 py-3 flex justify-between items-center">
                    <div><span className="font-bold text-lg">{group.customer_name}</span>{group.closing_date && <span className="ml-3 text-sm text-gray-500">(結帳日: {group.closing_date})</span>}</div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-gray-600">{group.orders.length} 筆 | 合計 ${group.orders.reduce((s: number, o: any) => s + (o.net_amount || 0), 0).toLocaleString()}</span>
                      <button onClick={() => toggleSelectAllForCustomer(group.orders)} className="text-sm text-emerald-600 hover:underline">{group.orders.every((o: any) => selectedSOIds.has(o.id)) ? '取消全選' : '全選'}</button>
                    </div>
                  </div>
                  <table className="w-full text-sm"><thead className="bg-gray-50"><tr><th className="px-3 py-2 text-left w-10"></th><th className="px-3 py-2 text-left">銷貨單號</th><th className="px-3 py-2 text-left">單據日期</th><th className="px-3 py-2 text-left">對帳確認時間</th><th className="px-3 py-2 text-right">應收金額</th></tr></thead><tbody>
                    {group.orders.map((o: any) => (
                      <tr key={o.id} className={`border-t hover:bg-gray-50 ${selectedSOIds.has(o.id) ? 'bg-purple-50' : ''}`}>
                        <td className="px-3 py-2"><input type="checkbox" checked={selectedSOIds.has(o.id)} onChange={() => toggleSOSelect(o.id)} /></td>
                        <td className="px-3 py-2 font-medium">{o.doc_number}</td>
                        <td className="px-3 py-2">{o.order_date}</td>
                        <td className="px-3 py-2">{o.reconciled_at ? new Date(o.reconciled_at).toLocaleString('zh-TW') : '-'}</td>
                        <td className="px-3 py-2 text-right">${o.net_amount?.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody></table>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {activeTab === 'ar' && <>
      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">總應收</div>
          <div className="text-2xl font-bold text-gray-800">${totalReceivable.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">已收款</div>
          <div className="text-2xl font-bold text-green-600">${totalPaid.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">待收餘額</div>
          <div className="text-2xl font-bold text-blue-600">${totalBalance.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">逾期筆數</div>
          <div className="text-2xl font-bold text-red-600">{overdueCount} 筆</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-4">
        <input placeholder="搜尋發票/客戶/銷貨單..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <select value={customerFilter} onChange={e => setCustomerFilter(e.target.value)} className="border rounded px-3 py-2">
          <option value="">全部客戶</option>
          {customers.map(c => <option key={c.id} value={c.customer_id}>{c.short_name}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded px-3 py-2">
          <option value="all">全部狀態</option>
          {AR_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">發票日期:</span>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border rounded px-3 py-2" />
          <span>~</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border rounded px-3 py-2" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className={thBg}><tr>
            <th className={thStyle}>發票號碼</th>
            <th className={thStyle}>銷貨單</th>
            <th className={thStyle}>客戶</th>
            <th className={thStyle}>發票日期</th>
            <th className={thStyle}>到期日</th>
            <th className={thStyle}>應收金額</th>
            <th className={thStyle}>已收金額</th>
            <th className={thStyle}>餘額</th>
            <th className={thStyle}>狀態</th>
            <th className={`${thStyle} text-center`}>操作</th>
          </tr></thead>
          <tbody>
            {filtered.map(ar => (
              <tr key={ar.id} className="border-t hover:bg-gray-50">
                <td className="px-3 py-2 font-medium">{ar.invoice_no || '-'}</td>
                <td className="px-3 py-2">{ar.sales_doc_number || '-'}</td>
                <td className="px-3 py-2">{ar.customer_name}</td>
                <td className="px-3 py-2">{ar.invoice_date}</td>
                <td className="px-3 py-2">{ar.due_date || '-'}</td>
                <td className="px-3 py-2 text-right">${ar.total_amount.toLocaleString()}</td>
                <td className="px-3 py-2 text-right text-green-600">${ar.paid_amount.toLocaleString()}</td>
                <td className="px-3 py-2 text-right text-red-600 font-semibold">${ar.balance.toLocaleString()}</td>
                <td className="px-3 py-2">{getStatusBadge(ar.status)}</td>
                <td className="px-3 py-2 text-center space-x-2">
                  {ar.status !== 'paid' && <button onClick={() => openPaymentDialog(ar)} className="text-emerald-600 hover:underline">收款</button>}
                  <button onClick={() => handleEdit(ar)} className="text-blue-600 hover:underline">編輯</button>
                  <button onClick={() => handleDelete(ar.id!)} className="text-red-600 hover:underline">刪除</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={10} className="px-4 py-8 text-center text-gray-500">尚無應收帳款資料</td></tr>}
          </tbody>
        </table>
      </div>
      </>}
    </div>
  );
}



// ==================== ACCOUNTS PAYABLE PAGE ====================
interface AccountsPayable {
  id?: string;
  supplier_id: string;
  supplier_name: string;
  purchase_order_id?: string;
  purchase_doc_number?: string;
  invoice_no: string;
  invoice_date: string;
  due_date: string;
  total_amount: number;
  paid_amount: number;
  balance: number;
  status: string;
  notes: string;
  created_at?: string;
}

interface PaymentOutRecord {
  id?: string;
  ap_id: string;
  payment_date: string;
  payment_amount: number;
  payment_method: string;
  check_no: string;
  check_date: string;
  bank_name: string;
  notes: string;
  created_by: string;
  created_at?: string;
}

const AP_STATUSES = [
  { value: 'unpaid', label: '未付' },
  { value: 'partial', label: '部分付' },
  { value: 'paid', label: '已付' },
  { value: 'overdue', label: '逾期' },
];

export function AccountsPayablePage() {
  const [list, setList] = useState<AccountsPayable[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [editing, setEditing] = useState<AccountsPayable | null>(null);
  const [selectedAP, setSelectedAP] = useState<AccountsPayable | null>(null);
  const [paymentRecords, setPaymentRecords] = useState<PaymentOutRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [supplierFilter, setSupplierFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [suppliers, setSuppliers] = useState<{id: string; code: string; short_name: string}[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<{id: string; doc_number: string; supplier_id: string; supplier_name: string; total_amount: number}[]>([]);
  // 匯入相關狀態
  const [showImportAP, setShowImportAP] = useState(false);
  const [importStepAP, setImportStepAP] = useState<'upload' | 'preview'>('upload');
  const [excelDataAP, setExcelDataAP] = useState<Record<string, unknown>[]>([]);
  const [importingAP, setImportingAP] = useState(false);
  const fileInputRefAP = useRef<HTMLInputElement>(null);

  const emptyAP: AccountsPayable = {
    supplier_id: '', supplier_name: '', purchase_doc_number: '', invoice_no: '',
    invoice_date: new Date().toISOString().split('T')[0],
    due_date: '', total_amount: 0, paid_amount: 0, balance: 0, status: 'unpaid', notes: ''
  };
  const [form, setForm] = useState<AccountsPayable>(emptyAP);

  const emptyPayment: PaymentOutRecord = {
    ap_id: '', payment_date: new Date().toISOString().split('T')[0],
    payment_amount: 0, payment_method: '現金', check_no: '', check_date: '', bank_name: '', notes: '', created_by: ''
  };
  const [paymentForm, setPaymentForm] = useState<PaymentOutRecord>(emptyPayment);

  const thBg = 'bg-blue-600 text-white';
  const thStyle = 'px-3 py-2 text-left text-sm font-medium';

  useEffect(() => { load(); loadSuppliers(); loadPurchaseOrders(); }, [statusFilter, supplierFilter, dateFrom, dateTo]);

  const loadSuppliers = async () => {
    const { data } = await supabase.from('suppliers').select('id, code, short_name').order('code');
    setSuppliers(data || []);
  };

  const loadPurchaseOrders = async () => {
    const { data: orders } = await supabase.from('purchase_orders').select('id, doc_number, supplier_id, total_amount').order('order_date', { ascending: false });
    const { data: allSuppliers } = await supabase.from('suppliers').select('code, short_name');
    const supplierMap = new Map((allSuppliers || []).map((s: any) => [s.code, s.short_name]));
    const enriched = (orders || []).map((po: any) => ({
      id: po.id,
      doc_number: po.doc_number,
      supplier_id: po.supplier_id,
      supplier_name: supplierMap.get(po.supplier_id) || po.supplier_id || '',
      total_amount: po.total_amount
    }));
    setPurchaseOrders(enriched);
  };

  // Excel匯入處理
  const handleFileUploadAP = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const XLSX = await import('xlsx');
    const data = await file.arrayBuffer();
    const wb = XLSX.read(data);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws) as Record<string, unknown>[];
    setExcelDataAP(rows); setImportStepAP('preview');
  };
  const resetImportAP = () => { setShowImportAP(false); setImportStepAP('upload'); setExcelDataAP([]); if (fileInputRefAP.current) fileInputRefAP.current.value = ''; };
  const executeImportAP = async () => {
    setImportingAP(true);
    const BATCH_SIZE = 50;
    const total = excelDataAP.length;
    try {
      for (let i = 0; i < total; i += BATCH_SIZE) {
        const batch = excelDataAP.slice(i, i + BATCH_SIZE);
        const docs = batch.map(row => {
          const totalAmt = parseFloat(String(row['應付金額'] || row['total_amount'] || 0));
          const paidAmt = parseFloat(String(row['已付金額'] || row['paid_amount'] || 0));
          return {
            supplier_id: String(row['供應商代碼'] || row['supplier_id'] || ''),
            supplier_name: String(row['供應商名稱'] || row['supplier_name'] || ''),
            purchase_doc_number: String(row['進貨單號'] || row['purchase_doc_number'] || ''),
            invoice_no: String(row['發票號碼'] || row['invoice_no'] || ''),
            invoice_date: String(row['發票日期'] || row['invoice_date'] || new Date().toISOString().split('T')[0]),
            due_date: String(row['到期日'] || row['due_date'] || ''),
            total_amount: totalAmt,
            paid_amount: paidAmt,
            balance: totalAmt - paidAmt,
            status: paidAmt >= totalAmt ? 'paid' : paidAmt > 0 ? 'partial' : 'unpaid',
            notes: String(row['備註'] || row['notes'] || '')
          };
        }).filter(d => d.supplier_id && d.total_amount > 0);
        if (docs.length > 0) await supabase.from('accounts_payable').insert(docs);
      }
      alert(`成功匯入 ${total} 筆應付帳款`);
      resetImportAP(); load();
    } catch (err) { alert('匯入失敗: ' + (err instanceof Error ? err.message : '')); }
    finally { setImportingAP(false); }
  };

  const load = async () => {
    let q = supabase.from('accounts_payable').select('*').order('invoice_date', { ascending: false });
    if (statusFilter !== 'all') q = q.eq('status', statusFilter);
    if (supplierFilter) q = q.eq('supplier_id', supplierFilter);
    if (dateFrom) q = q.gte('invoice_date', dateFrom);
    if (dateTo) q = q.lte('invoice_date', dateTo);
    const { data } = await q;
    
    const today = new Date().toISOString().split('T')[0];
    const updated = (data || []).map(ap => {
      if (ap.balance > 0 && ap.due_date && ap.due_date < today && ap.status !== 'overdue') {
        supabase.from('accounts_payable').update({ status: 'overdue' }).eq('id', ap.id);
        return { ...ap, status: 'overdue' };
      }
      return ap;
    });
    setList(updated);
  };

  const loadPayments = async (apId: string) => {
    const { data } = await supabase.from('payment_out_records').select('*').eq('ap_id', apId).order('payment_date', { ascending: false });
    setPaymentRecords(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const balance = form.total_amount - form.paid_amount;
      let status = 'unpaid';
      if (form.paid_amount >= form.total_amount) status = 'paid';
      else if (form.paid_amount > 0) status = 'partial';
      else if (form.due_date && form.due_date < new Date().toISOString().split('T')[0]) status = 'overdue';
      
      const saveData = { ...form, balance, status };
      if (editing?.id) {
        await supabase.from('accounts_payable').update(saveData).eq('id', editing.id);
      } else {
        await supabase.from('accounts_payable').insert(saveData);
      }
      setShowForm(false); setForm(emptyAP); setEditing(null); load();
    } finally { setLoading(false); }
  };

  const handleEdit = (ap: AccountsPayable) => { setForm(ap); setEditing(ap); setShowForm(true); };
  
  const handleDelete = async (id: string) => {
    if (!confirm('確定刪除此應付帳款？相關付款記錄也會一併刪除。')) return;
    await supabase.from('accounts_payable').delete().eq('id', id);
    load();
  };

  const openPaymentDialog = async (ap: AccountsPayable) => {
    setSelectedAP(ap);
    setPaymentForm({ ...emptyPayment, ap_id: ap.id!, payment_amount: ap.balance });
    await loadPayments(ap.id!);
    setShowPayment(true);
  };

  const handlePaymentSubmit = async () => {
    if (!selectedAP) return;
    setLoading(true);
    try {
      await supabase.from('payment_out_records').insert(paymentForm);
      
      const newPaid = selectedAP.paid_amount + paymentForm.payment_amount;
      const newBalance = selectedAP.total_amount - newPaid;
      let newStatus = 'partial';
      if (newBalance <= 0) newStatus = 'paid';
      else if (newPaid === 0) newStatus = 'unpaid';
      
      await supabase.from('accounts_payable').update({
        paid_amount: newPaid, balance: newBalance, status: newStatus, updated_at: new Date().toISOString()
      }).eq('id', selectedAP.id);
      
      setShowPayment(false);
      setSelectedAP(null);
      setPaymentForm(emptyPayment);
      load();
    } finally { setLoading(false); }
  };

  const selectPurchaseOrder = (docNumber: string) => {
    if (!docNumber) return;
    const po = purchaseOrders.find(p => p.doc_number === docNumber);
    if (po) {
      const supplier = suppliers.find(s => s.code === po.supplier_id);
      const supplierName = po.supplier_name || supplier?.short_name || '';
      // 使用函數式更新避免 stale closure
      setForm(prev => ({
        ...prev,
        purchase_doc_number: po.doc_number,
        purchase_order_id: po.id,
        supplier_id: po.supplier_id || '',
        supplier_name: supplierName,
        total_amount: po.total_amount || 0,
        balance: po.total_amount || 0
      }));
    }
  };

  const selectSupplier = (supplierId: string) => {
    const supplier = suppliers.find(s => s.code === supplierId);
    setForm({ ...form, supplier_id: supplierId, supplier_name: supplier?.short_name || '' });
  };

  const totalPayable = list.reduce((s, a) => s + (a.total_amount || 0), 0);
  const totalPaid = list.reduce((s, a) => s + (a.paid_amount || 0), 0);
  const totalBalance = list.reduce((s, a) => s + (a.balance || 0), 0);
  const overdueCount = list.filter(a => a.status === 'overdue').length;

  const filtered = list.filter(ap => 
    (ap.invoice_no || '').includes(search) || 
    (ap.supplier_name || '').includes(search) ||
    (ap.purchase_doc_number || '').includes(search)
  );

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      'unpaid': 'bg-gray-100 text-gray-800',
      'partial': 'bg-yellow-100 text-yellow-800',
      'paid': 'bg-green-100 text-green-800',
      'overdue': 'bg-red-100 text-red-800',
    };
    const labels: Record<string, string> = { 'unpaid': '未付', 'partial': '部分付', 'paid': '已付', 'overdue': '逾期' };
    return <span className={`px-2 py-1 rounded text-xs ${styles[status] || 'bg-gray-100'}`}>{labels[status] || status}</span>;
  };

  // Import Dialog
  if (showImportAP) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">從 Excel 匯入應付帳款</h2><button onClick={resetImportAP} className="text-gray-500">✕</button></div>
      {importStepAP === 'upload' && <div className="border-2 border-dashed rounded-lg p-12 text-center"><input type="file" ref={fileInputRefAP} accept=".xlsx,.xls" onChange={handleFileUploadAP} className="hidden" /><button onClick={() => fileInputRefAP.current?.click()} className="bg-blue-600 text-white px-6 py-3 rounded-lg">選擇 Excel 檔案</button><p className="text-gray-500 mt-4">支援欄位：供應商代碼、供應商名稱、進貨單號、發票號碼、發票日期、到期日、應付金額、已付金額、備註</p></div>}
      {importStepAP === 'preview' && <div>
        <p className="text-gray-600 mb-4">預覽 {excelDataAP.length} 筆資料</p>
        <div className="overflow-x-auto max-h-64 border rounded mb-6"><table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0"><tr><th className="px-2 py-1">供應商</th><th className="px-2 py-1">發票號碼</th><th className="px-2 py-1">發票日期</th><th className="px-2 py-1">應付金額</th><th className="px-2 py-1">已付金額</th></tr></thead><tbody>{excelDataAP.slice(0, 10).map((r, i) => <tr key={i} className="border-t"><td className="px-2 py-1">{String(r['供應商名稱'] || r['supplier_name'] || '')}</td><td className="px-2 py-1">{String(r['發票號碼'] || r['invoice_no'] || '')}</td><td className="px-2 py-1">{String(r['發票日期'] || r['invoice_date'] || '')}</td><td className="px-2 py-1">{String(r['應付金額'] || r['total_amount'] || '')}</td><td className="px-2 py-1">{String(r['已付金額'] || r['paid_amount'] || 0)}</td></tr>)}</tbody></table></div>
        <div className="flex gap-4"><button onClick={() => setImportStepAP('upload')} className="px-4 py-2 border rounded">上一步</button><button onClick={executeImportAP} disabled={importingAP} className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50">{importingAP ? '匯入中...' : '確認匯入'}</button></div>
      </div>}
    </div></div>
  );

  if (showPayment && selectedAP) return (
    <div className="p-6"><div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6">
        <h2 className="text-xl font-bold">付款作業 - {selectedAP.invoice_no || selectedAP.purchase_doc_number}</h2>
        <button onClick={() => setShowPayment(false)} className="text-gray-500 text-2xl">&times;</button>
      </div>
      
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-4 gap-4 text-sm">
          <div><span className="text-gray-500">供應商：</span>{selectedAP.supplier_name}</div>
          <div><span className="text-gray-500">應付金額：</span><span className="font-semibold">${selectedAP.total_amount.toLocaleString()}</span></div>
          <div><span className="text-gray-500">已付金額：</span><span className="text-green-600 font-semibold">${selectedAP.paid_amount.toLocaleString()}</span></div>
          <div><span className="text-gray-500">待付餘額：</span><span className="text-red-600 font-semibold">${selectedAP.balance.toLocaleString()}</span></div>
        </div>
      </div>

      <div className="border rounded-lg p-4 mb-6">
        <h3 className="font-semibold mb-4">新增付款</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">付款日期</label>
            <input type="date" value={paymentForm.payment_date} onChange={e => setPaymentForm({...paymentForm, payment_date: e.target.value})} className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">付款金額</label>
            <input type="number" value={paymentForm.payment_amount} onChange={e => setPaymentForm({...paymentForm, payment_amount: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">付款方式</label>
            <select value={paymentForm.payment_method} onChange={e => setPaymentForm({...paymentForm, payment_method: e.target.value})} className="w-full border rounded px-3 py-2">
              {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          {paymentForm.payment_method === '票據' && <>
            <div>
              <label className="block text-sm font-medium mb-1">票據號碼</label>
              <input type="text" value={paymentForm.check_no} onChange={e => setPaymentForm({...paymentForm, check_no: e.target.value})} className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">票據日期</label>
              <input type="date" value={paymentForm.check_date} onChange={e => setPaymentForm({...paymentForm, check_date: e.target.value})} className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">銀行名稱</label>
              <input type="text" value={paymentForm.bank_name} onChange={e => setPaymentForm({...paymentForm, bank_name: e.target.value})} className="w-full border rounded px-3 py-2" />
            </div>
          </>}
          <div className="col-span-3">
            <label className="block text-sm font-medium mb-1">備註</label>
            <input type="text" value={paymentForm.notes} onChange={e => setPaymentForm({...paymentForm, notes: e.target.value})} className="w-full border rounded px-3 py-2" />
          </div>
        </div>
        <div className="flex justify-end mt-4">
          <button onClick={handlePaymentSubmit} disabled={loading || paymentForm.payment_amount <= 0} className="px-6 py-2 bg-blue-600 text-white rounded disabled:opacity-50">
            {loading ? '處理中...' : '確認付款'}
          </button>
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-3">付款記錄</h3>
        <div className="border rounded overflow-hidden">
          <table className="w-full text-sm">
            <thead className={thBg}><tr>
              <th className={thStyle}>付款日期</th>
              <th className={thStyle}>金額</th>
              <th className={thStyle}>方式</th>
              <th className={thStyle}>票據號碼</th>
              <th className={thStyle}>銀行</th>
              <th className={thStyle}>備註</th>
            </tr></thead>
            <tbody>
              {paymentRecords.map(pr => (
                <tr key={pr.id} className="border-t">
                  <td className="px-3 py-2">{pr.payment_date}</td>
                  <td className="px-3 py-2 text-right font-semibold">${pr.payment_amount.toLocaleString()}</td>
                  <td className="px-3 py-2">{pr.payment_method}</td>
                  <td className="px-3 py-2">{pr.check_no || '-'}</td>
                  <td className="px-3 py-2">{pr.bank_name || '-'}</td>
                  <td className="px-3 py-2">{pr.notes || '-'}</td>
                </tr>
              ))}
              {paymentRecords.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">尚無付款記錄</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div></div>
  );

  if (showForm) return (
    <div className="p-6"><div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯應付帳款' : '新增應付帳款'}</h2>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">從進貨單帶入</label>
          <select value={form.purchase_doc_number || ''} onChange={e => selectPurchaseOrder(e.target.value)} className="w-full border rounded px-3 py-2">
            <option value="">-- 選擇進貨單 --</option>
            {purchaseOrders.map(po => <option key={po.id} value={po.doc_number}>{po.doc_number} - {po.supplier_name || po.supplier_id}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">供應商 *</label>
          <select value={form.supplier_id} onChange={e => selectSupplier(e.target.value)} className="w-full border rounded px-3 py-2">
            <option value="">-- 選擇供應商 --</option>
            {suppliers.map(s => <option key={s.id} value={s.code}>{s.code} - {s.short_name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">發票號碼</label>
          <input type="text" value={form.invoice_no} onChange={e => setForm({...form, invoice_no: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">發票日期</label>
          <input type="date" value={form.invoice_date} onChange={e => setForm({...form, invoice_date: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">到期日</label>
          <input type="date" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">應付金額 *</label>
          <input type="number" value={form.total_amount} onChange={e => setForm({...form, total_amount: parseFloat(e.target.value) || 0, balance: (parseFloat(e.target.value) || 0) - form.paid_amount})} className="w-full border rounded px-3 py-2" />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium mb-1">備註</label>
          <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} />
        </div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyAP); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading || !form.supplier_id || form.total_amount <= 0} className="px-6 py-2 bg-blue-600 text-white rounded disabled:opacity-50">
          {loading ? '儲存中...' : '儲存'}
        </button>
      </div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">應付帳款表</h1>
        <div className="flex gap-3">
          <button onClick={() => setShowImportAP(true)} className="bg-teal-600 text-white px-4 py-2 rounded-lg">從Excel匯入</button>
          <button onClick={() => { setForm(emptyAP); setEditing(null); setShowForm(true); }} className="bg-blue-600 text-white px-4 py-2 rounded-lg">+ 新增應付帳款</button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">總應付</div>
          <div className="text-2xl font-bold text-gray-800">${totalPayable.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">已付款</div>
          <div className="text-2xl font-bold text-green-600">${totalPaid.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">待付餘額</div>
          <div className="text-2xl font-bold text-blue-600">${totalBalance.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">逾期筆數</div>
          <div className="text-2xl font-bold text-red-600">{overdueCount} 筆</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mb-4">
        <input placeholder="搜尋發票/供應商/進貨單..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <select value={supplierFilter} onChange={e => setSupplierFilter(e.target.value)} className="border rounded px-3 py-2">
          <option value="">全部供應商</option>
          {suppliers.map(s => <option key={s.id} value={s.code}>{s.short_name}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded px-3 py-2">
          <option value="all">全部狀態</option>
          {AP_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">發票日期:</span>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border rounded px-3 py-2" />
          <span>~</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border rounded px-3 py-2" />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className={thBg}><tr>
            <th className={thStyle}>發票號碼</th>
            <th className={thStyle}>進貨單</th>
            <th className={thStyle}>供應商</th>
            <th className={thStyle}>發票日期</th>
            <th className={thStyle}>到期日</th>
            <th className={thStyle}>應付金額</th>
            <th className={thStyle}>已付金額</th>
            <th className={thStyle}>餘額</th>
            <th className={thStyle}>狀態</th>
            <th className={`${thStyle} text-center`}>操作</th>
          </tr></thead>
          <tbody>
            {filtered.map(ap => (
              <tr key={ap.id} className="border-t hover:bg-gray-50">
                <td className="px-3 py-2 font-medium">{ap.invoice_no || '-'}</td>
                <td className="px-3 py-2">{ap.purchase_doc_number || '-'}</td>
                <td className="px-3 py-2">{ap.supplier_name}</td>
                <td className="px-3 py-2">{ap.invoice_date}</td>
                <td className="px-3 py-2">{ap.due_date || '-'}</td>
                <td className="px-3 py-2 text-right">${ap.total_amount.toLocaleString()}</td>
                <td className="px-3 py-2 text-right text-green-600">${ap.paid_amount.toLocaleString()}</td>
                <td className="px-3 py-2 text-right text-red-600 font-semibold">${ap.balance.toLocaleString()}</td>
                <td className="px-3 py-2">{getStatusBadge(ap.status)}</td>
                <td className="px-3 py-2 text-center space-x-2">
                  {ap.status !== 'paid' && <button onClick={() => openPaymentDialog(ap)} className="text-blue-600 hover:underline">付款</button>}
                  <button onClick={() => handleEdit(ap)} className="text-emerald-600 hover:underline">編輯</button>
                  <button onClick={() => handleDelete(ap.id!)} className="text-red-600 hover:underline">刪除</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={10} className="px-4 py-8 text-center text-gray-500">尚無應付帳款資料</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}



// ==================== ACCOUNTING SUBJECTS ====================
interface AccountingSubject {
  id?: string;
  code: string;
  name: string;
  classification?: string;
  category?: string;
  description?: string;
  is_active: boolean;
}

const INVOICEABLE_OPTIONS = ['是', '否', '手動判斷'];

// Reusable Select Component
export function AccountingSubjectSelect({ value, onChange, placeholder = '請選擇會計科目', className = '' }: {
  value: string; onChange: (val: string) => void; placeholder?: string; className?: string;
}) {
  const [list, setList] = useState<AccountingSubject[]>([]);
  useEffect(() => {
    supabase.from('accounting_subjects').select('*').eq('is_active', true).order('code').then(({ data }) => setList(data || []));
  }, []);
  return (
    <select value={value} onChange={e => onChange(e.target.value)} className={`border rounded px-3 py-2 ${className}`}>
      <option value="">{placeholder}</option>
      {list.map(s => <option key={s.id} value={s.code}>{s.code} - {s.name}</option>)}
    </select>
  );
}

const CLASSIFICATIONS = ['資產', '負債', '淨值', '收入', '支出'];
const CATEGORIES_MAP: Record<string, string[]> = {
  '資產': ['流動資產', '非流動資產'],
  '負債': ['流動負債', '非流動負債'],
  '淨值': ['業主權益', '保留盈餘'],
  '收入': ['營業收入', '營業外收入'],
  '支出': ['營業成本', '營業費用', '營業外支出']
};

export function AccountingSubjectsPage() {
  const [list, setList] = useState<AccountingSubject[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AccountingSubject | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 50;
  const [showImport, setShowImport] = useState(false);
  const [importData, setImportData] = useState<Record<string, unknown>[]>([]);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const emptySubject: AccountingSubject = {
    code: '', name: '', classification: '', category: '', description: '', is_active: true
  };
  const [form, setForm] = useState<AccountingSubject>(emptySubject);

  const thBg = 'bg-indigo-600 text-white';
  const thStyle = 'px-3 py-2 text-left text-sm font-medium';

  useEffect(() => { load(); }, [classFilter, currentPage]);

  const load = async () => {
    const from = (currentPage - 1) * pageSize;
    const to = from + pageSize - 1;
    let q = supabase.from('accounting_subjects').select('*', { count: 'exact' }).order('code').range(from, to);
    if (classFilter !== 'all') q = q.eq('classification', classFilter);
    const { data, count } = await q;
    setList(data || []);
    setTotal(count || 0);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) {
        await supabase.from('accounting_subjects').update({ ...form, updated_at: new Date().toISOString() }).eq('id', editing.id);
      } else {
        await supabase.from('accounting_subjects').insert(form);
      }
      setShowForm(false); setForm(emptySubject); setEditing(null); load();
    } catch (err) {
      alert('儲存失敗: ' + (err instanceof Error ? err.message : ''));
    } finally { setLoading(false); }
  };

  const handleEdit = (s: AccountingSubject) => { setForm(s); setEditing(s); setShowForm(true); };
  
  const handleDelete = async (id: string) => {
    if (!confirm('確定刪除此會計科目？')) return;
    await supabase.from('accounting_subjects').delete().eq('id', id);
    load();
  };

  const handleToggleActive = async (s: AccountingSubject) => {
    await supabase.from('accounting_subjects').update({ is_active: !s.is_active }).eq('id', s.id);
    load();
  };

  // CSV Import
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      const lines = text.split('\n').filter(l => l.trim());
      if (lines.length < 2) { alert('CSV檔案格式錯誤'); return; }
      
      const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
      const data: Record<string, unknown>[] = [];
      
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
        const row: Record<string, unknown> = {};
        headers.forEach((h, idx) => { row[h] = values[idx] || ''; });
        data.push(row);
      }
      
      setImportData(data);
      setShowImport(true);
    };
    reader.readAsText(file, 'UTF-8');
  };

  const executeImport = async () => {
    setImporting(true);
    try {
      let cnt = 0;
      for (const row of importData) {
        const rec: Partial<AccountingSubject> = {
          classification: String(row['會計項目分類'] || row['classification'] || '').trim(),
          category: String(row['會計項目類別'] || row['category'] || '').trim(),
          code: String(row['會計項目代碼'] || row['code'] || '').trim(),
          name: String(row['會計項目名稱'] || row['name'] || '').trim(),
          description: String(row['說明'] || row['description'] || '').trim(),
          is_active: true
        };
        if (rec.code && rec.name) {
          await supabase.from('accounting_subjects').upsert(rec, { onConflict: 'code' });
          cnt++;
        }
      }
      alert(`成功匯入 ${cnt} 筆會計科目`);
      setShowImport(false); setImportData([]); 
      if (fileInputRef.current) fileInputRef.current.value = '';
      load();
    } catch (err) {
      alert('匯入失敗: ' + (err instanceof Error ? err.message : ''));
    } finally { setImporting(false); }
  };

  const filtered = list.filter(s => 
    s.code.includes(search) || s.name.includes(search)
  );
  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginatedData = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  
  // 當搜尋條件改變時重置頁碼
  useEffect(() => { setCurrentPage(1); }, [search, classFilter]);

  // Import Preview
  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6">
        <h2 className="text-xl font-bold">CSV 匯入預覽</h2>
        <button onClick={() => { setShowImport(false); setImportData([]); }} className="text-gray-500 text-2xl">&times;</button>
      </div>
      <p className="text-gray-600 mb-4">共 {importData.length} 筆資料，預覽前 10 筆：</p>
      <div className="overflow-x-auto mb-6 border rounded max-h-80">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 sticky top-0"><tr>
            <th className="px-2 py-1 text-left">分類</th>
            <th className="px-2 py-1 text-left">類別</th>
            <th className="px-2 py-1 text-left">代碼</th>
            <th className="px-2 py-1 text-left">名稱</th>
          </tr></thead>
          <tbody>
            {importData.slice(0, 10).map((row, i) => (
              <tr key={i} className="border-t">
                <td className="px-2 py-1">{String(row['會計項目分類'] || row['classification'] || '')}</td>
                <td className="px-2 py-1">{String(row['會計項目類別'] || row['category'] || '')}</td>
                <td className="px-2 py-1">{String(row['會計項目代碼'] || row['code'] || '')}</td>
                <td className="px-2 py-1">{String(row['會計項目名稱'] || row['name'] || '')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex gap-4">
        <button onClick={() => { setShowImport(false); setImportData([]); }} className="px-4 py-2 border rounded">取消</button>
        <button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-50">
          {importing ? '匯入中...' : '確認匯入'}
        </button>
      </div>
    </div></div>
  );

  // Form View
  if (showForm) return (
    <div className="p-6"><div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯會計科目' : '新增會計科目'}</h2>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">分類 *</label>
          <select value={form.classification || ''} onChange={e => setForm({...form, classification: e.target.value, category: ''})} className="w-full border rounded px-3 py-2">
            <option value="">選擇分類</option>
            {CLASSIFICATIONS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">類別 *</label>
          <select value={form.category || ''} onChange={e => setForm({...form, category: e.target.value})} className="w-full border rounded px-3 py-2" disabled={!form.classification}>
            <option value="">選擇類別</option>
            {(CATEGORIES_MAP[form.classification || ''] || []).map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">科目代碼 *</label>
          <input type="text" value={form.code} onChange={e => setForm({...form, code: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">科目名稱 *</label>
          <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div className="flex items-center pt-6">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.is_active} onChange={e => setForm({...form, is_active: e.target.checked})} />
            啟用
          </label>
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium mb-1">說明</label>
          <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} />
        </div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptySubject); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading || !form.code || !form.name} className="px-6 py-2 bg-indigo-600 text-white rounded disabled:opacity-50">
          {loading ? '儲存中...' : '儲存'}
        </button>
      </div>
    </div></div>
  );

  // List View
  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">會計科目表</h1>
        <div className="flex gap-3">
          <label className="bg-blue-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-700">
            CSV 匯入
            <input type="file" ref={fileInputRef} accept=".csv" onChange={handleFileUpload} className="hidden" />
          </label>
          <button onClick={() => setShowForm(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg">+ 新增科目</button>
        </div>
      </div>

      <div className="flex gap-4 mb-4">
        <input placeholder="搜尋代碼/名稱..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <select value={classFilter} onChange={e => setClassFilter(e.target.value)} className="border rounded px-3 py-2">
          <option value="all">全部分類</option>
          {CLASSIFICATIONS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className={thBg}><tr>
            <th className={thStyle}>分類</th>
            <th className={thStyle}>類別</th>
            <th className={thStyle}>代碼</th>
            <th className={thStyle}>名稱</th>
            <th className={thStyle}>說明</th>
            <th className={thStyle}>狀態</th>
            <th className={`${thStyle} text-center`}>操作</th>
          </tr></thead>
          <tbody>
            {filtered.map(s => (
              <tr key={s.id} className="border-t hover:bg-gray-50">
                <td className="px-3 py-2">
                  <span className="px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">{s.classification || '-'}</span>
                </td>
                <td className="px-3 py-2">{s.category || '-'}</td>
                <td className="px-3 py-2 font-medium">{s.code}</td>
                <td className="px-3 py-2">{s.name}</td>
                <td className="px-3 py-2 text-gray-500 text-sm">{s.description || '-'}</td>
                <td className="px-3 py-2">
                  <span className={`px-2 py-1 rounded text-xs ${s.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                    {s.is_active ? '啟用' : '停用'}
                  </span>
                </td>
                <td className="px-3 py-2 text-center space-x-2">
                  <button onClick={() => handleEdit(s)} className="text-indigo-600 hover:underline">編輯</button>
                  <button onClick={() => handleToggleActive(s)} className="text-yellow-600 hover:underline">{s.is_active ? '停用' : '啟用'}</button>
                  <button onClick={() => handleDelete(s.id!)} className="text-red-600 hover:underline">刪除</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">尚無會計科目資料</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center mt-4">
        <span className="text-sm text-gray-600">總共 {total} 筆資料</span>
        <div className="flex gap-2">
          <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-3 py-1 border rounded disabled:opacity-50">上一頁</button>
          <span className="px-3 py-1">第 {currentPage} / {Math.ceil(total / pageSize) || 1} 頁</span>
          <button onClick={() => setCurrentPage(p => Math.min(Math.ceil(total / pageSize), p + 1))} disabled={currentPage * pageSize >= total} className="px-3 py-1 border rounded disabled:opacity-50">下一頁</button>
        </div>
      </div>
    </div>
  );
}


// ==================== PAYMENT METHODS PAGE ====================
interface PaymentMethod {
  id?: string;
  code: string;
  name: string;
  type: string;
  category: string;
  accounting_subject_id: string;
  bank_name: string;
  bank_account: string;
  fee_rate: number;
  is_prepayment: boolean;
  is_active: boolean;
  notes: string;
}

export function PaymentMethodsPage() {
  const [list, setList] = useState<PaymentMethod[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PaymentMethod | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [subjects, setSubjects] = useState<{id: string; code: string; name: string}[]>([]);

  const emptyDoc: PaymentMethod = { code: '', name: '', type: '通用', category: '現金', accounting_subject_id: '', bank_name: '', bank_account: '', fee_rate: 0, is_prepayment: false, is_active: true, notes: '' };
  const [form, setForm] = useState<PaymentMethod>(emptyDoc);

  const TYPES = ['收款', '付款', '通用'];
  const CATEGORIES = ['現金', '匯款', '信用卡', '折讓', '訂金', '預收', '預付'];

  useEffect(() => { load(); loadSubjects(); }, [typeFilter]);
  
  const load = async () => {
    let q = supabase.from('payment_methods').select('*, accounting_subjects(code, name)').order('code');
    if (typeFilter) q = q.eq('type', typeFilter);
    const { data } = await q;
    setList(data || []);
  };

  const loadSubjects = async () => {
    const { data } = await supabase.from('accounting_subjects').select('id, code, name').order('code');
    setSubjects(data || []);
  };

  const handleSubmit = async () => {
    if (!form.code || !form.name) { alert('請填寫代碼和名稱'); return; }
    setLoading(true);
    try {
      if (editing) {
        await supabase.from('payment_methods').update(form).eq('id', editing.id);
      } else {
        await supabase.from('payment_methods').insert(form);
      }
      setShowForm(false); setForm(emptyDoc); setEditing(null); load();
    } finally { setLoading(false); }
  };

  const handleEdit = (item: PaymentMethod) => { setForm(item); setEditing(item); setShowForm(true); };
  const handleDelete = async (id: string) => { if (!confirm('確定刪除？')) return; await supabase.from('payment_methods').delete().eq('id', id); load(); };

  const filtered = list.filter(d => d.code.includes(search) || d.name.includes(search));

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const XLSX = await import('xlsx');
    const data = await file.arrayBuffer();
    const wb = XLSX.read(data);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws) as Record<string, unknown>[];
    setExcelData(rows); setImportStep('preview');
  };
  const resetImport = () => { setShowImport(false); setImportStep('upload'); setExcelData([]); if (fileInputRef.current) fileInputRef.current.value = ''; };
  const executeImport = async () => {
    setImporting(true);
    try {
      for (const row of excelData) {
        const doc: Partial<PaymentMethod> = {
          code: String(row['代碼'] || row['code'] || ''),
          name: String(row['名稱'] || row['name'] || ''),
          type: String(row['類型'] || row['type'] || '通用'),
          category: String(row['類別'] || row['category'] || '現金'),
          bank_name: String(row['銀行名稱'] || ''),
          bank_account: String(row['銀行帳號'] || ''),
          fee_rate: parseFloat(String(row['手續費率'] || 0)),
          is_prepayment: String(row['是否預收付']).toLowerCase() === 'true' || row['是否預收付'] === '是',
          is_active: true,
          notes: String(row['備註'] || '')
        };
        if (doc.code && doc.name) await supabase.from('payment_methods').upsert(doc, { onConflict: 'code' });
      }
      resetImport(); load();
    } finally { setImporting(false); }
  };

  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">從 Excel 匯入收付款方式</h2><button onClick={resetImport} className="text-gray-500">✕</button></div>
      {importStep === 'upload' && <div className="border-2 border-dashed rounded-lg p-12 text-center"><input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" /><button onClick={() => fileInputRef.current?.click()} className="bg-teal-600 text-white px-6 py-3 rounded-lg">選擇 Excel 檔案</button><p className="text-gray-500 mt-4">支援欄位：代碼、名稱、類型、類別、銀行名稱、銀行帳號、手續費率、是否預收付、備註</p></div>}
      {importStep === 'preview' && <div>
        <p className="text-gray-600 mb-4">預覽 {excelData.length} 筆資料</p>
        <div className="overflow-x-auto max-h-64 border rounded mb-6"><table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0"><tr><th className="px-2 py-1">代碼</th><th className="px-2 py-1">名稱</th><th className="px-2 py-1">類型</th><th className="px-2 py-1">類別</th><th className="px-2 py-1">手續費率</th></tr></thead><tbody>{excelData.slice(0, 10).map((r, i) => <tr key={i} className="border-t"><td className="px-2 py-1">{String(r['代碼'] || r['code'] || '')}</td><td className="px-2 py-1">{String(r['名稱'] || r['name'] || '')}</td><td className="px-2 py-1">{String(r['類型'] || '')}</td><td className="px-2 py-1">{String(r['類別'] || '')}</td><td className="px-2 py-1">{String(r['手續費率'] || '')}</td></tr>)}</tbody></table></div>
        <div className="flex gap-4"><button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button><button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button></div>
      </div>}
    </div></div>
  );

  if (showForm) return (
    <div className="p-6"><div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯收付款方式' : '新增收付款方式'}</h2>
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div><label className="block text-sm font-medium mb-1">代碼 *</label><input value={form.code} onChange={e => setForm({...form, code: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">名稱 *</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">類型</label><select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="w-full border rounded px-3 py-2">{TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
        <div><label className="block text-sm font-medium mb-1">類別</label><select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full border rounded px-3 py-2">{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
        <div><label className="block text-sm font-medium mb-1">對應會計科目</label><AccountingSubjectSelect value={form.accounting_subject_id} onChange={v => setForm({...form, accounting_subject_id: v})} className="w-full" /></div>
        <div><label className="block text-sm font-medium mb-1">手續費率 %</label><input type="number" step="0.01" value={form.fee_rate} onChange={e => setForm({...form, fee_rate: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">銀行名稱</label><input value={form.bank_name} onChange={e => setForm({...form, bank_name: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">銀行帳號</label><input value={form.bank_account} onChange={e => setForm({...form, bank_account: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div className="flex items-center gap-4 pt-6"><label className="flex items-center gap-2"><input type="checkbox" checked={form.is_prepayment} onChange={e => setForm({...form, is_prepayment: e.target.checked})} />是否預收付款</label></div>
        <div className="flex items-center gap-4 pt-6"><label className="flex items-center gap-2"><input type="checkbox" checked={form.is_active} onChange={e => setForm({...form, is_active: e.target.checked})} />啟用</label></div>
        <div className="col-span-2"><label className="block text-sm font-medium mb-1">備註</label><input value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
      </div>
      <div className="flex gap-4 justify-end pt-4 border-t"><button onClick={() => { setShowForm(false); setForm(emptyDoc); setEditing(null); }} className="px-6 py-2 border rounded">取消</button><button onClick={handleSubmit} disabled={loading} className="px-6 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button></div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">收付款方式表</h1>
        <div className="flex gap-3"><button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">從Excel匯入</button><button onClick={() => { setForm(emptyDoc); setEditing(null); setShowForm(true); }} className="bg-teal-600 text-white px-4 py-2 rounded-lg">+ 新增</button></div>
      </div>
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 text-sm">
        <p className="font-medium text-blue-800 mb-2">欄位說明：</p>
        <ul className="text-blue-700 space-y-1">
          <li><span className="font-medium">代碼：</span>自訂的簡短識別碼，如 CASH、BANK</li>
          <li><span className="font-medium">名稱：</span>顯示名稱，如 現金、銀行匯款</li>
          <li><span className="font-medium">類型說明：</span>收款（僅用於銷貨收款）、付款（僅用於進貨付款）、通用（收款和付款都可使用）</li>
        </ul>
      </div>
      <div className="flex gap-4 mb-4">
        <input placeholder="搜尋代碼/名稱..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="border rounded px-3 py-2"><option value="">全部類型</option>{TYPES.map(t => <option key={t}>{t}</option>)}</select>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr>
          <th className={thStyle}>代碼</th><th className={thStyle}>名稱</th><th className={thStyle}>類型</th><th className={thStyle}>會計科目</th><th className={thStyle}>手續費率</th><th className={thStyle}>預收付</th><th className={thStyle}>狀態</th><th className={`${thStyle} text-center`}>操作</th>
        </tr></thead><tbody>{filtered.map(d => (<tr key={d.id} className="border-t hover:bg-gray-50">
          <td className="px-3 py-2 font-medium">{d.code}</td>
          <td className="px-3 py-2">{d.name}</td>
          <td className="px-3 py-2">{d.type}</td>
          <td className="px-3 py-2">{(d as any).accounting_subjects?.name || '-'}</td>
          <td className="px-3 py-2 text-right">{d.fee_rate}%</td>
          <td className="px-3 py-2 text-center">{d.is_prepayment ? '是' : '否'}</td>
          <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${d.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100'}`}>{d.is_active ? '啟用' : '停用'}</span></td>
          <td className="px-3 py-2 text-center space-x-2"><button onClick={() => handleEdit(d)} className="text-blue-600 hover:underline">編輯</button><button onClick={() => handleDelete(d.id!)} className="text-red-600 hover:underline">刪除</button></td>
        </tr>))}
        {filtered.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚無資料</td></tr>}</tbody></table>
      </div>
    </div>
  );
}


// ==================== MEMBERS PAGE ====================
interface Member {
  id?: string;
  store: string;
  member_no: string;
  name: string;
  english_name: string;
  id_number: string;
  gender: string;
  invoice_title: string;
  job_title: string;
  tax_id: string;
  postal_code: string;
  address: string;
  shipping_address: string;
  phone: string;
  company_phone: string;
  fax: string;
  mobile: string;
  email: string;
  website: string;
  is_active: boolean;
  birthday: string;
  notes: string;
  member_level: string;
  member_type: string;
  nickname: string;
  city: string;
  points: number;
  redeemed_points: number;
  total_consumption: number;
  member_card_no: string;
  stored_value: number;
  rebate_amount: number;
  join_date: string;
  last_transaction_date: string;
  valid_until: string;
  region: string;
}

const MEMBER_LEVELS = ['一般會員', 'VIP', 'VVIP', '金卡', '銀卡', '銅卡'];
const MEMBER_TYPES = ['個人', '企業', '團體'];
const GENDERS = ['男', '女', '其他'];

const MEMBER_IMPORT_FIELDS = [
  { key: 'store', label: '門市' },
  { key: 'member_no', label: '會員編號', required: true },
  { key: 'name', label: '姓名', required: true },
  { key: 'english_name', label: '英文名' },
  { key: 'gender', label: '性別' },
  { key: 'birthday', label: '生日' },
  { key: 'id_number', label: '身分證號' },
  { key: 'postal_code', label: '郵遞區號' },
  { key: 'address', label: '聯絡住址' },
  { key: 'shipping_address', label: '送貨地址' },
  { key: 'phone', label: '連絡電話' },
  { key: 'mobile', label: '行動電話' },
  { key: 'email', label: 'E-Mail' },
  { key: 'member_level', label: '會員等級' },
  { key: 'member_type', label: '會員類型' },
  { key: 'points', label: '紅利點數' },
  { key: 'total_consumption', label: '累計消費' },
  { key: 'stored_value', label: '儲值金額' },
  { key: 'join_date', label: '入會日期' },
  { key: 'notes', label: '備註' },
];

export function MembersPage() {
  const [list, setList] = useState<Member[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [storeFilter, setStoreFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('active');
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [excelColumns, setExcelColumns] = useState<string[]>([]);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stores, setStores] = useState<string[]>([]);

  const emptyMember: Member = {
    store: '', member_no: '', name: '', english_name: '', id_number: '', gender: '',
    invoice_title: '', job_title: '', tax_id: '', postal_code: '', address: '',
    shipping_address: '', phone: '', company_phone: '', fax: '', mobile: '', email: '',
    website: '', is_active: true, birthday: '', notes: '', member_level: '一般會員',
    member_type: '個人', nickname: '', city: '', points: 0, redeemed_points: 0,
    total_consumption: 0, member_card_no: '', stored_value: 0, rebate_amount: 0,
    join_date: new Date().toISOString().split('T')[0], last_transaction_date: '', valid_until: '', region: ''
  };
  const [form, setForm] = useState<Member>(emptyMember);

  useEffect(() => { load(); loadStores(); }, [levelFilter, storeFilter, statusFilter]);

  const load = async () => {
    let q = supabase.from('members').select('*').order('member_no');
    if (levelFilter) q = q.eq('member_level', levelFilter);
    if (storeFilter) q = q.eq('store', storeFilter);
    if (statusFilter !== 'all') q = q.eq('is_active', statusFilter === 'active');
    const { data } = await q;
    setList(data || []);
  };

  const loadStores = async () => {
    const { data } = await supabase.from('members').select('store').not('store', 'is', null);
    const unique = [...new Set((data || []).map(d => d.store).filter(Boolean))];
    setStores(unique as string[]);
  };

  const handleSubmit = async () => {
    if (!form.member_no || !form.name) { alert('請填寫會員編號和姓名'); return; }
    setLoading(true);
    try {
      const payload = { ...form, updated_at: new Date().toISOString() };
      if (editing?.id) {
        await supabase.from('members').update(payload).eq('id', editing.id);
      } else {
        await supabase.from('members').insert(payload);
      }
      setShowForm(false); setForm(emptyMember); setEditing(null); load();
    } catch (err) {
      alert('儲存失敗: ' + (err instanceof Error ? err.message : ''));
    } finally { setLoading(false); }
  };

  const handleEdit = (m: Member) => { setForm(m); setEditing(m); setShowForm(true); };
  const handleDelete = async (id: string) => {
    if (!confirm('確定刪除此會員？')) return;
    await supabase.from('members').delete().eq('id', id); load();
  };

  // Excel import
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const XLSX = await import('xlsx');
    const data = await file.arrayBuffer();
    const wb = XLSX.read(data);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws) as Record<string, unknown>[];
    if (rows.length > 0) {
      const cols = Object.keys(rows[0]);
      setExcelColumns(cols); setExcelData(rows);
      const auto: Record<string, string> = {};
      MEMBER_IMPORT_FIELDS.forEach(f => {
        const m = cols.find(c => c === f.label || c.includes(f.label));
        if (m) auto[f.key] = m;
      });
      setFieldMapping(auto); setImportStep('mapping');
    }
  };

  const parseDate = (val: unknown): string => {
    if (!val) return '';
    if (typeof val === 'number') return new Date((val - 25569) * 86400 * 1000).toISOString().split('T')[0];
    return String(val);
  };

  const executeImport = async () => {
    if (!fieldMapping.member_no || !fieldMapping.name) { alert('請對應「會員編號」和「姓名」'); return; }
    setImporting(true);
    try {
      let cnt = 0;
      for (const row of excelData) {
        const rec: Partial<Member> = {
          store: String(row[fieldMapping.store] || ''),
          member_no: String(row[fieldMapping.member_no] || ''),
          name: String(row[fieldMapping.name] || ''),
          english_name: String(row[fieldMapping.english_name] || ''),
          gender: String(row[fieldMapping.gender] || ''),
          birthday: parseDate(row[fieldMapping.birthday]),
          id_number: String(row[fieldMapping.id_number] || ''),
          postal_code: String(row[fieldMapping.postal_code] || ''),
          address: String(row[fieldMapping.address] || ''),
          shipping_address: String(row[fieldMapping.shipping_address] || ''),
          phone: String(row[fieldMapping.phone] || ''),
          mobile: String(row[fieldMapping.mobile] || ''),
          email: String(row[fieldMapping.email] || ''),
          member_level: String(row[fieldMapping.member_level] || '一般會員'),
          member_type: String(row[fieldMapping.member_type] || '個人'),
          points: parseInt(String(row[fieldMapping.points])) || 0,
          total_consumption: parseFloat(String(row[fieldMapping.total_consumption])) || 0,
          stored_value: parseFloat(String(row[fieldMapping.stored_value])) || 0,
          join_date: parseDate(row[fieldMapping.join_date]),
          notes: String(row[fieldMapping.notes] || ''),
          is_active: true
        };
        if (rec.member_no && rec.name) {
          await supabase.from('members').upsert(rec, { onConflict: 'member_no' });
          cnt++;
        }
      }
      alert(`成功匯入 ${cnt} 筆會員`); resetImport(); load();
    } catch (err) { alert('匯入失敗: ' + (err instanceof Error ? err.message : '')); }
    finally { setImporting(false); }
  };

  const resetImport = () => {
    setShowImport(false); setImportStep('upload'); setExcelData([]); setExcelColumns([]); setFieldMapping({});
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const filtered = list.filter(m =>
    (m.name || '').includes(search) || (m.member_no || '').includes(search) || (m.phone || '').includes(search) || (m.mobile || '').includes(search)
  );

  const thBg = 'bg-purple-600 text-white';
  const thStyle = 'px-3 py-2 text-left text-sm font-medium';

  // Import Dialog
  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">從 Excel 匯入會員</h2><button onClick={resetImport} className="text-gray-500 text-2xl">&times;</button></div>
      <div className="flex items-center mb-8">{['upload', 'mapping', 'preview'].map((s, i) => (
        <div key={s} className="flex items-center"><div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${importStep === s ? 'bg-purple-600 text-white' : 'bg-gray-200'}`}>{i + 1}</div>
        <span className="ml-2 mr-4 text-sm">{s === 'upload' ? '上傳' : s === 'mapping' ? '對應' : '預覽'}</span>{i < 2 && <div className="w-8 h-0.5 bg-gray-300 mr-4" />}</div>
      ))}</div>
      {importStep === 'upload' && <div className="border-2 border-dashed rounded-lg p-12 text-center"><input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" /><button onClick={() => fileInputRef.current?.click()} className="bg-purple-600 text-white px-6 py-2 rounded-lg">選擇檔案</button></div>}
      {importStep === 'mapping' && <div><div className="grid grid-cols-2 gap-3 mb-6 max-h-80 overflow-y-auto">{MEMBER_IMPORT_FIELDS.map(f => (<div key={f.key} className="flex items-center gap-2"><label className="w-24 text-sm">{f.label} {f.required && <span className="text-red-500">*</span>}</label><select value={fieldMapping[f.key] || ''} onChange={e => setFieldMapping({...fieldMapping, [f.key]: e.target.value})} className="flex-1 border rounded px-2 py-1 text-sm"><option value="">--</option>{excelColumns.map(c => <option key={c} value={c}>{c}</option>)}</select></div>))}</div><div className="flex gap-4"><button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button><button onClick={() => setImportStep('preview')} className="px-4 py-2 bg-purple-600 text-white rounded">下一步</button></div></div>}
      {importStep === 'preview' && <div><p className="text-gray-600 mb-4">預覽前 10 筆（共 {excelData.length} 筆）</p><div className="overflow-x-auto mb-4 border rounded max-h-64"><table className="w-full text-sm"><thead className="bg-gray-100"><tr><th className="px-2 py-1">會員編號</th><th className="px-2 py-1">姓名</th><th className="px-2 py-1">電話</th><th className="px-2 py-1">會員等級</th></tr></thead><tbody>{excelData.slice(0, 10).map((r, i) => <tr key={i} className="border-t"><td className="px-2 py-1">{String(r[fieldMapping.member_no] || '')}</td><td className="px-2 py-1">{String(r[fieldMapping.name] || '')}</td><td className="px-2 py-1">{String(r[fieldMapping.phone] || r[fieldMapping.mobile] || '')}</td><td className="px-2 py-1">{String(r[fieldMapping.member_level] || '')}</td></tr>)}</tbody></table></div><div className="flex gap-4"><button onClick={() => setImportStep('mapping')} className="px-4 py-2 border rounded">上一步</button><button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-purple-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button></div></div>}
    </div></div>
  );

  // Form View
  if (showForm) return (
    <div className="p-6"><div className="max-w-5xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯會員' : '新增會員'}</h2>
      <div className="grid grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-1">會員編號 *</label><input value={form.member_no} onChange={e => setForm({...form, member_no: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div><label className="block text-sm font-medium mb-1">門市</label><input value={form.store} onChange={e => setForm({...form, store: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-1">姓名 *</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div><label className="block text-sm font-medium mb-1">暱稱</label><input value={form.nickname} onChange={e => setForm({...form, nickname: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm font-medium mb-1">性別</label><select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})} className="w-full border rounded px-3 py-2"><option value="">--</option>{GENDERS.map(g => <option key={g}>{g}</option>)}</select></div>
            <div><label className="block text-sm font-medium mb-1">生日</label><input type="date" value={form.birthday} onChange={e => setForm({...form, birthday: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div><label className="block text-sm font-medium mb-1">身分證號</label><input value={form.id_number} onChange={e => setForm({...form, id_number: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-1">行動電話</label><input value={form.mobile} onChange={e => setForm({...form, mobile: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div><label className="block text-sm font-medium mb-1">連絡電話</label><input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
          </div>
          <div><label className="block text-sm font-medium mb-1">E-Mail</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm font-medium mb-1">郵遞區號</label><input value={form.postal_code} onChange={e => setForm({...form, postal_code: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div className="col-span-2"><label className="block text-sm font-medium mb-1">城市/區域</label><input value={form.city} onChange={e => setForm({...form, city: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
          </div>
          <div><label className="block text-sm font-medium mb-1">聯絡地址</label><input value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
          <div><label className="block text-sm font-medium mb-1">送貨地址</label><input value={form.shipping_address} onChange={e => setForm({...form, shipping_address: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        </div>
        {/* Right Column */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-1">會員等級</label><select value={form.member_level} onChange={e => setForm({...form, member_level: e.target.value})} className="w-full border rounded px-3 py-2">{MEMBER_LEVELS.map(l => <option key={l}>{l}</option>)}</select></div>
            <div><label className="block text-sm font-medium mb-1">會員類型</label><select value={form.member_type} onChange={e => setForm({...form, member_type: e.target.value})} className="w-full border rounded px-3 py-2">{MEMBER_TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-1">會員卡號</label><input value={form.member_card_no} onChange={e => setForm({...form, member_card_no: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div><label className="block text-sm font-medium mb-1">入會日期</label><input type="date" value={form.join_date} onChange={e => setForm({...form, join_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-1">有效期限</label><input type="date" value={form.valid_until} onChange={e => setForm({...form, valid_until: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div className="flex items-center pt-6"><label className="flex items-center gap-2"><input type="checkbox" checked={form.is_active} onChange={e => setForm({...form, is_active: e.target.checked})} />啟用</label></div>
          </div>
          <div className="bg-purple-50 rounded-lg p-4">
            <h3 className="font-semibold mb-3 text-purple-800">消費資訊</h3>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium mb-1">紅利點數</label><input type="number" value={form.points} onChange={e => setForm({...form, points: parseInt(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
              <div><label className="block text-sm font-medium mb-1">已兌換點數</label><input type="number" value={form.redeemed_points} onChange={e => setForm({...form, redeemed_points: parseInt(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
              <div><label className="block text-sm font-medium mb-1">累計消費</label><input type="number" value={form.total_consumption} onChange={e => setForm({...form, total_consumption: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
              <div><label className="block text-sm font-medium mb-1">儲值金額</label><input type="number" value={form.stored_value} onChange={e => setForm({...form, stored_value: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
              <div><label className="block text-sm font-medium mb-1">回饋金額</label><input type="number" value={form.rebate_amount} onChange={e => setForm({...form, rebate_amount: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
              <div><label className="block text-sm font-medium mb-1">最後交易日</label><input type="date" value={form.last_transaction_date} onChange={e => setForm({...form, last_transaction_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            </div>
          </div>
          <div><label className="block text-sm font-medium mb-1">備註</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={3} /></div>
        </div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyMember); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading || !form.member_no || !form.name} className="px-6 py-2 bg-purple-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  // List View
  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">會員主檔</h1>
        <div className="flex gap-3">
          <button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">從Excel匯入</button>
          <button onClick={() => { setForm(emptyMember); setEditing(null); setShowForm(true); }} className="bg-purple-600 text-white px-4 py-2 rounded-lg">+ 新增會員</button>
        </div>
      </div>
      <div className="flex flex-wrap gap-4 mb-4">
        <input placeholder="搜尋會員編號/姓名/電話..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <select value={levelFilter} onChange={e => setLevelFilter(e.target.value)} className="border rounded px-3 py-2">
          <option value="">全部等級</option>
          {MEMBER_LEVELS.map(l => <option key={l}>{l}</option>)}
        </select>
        <select value={storeFilter} onChange={e => setStoreFilter(e.target.value)} className="border rounded px-3 py-2">
          <option value="">全部門市</option>
          {stores.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')} className="border rounded px-3 py-2">
          <option value="active">啟用</option>
          <option value="inactive">停用</option>
          <option value="all">全部</option>
        </select>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className={thBg}><tr>
            <th className={thStyle}>會員編號</th>
            <th className={thStyle}>姓名</th>
            <th className={thStyle}>行動電話</th>
            <th className={thStyle}>會員等級</th>
            <th className={thStyle}>累計消費</th>
            <th className={thStyle}>紅利點數</th>
            <th className={thStyle}>儲值餘額</th>
            <th className={thStyle}>狀態</th>
            <th className={`${thStyle} text-center`}>操作</th>
          </tr></thead>
          <tbody>
            {filtered.map(m => (
              <tr key={m.id} className="border-t hover:bg-gray-50">
                <td className="px-3 py-2 font-medium">{m.member_no}</td>
                <td className="px-3 py-2">{m.name}</td>
                <td className="px-3 py-2">{m.mobile || m.phone}</td>
                <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${m.member_level === 'VIP' || m.member_level === 'VVIP' ? 'bg-yellow-100 text-yellow-800' : m.member_level === '金卡' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100'}`}>{m.member_level}</span></td>
                <td className="px-3 py-2 text-right">${(m.total_consumption || 0).toLocaleString()}</td>
                <td className="px-3 py-2 text-right text-purple-600 font-medium">{(m.points || 0).toLocaleString()}</td>
                <td className="px-3 py-2 text-right text-green-600">${(m.stored_value || 0).toLocaleString()}</td>
                <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${m.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100'}`}>{m.is_active ? '啟用' : '停用'}</span></td>
                <td className="px-3 py-2 text-center space-x-2">
                  <button onClick={() => handleEdit(m)} className="text-blue-600 hover:underline">編輯</button>
                  <button onClick={() => handleDelete(m.id!)} className="text-red-600 hover:underline">刪除</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">尚無會員資料</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="mt-4 text-sm text-gray-500">共 {filtered.length} 筆會員</div>
    </div>
  );
}


// ==================== CURRENCIES PAGE ====================
interface Currency {
  id?: string;
  code: string;
  name: string;
  symbol: string;
  exchange_rate: number;
  decimal_places: number;
  is_default: boolean;
  is_active: boolean;
  updated_at?: string;
}

export function CurrenciesPage() {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Currency | null>(null);
  const [loading, setLoading] = useState(false);

  const emptyCurrency: Currency = {
    code: '', name: '', symbol: '', exchange_rate: 1.0000, decimal_places: 2, is_default: false, is_active: true
  };
  const [form, setForm] = useState<Currency>(emptyCurrency);

  useEffect(() => { loadCurrencies(); }, []);
  const loadCurrencies = async () => {
    const { data } = await supabase.from('currencies').select('*').order('is_default', { ascending: false });
    setCurrencies(data || []);
  };

  const handleSubmit = async () => {
    if (!form.code || !form.name) { alert('請填寫幣別代碼和名稱'); return; }
    setLoading(true);
    try {
      if (editing?.id) {
        await supabase.from('currencies').update({...form, updated_at: new Date().toISOString()}).eq('id', editing.id);
      } else {
        await supabase.from('currencies').insert(form);
      }
      setShowForm(false); setForm(emptyCurrency); setEditing(null); loadCurrencies();
    } finally { setLoading(false); }
  };

  const handleEdit = (c: Currency) => { setForm(c); setEditing(c); setShowForm(true); };
  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此幣別嗎？')) return;
    await supabase.from('currencies').delete().eq('id', id);
    loadCurrencies();
  };

  const setDefault = async (id: string) => {
    await supabase.from('currencies').update({ is_default: false }).neq('id', id);
    await supabase.from('currencies').update({ is_default: true }).eq('id', id);
    loadCurrencies();
  };

  if (showForm) return (
    <div className="p-6"><div className="max-w-xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯幣別' : '新增幣別'}</h2>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">幣別代碼 *</label>
            <input value={form.code} onChange={e => setForm({...form, code: e.target.value.toUpperCase()})} className="w-full border rounded px-3 py-2" placeholder="如: USD" maxLength={10} /></div>
          <div><label className="block text-sm font-medium mb-1">幣別名稱 *</label>
            <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border rounded px-3 py-2" placeholder="如: 美元" /></div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div><label className="block text-sm font-medium mb-1">符號</label>
            <input value={form.symbol} onChange={e => setForm({...form, symbol: e.target.value})} className="w-full border rounded px-3 py-2" placeholder="如: $" /></div>
          <div><label className="block text-sm font-medium mb-1">匯率</label>
            <input type="number" step="0.0001" value={form.exchange_rate} onChange={e => setForm({...form, exchange_rate: parseFloat(e.target.value) || 1})} className="w-full border rounded px-3 py-2" /></div>
          <div><label className="block text-sm font-medium mb-1">小數位數</label>
            <input type="number" value={form.decimal_places} onChange={e => setForm({...form, decimal_places: parseInt(e.target.value) || 2})} className="w-full border rounded px-3 py-2" min={0} max={4} /></div>
        </div>
        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_active} onChange={e => setForm({...form, is_active: e.target.checked})} /> 啟用</label>
        </div>
      </div>
      <div className="flex justify-end gap-3 mt-6">
        <button onClick={() => { setShowForm(false); setForm(emptyCurrency); setEditing(null); }} className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
        <button onClick={handleSubmit} disabled={loading} className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">{loading ? '處理中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">幣別匯率表</h1>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">+ 新增幣別</button>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className="bg-gray-100"><tr>
          <th className="px-4 py-3 text-left">代碼</th>
          <th className="px-4 py-3 text-left">名稱</th>
          <th className="px-4 py-3 text-left">符號</th>
          <th className="px-4 py-3 text-right">匯率</th>
          <th className="px-4 py-3 text-center">小數位</th>
          <th className="px-4 py-3 text-center">預設</th>
          <th className="px-4 py-3 text-center">狀態</th>
          <th className="px-4 py-3 text-center">操作</th>
        </tr></thead><tbody>
          {currencies.map(c => (
            <tr key={c.id} className="border-t hover:bg-gray-50">
              <td className="px-4 py-3 font-medium">{c.code}</td>
              <td className="px-4 py-3">{c.name}</td>
              <td className="px-4 py-3">{c.symbol}</td>
              <td className="px-4 py-3 text-right font-mono">{Number(c.exchange_rate).toFixed(4)}</td>
              <td className="px-4 py-3 text-center">{c.decimal_places}</td>
              <td className="px-4 py-3 text-center">
                {c.is_default ? <span className="text-emerald-600">✓ 預設</span> : 
                  <button onClick={() => setDefault(c.id!)} className="text-blue-600 hover:underline text-sm">設為預設</button>}
              </td>
              <td className="px-4 py-3 text-center"><span className={`px-2 py-1 rounded text-xs ${c.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100'}`}>{c.is_active ? '啟用' : '停用'}</span></td>
              <td className="px-4 py-3 text-center space-x-2">
                <button onClick={() => handleEdit(c)} className="text-blue-600 hover:underline">編輯</button>
                {!c.is_default && <button onClick={() => handleDelete(c.id!)} className="text-red-600 hover:underline">刪除</button>}
              </td>
            </tr>
          ))}
          {currencies.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚無幣別資料</td></tr>}
        </tbody></table>
      </div>
      <div className="mt-4 text-sm text-gray-500">共 {currencies.length} 種幣別</div>
    </div>
  );
}


// ==================== ADJUSTMENT REASONS PAGE ====================
interface AdjustmentReason {
  id?: string;
  code: string;
  name: string;
  type: string;
  description: string;
  is_active: boolean;
}

export function AdjustmentReasonsPage() {
  const [list, setList] = useState<AdjustmentReason[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AdjustmentReason | null>(null);
  const [loading, setLoading] = useState(false);

  const emptyDoc: AdjustmentReason = { code: '', name: '', type: '減少', description: '', is_active: true };
  const [form, setForm] = useState<AdjustmentReason>(emptyDoc);

  useEffect(() => { load(); }, []);
  const load = async () => {
    const { data } = await supabase.from('adjustment_reasons').select('*').order('code');
    setList(data || []);
  };

  const handleSubmit = async () => {
    if (!form.code || !form.name) { alert('請填寫代碼和名稱'); return; }
    setLoading(true);
    try {
      if (editing?.id) await supabase.from('adjustment_reasons').update(form).eq('id', editing.id);
      else await supabase.from('adjustment_reasons').insert(form);
      setShowForm(false); setForm(emptyDoc); setEditing(null); load();
    } finally { setLoading(false); }
  };

  const handleEdit = (r: AdjustmentReason) => { setForm(r); setEditing(r); setShowForm(true); };
  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除嗎？')) return;
    await supabase.from('adjustment_reasons').delete().eq('id', id);
    load();
  };

  if (showForm) return (
    <div className="p-6"><div className="max-w-xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯調整原因' : '新增調整原因'}</h2>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">代碼 *</label>
            <input value={form.code} onChange={e => setForm({...form, code: e.target.value.toUpperCase()})} className="w-full border rounded px-3 py-2" /></div>
          <div><label className="block text-sm font-medium mb-1">名稱 *</label>
            <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">類型</label>
            <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="w-full border rounded px-3 py-2">
              <option value="增加">增加</option><option value="減少">減少</option>
            </select></div>
          <div className="flex items-center pt-6"><label className="flex items-center gap-2">
            <input type="checkbox" checked={form.is_active} onChange={e => setForm({...form, is_active: e.target.checked})} /> 啟用</label></div>
        </div>
        <div><label className="block text-sm font-medium mb-1">說明</label>
          <input value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
      </div>
      <div className="flex justify-end gap-3 mt-6">
        <button onClick={() => { setShowForm(false); setForm(emptyDoc); setEditing(null); }} className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
        <button onClick={handleSubmit} disabled={loading} className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">{loading ? '處理中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">調整原因表</h1>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">+ 新增</button>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className="bg-gray-100"><tr>
          <th className="px-4 py-3 text-left">代碼</th>
          <th className="px-4 py-3 text-left">名稱</th>
          <th className="px-4 py-3 text-center">類型</th>
          <th className="px-4 py-3 text-left">說明</th>
          <th className="px-4 py-3 text-center">狀態</th>
          <th className="px-4 py-3 text-center">操作</th>
        </tr></thead><tbody>
          {list.map(r => (
            <tr key={r.id} className="border-t hover:bg-gray-50">
              <td className="px-4 py-3 font-medium">{r.code}</td>
              <td className="px-4 py-3">{r.name}</td>
              <td className="px-4 py-3 text-center"><span className={`px-2 py-1 rounded text-xs ${r.type === '增加' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{r.type}</span></td>
              <td className="px-4 py-3 text-gray-600">{r.description}</td>
              <td className="px-4 py-3 text-center"><span className={`px-2 py-1 rounded text-xs ${r.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100'}`}>{r.is_active ? '啟用' : '停用'}</span></td>
              <td className="px-4 py-3 text-center space-x-2">
                <button onClick={() => handleEdit(r)} className="text-blue-600 hover:underline">編輯</button>
                <button onClick={() => handleDelete(r.id!)} className="text-red-600 hover:underline">刪除</button>
              </td>
            </tr>
          ))}
          {list.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">尚無資料</td></tr>}
        </tbody></table>
      </div>
    </div>
  );
}


// ==================== INVOICE SETTINGS PAGE ====================
interface InvoiceSetting {
  id?: string;
  accounting_subject_code: string;
  accounting_subject_name: string;
  should_invoice: string;
  billing_unit: string;
  billing_unit_tax_id: string;
  giveme_api_account: string;
  giveme_api_password: string;
  notes: string;
  is_active: boolean;
}

export function InvoiceSettingsPage() {
  const [list, setList] = useState<InvoiceSetting[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<InvoiceSetting | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const emptyDoc: InvoiceSetting = {
    accounting_subject_code: '', accounting_subject_name: '', should_invoice: '否',
    billing_unit: '', billing_unit_tax_id: '', giveme_api_account: '', giveme_api_password: '',
    notes: '', is_active: true
  };
  const [form, setForm] = useState<InvoiceSetting>(emptyDoc);

  const thBg = 'bg-purple-600 text-white';
  const thStyle = 'px-3 py-2 text-left text-sm font-medium';

  useEffect(() => { load(); }, []);

  const load = async () => {
    const { data } = await supabase.from('invoice_settings').select('*').order('accounting_subject_code');
    setList(data || []);
  };

  const handleSubmit = async () => {
    if (!form.accounting_subject_code) { alert('請填寫會計科目代碼'); return; }
    setLoading(true);
    try {
      if (editing?.id) {
        await supabase.from('invoice_settings').update(form).eq('id', editing.id);
      } else {
        await supabase.from('invoice_settings').insert(form);
      }
      setShowForm(false); setForm(emptyDoc); setEditing(null); load();
    } finally { setLoading(false); }
  };

  const handleEdit = (item: InvoiceSetting) => { setForm(item); setEditing(item); setShowForm(true); };
  const handleDelete = async (id: string) => { if (!confirm('確定刪除？')) return; await supabase.from('invoice_settings').delete().eq('id', id); load(); };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const XLSX = await import('xlsx');
    const data = await file.arrayBuffer();
    const wb = XLSX.read(data);
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]) as Record<string, unknown>[];
    setExcelData(rows); setImportStep('preview');
  };
  const resetImport = () => { setShowImport(false); setImportStep('upload'); setExcelData([]); if (fileInputRef.current) fileInputRef.current.value = ''; };
  const executeImport = async () => {
    setImporting(true);
    try {
      for (const row of excelData) {
        const doc: Partial<InvoiceSetting> = {
          accounting_subject_code: String(row['會計科目代碼'] || row['accounting_subject_code'] || ''),
          accounting_subject_name: String(row['會計科目名稱'] || row['accounting_subject_name'] || ''),
          should_invoice: String(row['是否開票'] || row['should_invoice'] || '否'),
          billing_unit: String(row['開票單位'] || row['billing_unit'] || ''),
          billing_unit_tax_id: String(row['開票單位統編'] || row['billing_unit_tax_id'] || ''),
          giveme_api_account: String(row['Giveme API帳號'] || row['giveme_api_account'] || ''),
          giveme_api_password: String(row['API密碼'] || row['giveme_api_password'] || ''),
          notes: String(row['說明'] || row['notes'] || ''),
          is_active: true
        };
        if (doc.accounting_subject_code) {
          await supabase.from('invoice_settings').upsert(doc, { onConflict: 'accounting_subject_code' });
        }
      }
      alert(`成功匯入 ${excelData.length} 筆設定`);
      resetImport(); load();
    } catch (err) { alert('匯入失敗: ' + (err instanceof Error ? err.message : '')); }
    finally { setImporting(false); }
  };

  const filtered = list.filter(d => d.accounting_subject_code.includes(search) || d.accounting_subject_name.includes(search) || (d.billing_unit || '').includes(search));

  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6"><h2 className="text-xl font-bold">從 Excel 匯入開票設定</h2><button onClick={resetImport} className="text-gray-500">✕</button></div>
      {importStep === 'upload' && <div className="border-2 border-dashed rounded-lg p-12 text-center"><input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" /><button onClick={() => fileInputRef.current?.click()} className="bg-purple-600 text-white px-6 py-3 rounded-lg">選擇 Excel 檔案</button><p className="text-gray-500 mt-4">支援欄位：會計科目代碼、會計科目名稱、是否開票、開票單位、開票單位統編、Giveme API帳號、API密碼、說明</p></div>}
      {importStep === 'preview' && <div>
        <p className="text-gray-600 mb-4">預覽 {excelData.length} 筆資料</p>
        <div className="overflow-x-auto max-h-64 border rounded mb-6"><table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0"><tr><th className="px-2 py-1">科目代碼</th><th className="px-2 py-1">科目名稱</th><th className="px-2 py-1">是否開票</th><th className="px-2 py-1">開票單位</th><th className="px-2 py-1">統編</th></tr></thead><tbody>{excelData.slice(0, 10).map((r, i) => <tr key={i} className="border-t"><td className="px-2 py-1">{String(r['會計科目代碼'] || '')}</td><td className="px-2 py-1">{String(r['會計科目名稱'] || '')}</td><td className="px-2 py-1">{String(r['是否開票'] || '')}</td><td className="px-2 py-1">{String(r['開票單位'] || '')}</td><td className="px-2 py-1">{String(r['開票單位統編'] || '')}</td></tr>)}</tbody></table></div>
        <div className="flex gap-4"><button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button><button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-purple-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button></div>
      </div>}
    </div></div>
  );

  if (showForm) return (
    <div className="p-6"><div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯開票設定' : '新增開票設定'}</h2>
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div><label className="block text-sm font-medium mb-1">會計科目代碼 *</label><input value={form.accounting_subject_code} onChange={e => setForm({...form, accounting_subject_code: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">會計科目名稱</label><input value={form.accounting_subject_name} onChange={e => setForm({...form, accounting_subject_name: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">是否開票</label><select value={form.should_invoice} onChange={e => setForm({...form, should_invoice: e.target.value})} className="w-full border rounded px-3 py-2"><option value="是">是</option><option value="否">否</option><option value="手動判斷">手動判斷</option></select></div>
        <div><label className="block text-sm font-medium mb-1">開票單位名稱</label><input value={form.billing_unit} onChange={e => setForm({...form, billing_unit: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">開票單位統編</label><input value={form.billing_unit_tax_id} onChange={e => setForm({...form, billing_unit_tax_id: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">Giveme API帳號</label><input value={form.giveme_api_account} onChange={e => setForm({...form, giveme_api_account: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">API密碼</label><input type="password" value={form.giveme_api_password} onChange={e => setForm({...form, giveme_api_password: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div className="flex items-center pt-6"><label className="flex items-center gap-2"><input type="checkbox" checked={form.is_active} onChange={e => setForm({...form, is_active: e.target.checked})} />啟用</label></div>
        <div className="col-span-2"><label className="block text-sm font-medium mb-1">說明</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} /></div>
      </div>
      <div className="flex gap-4 justify-end pt-4 border-t"><button onClick={() => { setShowForm(false); setForm(emptyDoc); setEditing(null); }} className="px-6 py-2 border rounded">取消</button><button onClick={handleSubmit} disabled={loading} className="px-6 py-2 bg-purple-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button></div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">電子發票設定</h1>
        <div className="flex gap-3"><button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">從Excel匯入</button><button onClick={() => { setForm(emptyDoc); setEditing(null); setShowForm(true); }} className="bg-purple-600 text-white px-4 py-2 rounded-lg">+ 新增設定</button></div>
      </div>
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 text-sm">
        <p className="font-medium text-blue-800 mb-2">設定說明：</p>
        <ul className="text-blue-700 space-y-1">
          <li>每個會計科目可對應一個開票單位和API帳號</li>
          <li><span className="font-medium">是否開票：</span>「是」自動開票、「否」不開票、「手動判斷」需手動確認</li>
          <li>系統會根據銷貨單的會計科目自動判斷是否需要開立發票</li>
        </ul>
      </div>
      <div className="flex gap-4 mb-4"><input placeholder="搜尋科目代碼/名稱/開票單位..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" /></div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr>
          <th className={thStyle}>科目代碼</th><th className={thStyle}>科目名稱</th><th className={thStyle}>是否開票</th><th className={thStyle}>開票單位</th><th className={thStyle}>統編</th><th className={thStyle}>狀態</th><th className={`${thStyle} text-center`}>操作</th>
        </tr></thead><tbody>{filtered.map(d => (<tr key={d.id} className="border-t hover:bg-gray-50">
          <td className="px-3 py-2 font-medium">{d.accounting_subject_code}</td>
          <td className="px-3 py-2">{d.accounting_subject_name}</td>
          <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${d.should_invoice === '是' ? 'bg-green-100 text-green-800' : d.should_invoice === '手動判斷' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100'}`}>{d.should_invoice}</span></td>
          <td className="px-3 py-2">{d.billing_unit || '-'}</td>
          <td className="px-3 py-2">{d.billing_unit_tax_id || '-'}</td>
          <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${d.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100'}`}>{d.is_active ? '啟用' : '停用'}</span></td>
          <td className="px-3 py-2 text-center space-x-2"><button onClick={() => handleEdit(d)} className="text-blue-600 hover:underline">編輯</button><button onClick={() => handleDelete(d.id!)} className="text-red-600 hover:underline">刪除</button></td>
        </tr>))}
        {filtered.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">尚無設定資料</td></tr>}</tbody></table>
      </div>
    </div>
  );
}

// ==================== INVOICES PAGE ====================
interface Invoice {
  id?: string;
  invoice_number: string;
  invoice_type: string;
  invoice_date: string;
  sales_order_id?: string;
  sales_doc_number: string;
  customer_name: string;
  customer_tax_id: string;
  total_amount: number;
  tax_amount: number;
  items: any[];
  status: string;
  carrier_type: string;
  carrier_code: string;
  api_response: any;
  created_at?: string;
}

export function InvoicesPage() {
  const [list, setList] = useState<Invoice[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const thBg = 'bg-purple-600 text-white';
  const thStyle = 'px-3 py-2 text-left text-sm font-medium';

  useEffect(() => { load(); }, [statusFilter, typeFilter, dateFrom, dateTo]);

  const load = async () => {
    let q = supabase.from('invoices').select('*').order('invoice_date', { ascending: false });
    if (statusFilter !== 'all') q = q.eq('status', statusFilter);
    if (typeFilter !== 'all') q = q.eq('invoice_type', typeFilter);
    if (dateFrom) q = q.gte('invoice_date', dateFrom);
    if (dateTo) q = q.lte('invoice_date', dateTo);
    const { data } = await q;
    setList(data || []);
  };

  const handleVoid = async (inv: Invoice) => {
    if (!confirm(`確定要作廢發票 ${inv.invoice_number} 嗎？`)) return;
    await supabase.from('invoices').update({ status: '已作廢', updated_at: new Date().toISOString() }).eq('id', inv.id);
    load();
  };

  const viewDetail = (inv: Invoice) => { setSelectedInvoice(inv); setShowDetail(true); };

  const filtered = list.filter(inv => 
    (inv.invoice_number || '').includes(search) || 
    (inv.customer_name || '').includes(search) ||
    (inv.sales_doc_number || '').includes(search)
  );

  const totalAmount = filtered.reduce((s, inv) => s + (inv.status === '正常' ? inv.total_amount : 0), 0);
  const normalCount = filtered.filter(inv => inv.status === '正常').length;
  const voidCount = filtered.filter(inv => inv.status === '已作廢').length;

  if (showDetail && selectedInvoice) return (
    <div className="p-6"><div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6">
        <h2 className="text-xl font-bold">發票詳情 - {selectedInvoice.invoice_number}</h2>
        <button onClick={() => setShowDetail(false)} className="text-gray-500 text-2xl">&times;</button>
      </div>
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div><span className="text-gray-500">發票號碼：</span><span className="font-semibold">{selectedInvoice.invoice_number}</span></div>
        <div><span className="text-gray-500">發票類型：</span><span className={`px-2 py-1 rounded text-xs ${selectedInvoice.invoice_type === 'B2B' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>{selectedInvoice.invoice_type}</span></div>
        <div><span className="text-gray-500">開立日期：</span>{selectedInvoice.invoice_date}</div>
        <div><span className="text-gray-500">狀態：</span><span className={`px-2 py-1 rounded text-xs ${selectedInvoice.status === '正常' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{selectedInvoice.status}</span></div>
        <div><span className="text-gray-500">客戶名稱：</span>{selectedInvoice.customer_name}</div>
        <div><span className="text-gray-500">客戶統編：</span>{selectedInvoice.customer_tax_id || '-'}</div>
        <div><span className="text-gray-500">銷貨單號：</span>{selectedInvoice.sales_doc_number || '-'}</div>
        <div><span className="text-gray-500">載具類型：</span>{selectedInvoice.carrier_type || '-'}</div>
        <div><span className="text-gray-500">載具號碼：</span>{selectedInvoice.carrier_code || '-'}</div>
        <div><span className="text-gray-500">稅額：</span>${selectedInvoice.tax_amount?.toLocaleString()}</div>
        <div className="col-span-2"><span className="text-gray-500">總金額：</span><span className="text-xl font-bold text-purple-600">${selectedInvoice.total_amount?.toLocaleString()}</span></div>
      </div>
      {selectedInvoice.items && selectedInvoice.items.length > 0 && (
        <div className="mb-6">
          <h3 className="font-semibold mb-2">商品明細</h3>
          <table className="w-full text-sm border"><thead className="bg-gray-100"><tr><th className="px-2 py-1 text-left">品名</th><th className="px-2 py-1 text-right">數量</th><th className="px-2 py-1 text-right">單價</th><th className="px-2 py-1 text-right">金額</th></tr></thead>
          <tbody>{selectedInvoice.items.map((item: any, i: number) => (<tr key={i} className="border-t"><td className="px-2 py-1">{item.name}</td><td className="px-2 py-1 text-right">{item.qty}</td><td className="px-2 py-1 text-right">${item.price?.toLocaleString()}</td><td className="px-2 py-1 text-right">${item.amount?.toLocaleString()}</td></tr>))}</tbody></table>
        </div>
      )}
      {selectedInvoice.api_response && (
        <div className="bg-gray-50 rounded p-4 text-sm">
          <h3 className="font-semibold mb-2">API回應</h3>
          <pre className="whitespace-pre-wrap text-xs">{JSON.stringify(selectedInvoice.api_response, null, 2)}</pre>
        </div>
      )}
      <div className="flex justify-end mt-6"><button onClick={() => setShowDetail(false)} className="px-6 py-2 border rounded">關閉</button></div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">發票記錄</h1>
      </div>
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4"><div className="text-sm text-gray-500">有效發票金額</div><div className="text-2xl font-bold text-purple-600">${totalAmount.toLocaleString()}</div></div>
        <div className="bg-white rounded-lg shadow p-4"><div className="text-sm text-gray-500">正常發票數</div><div className="text-2xl font-bold text-green-600">{normalCount} 張</div></div>
        <div className="bg-white rounded-lg shadow p-4"><div className="text-sm text-gray-500">已作廢發票</div><div className="text-2xl font-bold text-red-600">{voidCount} 張</div></div>
      </div>
      <div className="flex flex-wrap gap-4 mb-4">
        <input placeholder="搜尋發票號碼/客戶/銷貨單..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="border rounded px-3 py-2"><option value="all">全部類型</option><option value="B2C">B2C</option><option value="B2B">B2B</option></select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded px-3 py-2"><option value="all">全部狀態</option><option value="正常">正常</option><option value="已作廢">已作廢</option></select>
        <div className="flex items-center gap-2"><span className="text-sm text-gray-600">日期:</span><input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border rounded px-3 py-2" /><span>~</span><input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border rounded px-3 py-2" /></div>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr>
          <th className={thStyle}>發票號碼</th><th className={thStyle}>類型</th><th className={thStyle}>日期</th><th className={thStyle}>銷貨單</th><th className={thStyle}>客戶</th><th className={thStyle}>金額</th><th className={thStyle}>狀態</th><th className={`${thStyle} text-center`}>操作</th>
        </tr></thead><tbody>{filtered.map(inv => (<tr key={inv.id} className="border-t hover:bg-gray-50">
          <td className="px-3 py-2 font-medium">{inv.invoice_number}</td>
          <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${inv.invoice_type === 'B2B' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>{inv.invoice_type}</span></td>
          <td className="px-3 py-2">{inv.invoice_date}</td>
          <td className="px-3 py-2">{inv.sales_doc_number || '-'}</td>
          <td className="px-3 py-2">{inv.customer_name}</td>
          <td className="px-3 py-2 text-right font-semibold">${inv.total_amount?.toLocaleString()}</td>
          <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${inv.status === '正常' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{inv.status}</span></td>
          <td className="px-3 py-2 text-center space-x-2">
            <button onClick={() => viewDetail(inv)} className="text-blue-600 hover:underline">詳情</button>
            {inv.status === '正常' && <button onClick={() => handleVoid(inv)} className="text-red-600 hover:underline">作廢</button>}
          </td>
        </tr>))}
        {filtered.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚無發票記錄</td></tr>}</tbody></table>
      </div>
    </div>
  );
}


// ==================== INCOME EXPENSE PAGE (收支登錄) ====================
interface IncomeExpense {
  id?: string;
  doc_number: string;
  transaction_date: string;
  transaction_type: 'income' | 'expense';
  category: string;
  accounting_subject_code: string;
  accounting_subject_name: string;
  amount: number;
  payment_method: string;
  description: string;
  notes: string;
  status: 'pending' | 'approved' | 'rejected';
  submitted_by: string;
  submitted_at: string;
  approver_id: string;
  approved_at: string;
  reject_reason: string;
}

export function IncomeExpensePage() {
  const [list, setList] = useState<IncomeExpense[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<IncomeExpense | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<IncomeExpense | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [accountingSubjects, setAccountingSubjects] = useState<{code: string; name: string}[]>([]);

  const genDocNum = () => `IE${new Date().toISOString().slice(2,10).replace(/-/g,'')}${String(Math.floor(Math.random()*1000)).padStart(3,'0')}`;
  const emptyDoc: IncomeExpense = { doc_number: genDocNum(), transaction_date: new Date().toISOString().split('T')[0], transaction_type: 'expense', category: '', accounting_subject_code: '', accounting_subject_name: '', amount: 0, payment_method: '現金', description: '', notes: '', status: 'pending', submitted_by: '', submitted_at: '', approver_id: '', approved_at: '', reject_reason: '' };
  const [form, setForm] = useState<IncomeExpense>(emptyDoc);

  const thBg = 'bg-indigo-600 text-white';
  const thStyle = 'px-3 py-2 text-left text-sm font-medium';

  useEffect(() => { load(); loadSubjects(); }, [typeFilter, statusFilter, dateFrom, dateTo]);

  const loadSubjects = async () => {
    const { data } = await supabase.from('accounting_subjects').select('code, name');
    setAccountingSubjects(data || []);
  };

  const load = async () => {
    let q = supabase.from('income_expenses').select('*').order('transaction_date', { ascending: false });
    if (typeFilter !== 'all') q = q.eq('transaction_type', typeFilter);
    if (statusFilter !== 'all') q = q.eq('status', statusFilter);
    if (dateFrom) q = q.gte('transaction_date', dateFrom);
    if (dateTo) q = q.lte('transaction_date', dateTo);
    const { data } = await q;
    setList(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload = { ...form };
      if (editing?.id) {
        await supabase.from('income_expenses').update(payload).eq('id', editing.id);
      } else {
        await supabase.from('income_expenses').insert(payload);
      }
      setShowForm(false); setForm({ ...emptyDoc, doc_number: genDocNum() }); setEditing(null); load();
    } finally { setLoading(false); }
  };

  const handleEdit = (doc: IncomeExpense) => { setForm(doc); setEditing(doc); setShowForm(true); };
  const handleDelete = async (id: string) => { if (!confirm('確定刪除？')) return; await supabase.from('income_expenses').delete().eq('id', id); load(); };

  // 送審
  const handleSubmitForApproval = async (doc: IncomeExpense) => {
    await supabase.from('income_expenses').update({ status: 'pending', submitted_at: new Date().toISOString() }).eq('id', doc.id);
    load();
  };

  // 核准
  const handleApprove = async (doc: IncomeExpense) => {
    await supabase.from('income_expenses').update({ status: 'approved', approved_at: new Date().toISOString(), approver_id: 'admin' }).eq('id', doc.id);
    load();
  };

  // 駁回
  const openRejectDialog = (doc: IncomeExpense) => { setRejectTarget(doc); setRejectReason(''); setShowRejectDialog(true); };
  const handleReject = async () => {
    if (!rejectTarget) return;
    await supabase.from('income_expenses').update({ status: 'rejected', reject_reason: rejectReason, approver_id: 'admin', approved_at: new Date().toISOString() }).eq('id', rejectTarget.id);
    setShowRejectDialog(false); setRejectTarget(null); load();
  };

  const selectSubject = (code: string) => {
    const subj = accountingSubjects.find(s => s.code === code);
    setForm(f => ({ ...f, accounting_subject_code: code, accounting_subject_name: subj?.name || '' }));
  };

  const totalIncome = list.filter(i => i.transaction_type === 'income' && i.status === 'approved').reduce((s, i) => s + (i.amount || 0), 0);
  const totalExpense = list.filter(i => i.transaction_type === 'expense' && i.status === 'approved').reduce((s, i) => s + (i.amount || 0), 0);
  const filtered = list.filter(d => (d.doc_number || '').includes(search) || (d.description || '').includes(search) || (d.accounting_subject_name || '').includes(search));

  // Reject Dialog
  if (showRejectDialog) return (
    <div className="p-6"><div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-4">駁回原因</h2>
      <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} className="w-full border rounded px-3 py-2 h-32 mb-4" placeholder="請輸入駁回原因..." />
      <div className="flex gap-4 justify-end">
        <button onClick={() => setShowRejectDialog(false)} className="px-4 py-2 border rounded">取消</button>
        <button onClick={handleReject} className="px-4 py-2 bg-red-600 text-white rounded">確認駁回</button>
      </div>
    </div></div>
  );

  // Form View
  if (showForm) return (
    <div className="p-6"><div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯收支' : '新增收支'}</h2>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="block text-sm font-medium mb-1">單據號碼</label><input value={form.doc_number} disabled className="w-full border rounded px-3 py-2 bg-gray-100" /></div>
        <div><label className="block text-sm font-medium mb-1">交易日期</label><input type="date" value={form.transaction_date} onChange={e => setForm({...form, transaction_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">類型 *</label>
          <select value={form.transaction_type} onChange={e => setForm({...form, transaction_type: e.target.value as 'income'|'expense'})} className="w-full border rounded px-3 py-2">
            <option value="income">收入</option><option value="expense">支出</option>
          </select>
        </div>
        <div><label className="block text-sm font-medium mb-1">會計科目</label>
          <select value={form.accounting_subject_code} onChange={e => selectSubject(e.target.value)} className="w-full border rounded px-3 py-2">
            <option value="">-- 選擇科目 --</option>
            {accountingSubjects.map(s => <option key={s.code} value={s.code}>{s.code} - {s.name}</option>)}
          </select>
        </div>
        <div><label className="block text-sm font-medium mb-1">金額 *</label><input type="number" value={form.amount} onChange={e => setForm({...form, amount: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block text-sm font-medium mb-1">付款方式</label>
          <select value={form.payment_method} onChange={e => setForm({...form, payment_method: e.target.value})} className="w-full border rounded px-3 py-2">
            <option value="現金">現金</option><option value="銀行匯款">銀行匯款</option><option value="支票">支票</option><option value="信用卡">信用卡</option>
          </select>
        </div>
        <div className="col-span-2"><label className="block text-sm font-medium mb-1">說明</label><input value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div className="col-span-2"><label className="block text-sm font-medium mb-1">備註</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} /></div>
      </div>
      <div className="flex gap-4 justify-end mt-6">
        <button onClick={() => { setShowForm(false); setEditing(null); setForm({ ...emptyDoc, doc_number: genDocNum() }); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading || form.amount <= 0} className="px-6 py-2 bg-indigo-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  // List View
  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">收支登錄</h1>
        <button onClick={() => setShowForm(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg">+ 新增收支</button>
      </div>

      {/* 統計卡片 */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="text-green-600 text-sm">已核准收入</div>
          <div className="text-2xl font-bold text-green-700">${totalIncome.toLocaleString()}</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="text-red-600 text-sm">已核准支出</div>
          <div className="text-2xl font-bold text-red-700">${totalExpense.toLocaleString()}</div>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="text-blue-600 text-sm">淨收支</div>
          <div className="text-2xl font-bold text-blue-700">${(totalIncome - totalExpense).toLocaleString()}</div>
        </div>
      </div>

      {/* 篩選 */}
      <div className="flex flex-wrap gap-4 mb-4">
        <input placeholder="搜尋單號/說明..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="border rounded-lg px-4 py-2">
          <option value="all">全部類型</option><option value="income">收入</option><option value="expense">支出</option>
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded-lg px-4 py-2">
          <option value="all">全部狀態</option><option value="pending">待審核</option><option value="approved">已核准</option><option value="rejected">已駁回</option>
        </select>
        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border rounded px-3 py-2" />
        <span className="self-center">~</span>
        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border rounded px-3 py-2" />
      </div>

      {/* 列表 */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr>
          <th className={thStyle}>單據號碼</th><th className={thStyle}>日期</th><th className={thStyle}>類型</th><th className={thStyle}>科目</th><th className={thStyle}>說明</th><th className={thStyle}>金額</th><th className={thStyle}>狀態</th><th className={`${thStyle} text-center`}>操作</th>
        </tr></thead><tbody>{filtered.map(d => (<tr key={d.id} className="border-t hover:bg-gray-50">
          <td className="px-3 py-2 font-medium">{d.doc_number}</td>
          <td className="px-3 py-2">{d.transaction_date}</td>
          <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${d.transaction_type === 'income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{d.transaction_type === 'income' ? '收入' : '支出'}</span></td>
          <td className="px-3 py-2 text-sm">{d.accounting_subject_name || d.accounting_subject_code}</td>
          <td className="px-3 py-2">{d.description}</td>
          <td className="px-3 py-2 text-right font-semibold">${d.amount?.toLocaleString()}</td>
          <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${d.status === 'approved' ? 'bg-green-100 text-green-800' : d.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>{d.status === 'approved' ? '已核准' : d.status === 'rejected' ? '已駁回' : '待審核'}</span></td>
          <td className="px-3 py-2 text-center space-x-2">
            {d.status === 'pending' && <>
              <button onClick={() => handleApprove(d)} className="text-green-600 hover:underline">核准</button>
              <button onClick={() => openRejectDialog(d)} className="text-red-600 hover:underline">駁回</button>
            </>}
            <button onClick={() => handleEdit(d)} className="text-blue-600 hover:underline">編輯</button>
            <button onClick={() => handleDelete(d.id!)} className="text-gray-500 hover:underline">刪除</button>
          </td>
        </tr>))}
        {filtered.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚無收支記錄</td></tr>}</tbody></table>
      </div>
    </div>
  );
}


// ==================== QUOTATIONS PAGE ====================
interface Quotation {
  id?: string;
  doc_number: string;
  quote_date: string;
  valid_until?: string;
  customer_id: string;
  customer_name?: string;
  contact_person?: string;
  contact_phone?: string;
  employee_id?: string;
  employee_name?: string;
  subject?: string;
  tax_type: string;
  discount: number;
  net_amount: number;
  tax_amount: number;
  total_amount: number;
  notes?: string;
  status: string;
}

interface QuotationItem {
  id?: string;
  quotation_id?: string;
  product_id: string;
  product_name: string;
  unit: string;
  qty: number;
  unit_price: number;
  discount_percent: number;
  amount: number;
  notes?: string;
}

// Customer Select for Price List - supports customer selection or custom type input
function CustomerSelectForPrice({ value, onChange, disabled = false }: { value: string; onChange: (id: string, name?: string) => void; disabled?: boolean }) {
  const [list, setList] = useState<Customer[]>([]);
  useEffect(() => { supabase.from("customers").select("*").order("customer_id").then(({ data }) => setList(data || [])); }, []);
  const handleChange = (id: string) => {
    const found = list.find(c => c.customer_id === id);
    onChange(id, found?.short_name || found?.full_name || '');
  };
  return (
    <select value={value} onChange={e => handleChange(e.target.value)} disabled={disabled} className={`w-32 border rounded px-2 py-1 text-sm ${disabled ? 'bg-gray-100' : ''}`}>
      <option value="">選擇客戶</option>
      {list.map(c => <option key={c.id} value={c.customer_id}>{c.customer_id} - {c.short_name}</option>)}
    </select>
  );
}

export function QuotationsPage() {
  const [list, setList] = useState<Quotation[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Quotation | null>(null);
  const [items, setItems] = useState<QuotationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const emptyDoc: Quotation = {
    doc_number: '',
    quote_date: new Date().toISOString().split('T')[0],
    valid_until: '',
    customer_id: '',
    customer_name: '',
    contact_person: '',
    contact_phone: '',
    employee_id: '',
    employee_name: '',
    subject: '',
    tax_type: '應稅',
    discount: 0,
    net_amount: 0,
    tax_amount: 0,
    total_amount: 0,
    notes: '',
    status: '草稿'
  };
  const emptyItem: QuotationItem = { product_id: '', product_name: '', unit: '', qty: 0, unit_price: 0, discount_percent: 0, amount: 0, notes: '' };
  const [form, setForm] = useState<Quotation>(emptyDoc);

  useEffect(() => { load(); }, [dateFrom, dateTo]);

  const load = async () => {
    let q = supabase.from('quotations').select('*').order('created_at', { ascending: false });
    if (dateFrom) q = q.gte('quote_date', dateFrom);
    if (dateTo) q = q.lte('quote_date', dateTo);
    const { data } = await q;
    setList(data || []);
  };

  const handleSubmit = async () => {
    if (!form.customer_id && !form.customer_name) {
      alert('請選擇或輸入客戶');
      return;
    }
    setLoading(true);
    try {
      // Auto-create new products if needed
      const processedItems = [...items];
      for (let i = 0; i < processedItems.length; i++) {
        const item = processedItems[i];
        if (!item.product_id && item.product_name) {
          const newCode = 'P' + Date.now().toString().slice(-8) + String(i).padStart(2, '0');
          const newProduct = {
            code: newCode,
            name: item.product_name,
            unit: item.unit || '個',
            cost_price: item.unit_price || 0,
            selling_price: item.unit_price || 0,
            status: 'active'
          };
          await supabase.from('products').insert(newProduct);
          processedItems[i] = { ...item, product_id: newCode };
        }
      }

      // Calculate totals
      const netAmt = processedItems.reduce((s, i) => s + (i.amount || 0), 0);
      const taxRate = getTaxRate(form.tax_type || '應稅');
      const taxAmt = Math.round(netAmt * taxRate);
      const totalAmt = netAmt + taxAmt - (form.discount || 0);

      const finalForm = { ...form, net_amount: netAmt, tax_amount: taxAmt, total_amount: totalAmt };
      let docId = editing?.id;

      if (editing?.id) {
        const { error } = await supabase.from('quotations').update(finalForm).eq('id', editing.id);
        if (error) throw error;
      } else {
        finalForm.doc_number = genDocNumber('QT');
        const { data, error } = await supabase.from('quotations').insert(finalForm).select().single();
        if (error) throw error;
        docId = data?.id;
      }

      if (docId) {
        await supabase.from('quotation_items').delete().eq('quotation_id', docId);
        if (processedItems.length > 0) {
          const { error } = await supabase.from('quotation_items').insert(processedItems.map(i => ({ ...i, quotation_id: docId })));
          if (error) throw error;
        }
      }

      setShowForm(false);
      setForm(emptyDoc);
      setItems([]);
      setEditing(null);
      load();
    } catch (err) {
      alert('儲存失敗: ' + (err instanceof Error ? err.message : '未知錯誤'));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (doc: Quotation) => {
    setForm(doc);
    setEditing(doc);
    const { data } = await supabase.from('quotation_items').select('*').eq('quotation_id', doc.id);
    setItems(data?.length ? data : [{ ...emptyItem }]);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定刪除此報價單？')) return;
    await supabase.from('quotation_items').delete().eq('quotation_id', id);
    await supabase.from('quotations').delete().eq('id', id);
    load();
  };

  const addItem = () => setItems([...items, { ...emptyItem }]);
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i: number, field: string, val: unknown) => {
    const newItems = [...items];
    (newItems[i] as unknown as Record<string, unknown>)[field] = val;
    if (field === 'qty' || field === 'unit_price' || field === 'discount_percent') {
      const base = (newItems[i].qty || 0) * (newItems[i].unit_price || 0);
      const disc = newItems[i].discount_percent || 0;
      newItems[i].amount = Math.round(base * (1 - disc / 100));
    }
    setItems(newItems);
    // Update form totals
    const netAmt = newItems.reduce((s, it) => s + (it.amount || 0), 0);
    const taxRate = getTaxRate(form.tax_type || '應稅');
    const taxAmt = Math.round(netAmt * taxRate);
    setForm(f => ({ ...f, net_amount: netAmt, tax_amount: taxAmt, total_amount: netAmt + taxAmt - (f.discount || 0) }));
  };

  const selectProduct = (i: number, p: Partial<Product> | null) => {
    if (p) {
      const newItems = [...items];
      newItems[i] = { ...newItems[i], product_id: p.code || '', product_name: p.name || '', unit: p.unit || '', unit_price: p.selling_price || 0 };
      newItems[i].amount = Math.round(newItems[i].qty * newItems[i].unit_price * (1 - (newItems[i].discount_percent || 0) / 100));
      setItems(newItems);
    }
  };

  const handleNewProductInput = (i: number, name: string) => {
    const newItems = [...items];
    newItems[i] = { ...newItems[i], product_id: '', product_name: name };
    setItems(newItems);
  };

  const filtered = list.filter(d => d.doc_number.includes(search) || (d.customer_name || '').includes(search) || (d.subject || '').includes(search));

  // Form view
  if (showForm) return (
    <div className="p-6"><div className="max-w-5xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯報價單' : '新增報價單'}</h2>
      <div className="grid grid-cols-2 gap-x-8 gap-y-3 mb-6">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">單據號碼</label><input value={form.doc_number || '(自動產生)'} disabled className="w-full border rounded px-3 py-2 bg-gray-100 text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1">報價日期</label><input type="date" value={form.quote_date} onChange={e => setForm({...form, quote_date: e.target.value})} className="w-full border rounded px-3 py-2 text-sm" /></div>
          </div>
          <div><label className="block text-sm font-medium mb-1">客戶</label><CustomerSelectQuote value={form.customer_id} onChange={(v, n) => setForm({...form, customer_id: v, customer_name: n || ''})} onSelect={(c) => { if (c) setForm(f => ({...f, contact_person: c.contact_person || '', contact_phone: c.phone || ''})); }} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">聯絡人</label><input value={form.contact_person || ''} onChange={e => setForm({...form, contact_person: e.target.value})} className="w-full border rounded px-3 py-2 text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1">聯絡電話</label><input value={form.contact_phone || ''} onChange={e => setForm({...form, contact_phone: e.target.value})} className="w-full border rounded px-3 py-2 text-sm" /></div>
          </div>
          <div><label className="block text-sm font-medium mb-1">主旨</label><input value={form.subject || ''} onChange={e => setForm({...form, subject: e.target.value})} className="w-full border rounded px-3 py-2 text-sm" placeholder="報價主旨或說明" /></div>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium mb-1">有效期限</label><input type="date" value={form.valid_until || ''} onChange={e => setForm({...form, valid_until: e.target.value})} className="w-full border rounded px-3 py-2 text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1">稅別</label><select value={form.tax_type || '應稅'} onChange={e => setForm({...form, tax_type: e.target.value})} className="w-full border rounded px-3 py-2 text-sm">{TAX_TYPE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}</select></div>
          </div>
          <div><label className="block text-sm font-medium mb-1">折讓</label><input type="number" value={form.discount || 0} onChange={e => setForm({...form, discount: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2 text-sm" /></div>
          <div className="grid grid-cols-3 gap-3 bg-gray-50 p-3 rounded">
            <div><label className="block text-sm font-medium mb-1">小計</label><input type="number" value={form.net_amount || 0} readOnly className="w-full border rounded px-3 py-2 text-sm bg-gray-100" /></div>
            <div><label className="block text-sm font-medium mb-1">稅額</label><input type="number" value={form.tax_amount || 0} readOnly className="w-full border rounded px-3 py-2 text-sm bg-gray-100" /></div>
            <div><label className="block text-sm font-medium mb-1">總計</label><input type="number" value={form.total_amount || 0} readOnly className="w-full border rounded px-3 py-2 text-sm bg-gray-100 font-bold" /></div>
          </div>
          <div><label className="block text-sm font-medium mb-1">備註</label><textarea value={form.notes || ''} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2 text-sm" rows={2} /></div>
        </div>
      </div>
      <div className="mb-4"><h3 className="font-semibold mb-2">產品明細</h3>
        <div className="overflow-x-auto border rounded"><table className="w-full text-sm"><thead className={thBg}><tr><th className={thStyle}>產品</th><th className={thStyle}>品名</th><th className={thStyle}>單位</th><th className={thStyle}>數量</th><th className={thStyle}>單價</th><th className={thStyle}>折扣%</th><th className={thStyle}>金額</th><th className={thStyle}>備註</th><th className={thStyle}></th></tr></thead>
        <tbody>{items.map((item, i) => (<tr key={i} className="border-t">
          <td className="p-1"><ProductSelect value={item.product_id} onChange={v => updateItem(i, 'product_id', v)} onSelect={p => selectProduct(i, p)} className="w-32 text-xs" onCreateNew={(name) => handleNewProductInput(i, name)} /></td>
          <td className="p-1"><input value={item.product_name} onChange={e => updateItem(i, 'product_name', e.target.value)} className="w-32 border rounded px-2 py-1 text-xs" /></td>
          <td className="p-1"><input value={item.unit} onChange={e => updateItem(i, 'unit', e.target.value)} className="w-14 border rounded px-2 py-1 text-xs" /></td>
          <td className="p-1"><input type="number" value={item.qty} onChange={e => updateItem(i, 'qty', parseFloat(e.target.value) || 0)} className="w-16 border rounded px-2 py-1 text-xs" /></td>
          <td className="p-1"><input type="number" value={item.unit_price} onChange={e => updateItem(i, 'unit_price', parseFloat(e.target.value) || 0)} className="w-20 border rounded px-2 py-1 text-xs" /></td>
          <td className="p-1"><input type="number" value={item.discount_percent || 0} onChange={e => updateItem(i, 'discount_percent', parseFloat(e.target.value) || 0)} className="w-14 border rounded px-2 py-1 text-xs" /></td>
          <td className="p-1 text-right font-medium text-xs">{item.amount?.toLocaleString()}</td>
          <td className="p-1"><input value={item.notes || ''} onChange={e => updateItem(i, 'notes', e.target.value)} className="w-20 border rounded px-2 py-1 text-xs" /></td>
          <td className="p-1"><button onClick={() => removeItem(i)} className="text-red-500">X</button></td>
        </tr>))}</tbody></table></div>
        <button onClick={addItem} className="mt-2 text-teal-600 hover:underline text-sm">+ 新增明細</button>
      </div>
      <div className="flex gap-4 justify-end pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyDoc); setItems([]); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading} className="px-6 py-2 bg-teal-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  // List view
  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">報價單管理</h1>
        <button onClick={() => { setForm(emptyDoc); setItems([{ ...emptyItem }]); setShowForm(true); }} className="bg-teal-600 text-white px-4 py-2 rounded-lg">+ 新增報價單</button>
      </div>
      <div className="flex flex-wrap gap-4 mb-4">
        <input placeholder="搜尋單號/客戶/主旨..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">日期:</span>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border rounded px-3 py-2" />
          <span>~</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border rounded px-3 py-2" />
        </div>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr><th className={thStyle}>單號</th><th className={thStyle}>日期</th><th className={thStyle}>客戶</th><th className={thStyle}>主旨</th><th className={thStyle}>金額</th><th className={thStyle}>狀態</th><th className={`${thStyle} text-center`}>操作</th></tr></thead>
        <tbody>{filtered.map(d => (<tr key={d.id} className="border-t hover:bg-gray-50">
          <td className="px-3 py-2 font-medium">{d.doc_number}</td>
          <td className="px-3 py-2">{d.quote_date}</td>
          <td className="px-3 py-2">{d.customer_name || d.customer_id}</td>
          <td className="px-3 py-2">{d.subject}</td>
          <td className="px-3 py-2 text-right font-semibold">${d.total_amount?.toLocaleString()}</td>
          <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${d.status === '已確認' ? 'bg-green-100 text-green-800' : d.status === '已失效' ? 'bg-gray-100 text-gray-800' : 'bg-yellow-100 text-yellow-800'}`}>{d.status}</span></td>
          <td className="px-3 py-2 text-center space-x-2">
            <button onClick={() => handleEdit(d)} className="text-blue-600 hover:underline">編輯</button>
            <button onClick={() => handleDelete(d.id!)} className="text-red-600 hover:underline">刪除</button>
          </td>
        </tr>))}
        {filtered.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">尚無報價單</td></tr>}</tbody></table>
      </div>
    </div>
  );
}

// Customer Select for Quotation
function CustomerSelectQuote({ value, onChange, onSelect }: { value: string; onChange: (v: string, n?: string) => void; onSelect?: (c: Customer | null) => void }) {
  const [list, setList] = useState<Customer[]>([]);
  useEffect(() => { supabase.from('customers').select('*').order('customer_id').then(({ data }) => setList(data || [])); }, []);
  const handleChange = (id: string) => {
    const found = list.find(c => c.customer_id === id);
    onChange(id, found?.short_name || found?.full_name);
    if (onSelect) onSelect(found || null);
  };
  return (
    <select value={value} onChange={e => handleChange(e.target.value)} className="w-full border rounded px-3 py-2 text-sm">
      <option value="">選擇客戶</option>
      {list.map(c => <option key={c.id} value={c.customer_id}>{c.customer_id} - {c.short_name || c.full_name}</option>)}
    </select>
  );
}
