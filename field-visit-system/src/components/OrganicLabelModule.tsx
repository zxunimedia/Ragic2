import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';

const thStyle = "px-3 py-2 text-left text-white text-sm font-medium";
const thBg = "bg-green-600";

interface LabelImport {
  id?: string;
  import_date: string;
  supplier: string;
  roll_number: string;
  start_number: number;
  end_number: number;
  total_sheets?: number;
  remaining_sheets: number;
  notes: string;
  created_at?: string;
}

interface LabelTransfer {
  id?: string;
  transfer_date: string;
  from_roll: string;
  to_warehouse: string;
  quantity: number;
  transfer_person: string;
  notes: string;
}

interface LabelUsage {
  id?: string;
  usage_date: string;
  product_name: string;
  product_spec: string;
  weight: number;
  package_count: number;
  label_batch: string;
  label_start: number;
  label_end: number;
  sales_location: string;
  warehouse_id: string;
  source_type: string;
  source_doc_id?: string;
  source_doc_number: string;
  notes: string;
}

interface LabelScrap {
  id?: string;
  scrap_date: string;
  warehouse_id: string;
  scrap_reason: string;
  notes: string;
}

interface LabelScrapItem {
  label_number: number;
  import_batch: string;
}

interface Warehouse {
  id?: string;
  warehouse_id: string;
  warehouse_name: string;
}

interface SalesOrder {
  id: string;
  doc_number: string;
  order_date: string;
  customer_name: string;
}

interface SalesOrderItem {
  product_name: string;
  unit: string;
  qty: number;
}

// ==================== LABEL IMPORTS PAGE ====================
export function OrganicLabelImportsPage() {
  const [list, setList] = useState<LabelImport[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showBatchForm, setShowBatchForm] = useState(false);
  const [editing, setEditing] = useState<LabelImport | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const emptyDoc: LabelImport = {
    import_date: new Date().toISOString().split('T')[0],
    supplier: '',
    roll_number: '',
    start_number: 0,
    end_number: 0,
    remaining_sheets: 0,
    notes: ''
  };
  const [form, setForm] = useState<LabelImport>(emptyDoc);
  
  // 批次新增状态
  const [batchForm, setBatchForm] = useState({
    import_date: new Date().toISOString().split('T')[0],
    supplier: '',
    roll_prefix: 'R' + new Date().getFullYear(),
    roll_count: 1,
    sheets_per_roll: 1000,
    first_start_number: 1,
    notes: ''
  });
  const [batchPreview, setBatchPreview] = useState<LabelImport[]>([]);

  useEffect(() => { load(); }, []);

  const load = async () => {
    const { data } = await supabase.from('organic_label_imports').select('*').order('import_date', { ascending: false });
    setList(data || []);
  };

  const handleSubmit = async () => {
    if (!form.roll_number || form.start_number >= form.end_number) {
      alert('請填寫完整資料，結束號碼必須大於開始號碼');
      return;
    }
    setLoading(true);
    try {
      const totalSheets = form.end_number - form.start_number + 1;
      const payload = { ...form, remaining_sheets: editing ? form.remaining_sheets : totalSheets };
      if (editing?.id) {
        await supabase.from('organic_label_imports').update(payload).eq('id', editing.id);
      } else {
        await supabase.from('organic_label_imports').insert(payload);
      }
      setShowForm(false);
      setForm(emptyDoc);
      setEditing(null);
      load();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item: LabelImport) => {
    setForm(item);
    setEditing(item);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此進貨記錄嗎？')) return;
    await supabase.from('organic_label_imports').delete().eq('id', id);
    load();
  };

  // 生成批次预览
  const generateBatchPreview = () => {
    const rolls: LabelImport[] = [];
    let currentStart = batchForm.first_start_number;
    for (let i = 0; i < batchForm.roll_count; i++) {
      const rollNum = `${batchForm.roll_prefix}-${String(i + 1).padStart(3, '0')}`;
      const endNum = currentStart + batchForm.sheets_per_roll - 1;
      rolls.push({
        import_date: batchForm.import_date,
        supplier: batchForm.supplier,
        roll_number: rollNum,
        start_number: currentStart,
        end_number: endNum,
        remaining_sheets: batchForm.sheets_per_roll,
        notes: batchForm.notes
      });
      currentStart = endNum + 1;
    }
    setBatchPreview(rolls);
  };

  // 批次提交
  const handleBatchSubmit = async () => {
    if (batchPreview.length === 0) {
      alert('請先生成預覽');
      return;
    }
    setLoading(true);
    try {
      await supabase.from('organic_label_imports').insert(batchPreview);
      setShowBatchForm(false);
      setBatchPreview([]);
      setBatchForm({
        import_date: new Date().toISOString().split('T')[0],
        supplier: '',
        roll_prefix: 'R' + new Date().getFullYear(),
        roll_count: 1,
        sheets_per_roll: 1000,
        first_start_number: 1,
        notes: ''
      });
      load();
    } finally {
      setLoading(false);
    }
  };

  const filtered = list.filter(d =>
    (d.roll_number || '').includes(search) ||
    (d.supplier || '').includes(search)
  );

  const totalRemaining = filtered.reduce((sum, item) => sum + (item.remaining_sheets || 0), 0);

  // 批次新增表单
  if (showBatchForm) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">批次新增標章進貨</h2>
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">進貨日期 *</label>
          <input type="date" value={batchForm.import_date} onChange={e => setBatchForm({...batchForm, import_date: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">供應商 *</label>
          <input value={batchForm.supplier} onChange={e => setBatchForm({...batchForm, supplier: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">捲號前綴</label>
          <input value={batchForm.roll_prefix} onChange={e => setBatchForm({...batchForm, roll_prefix: e.target.value})} placeholder="例：R2024" className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">捲數 *</label>
          <input type="number" value={batchForm.roll_count} onChange={e => setBatchForm({...batchForm, roll_count: parseInt(e.target.value) || 1})} min={1} max={100} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">每捲張數</label>
          <input type="number" value={batchForm.sheets_per_roll} onChange={e => setBatchForm({...batchForm, sheets_per_roll: parseInt(e.target.value) || 1000})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">第一捲開始號碼</label>
          <input type="number" value={batchForm.first_start_number} onChange={e => setBatchForm({...batchForm, first_start_number: parseInt(e.target.value) || 1})} className="w-full border rounded px-3 py-2" />
        </div>
        <div className="col-span-3">
          <label className="block text-sm font-medium mb-1">備註</label>
          <input value={batchForm.notes} onChange={e => setBatchForm({...batchForm, notes: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
      </div>
      <div className="mb-4">
        <button onClick={generateBatchPreview} className="bg-blue-600 text-white px-4 py-2 rounded">生成預覽</button>
      </div>
      {batchPreview.length > 0 && (
        <div className="mb-6">
          <h3 className="font-semibold mb-2">預覽 ({batchPreview.length} 捲)</h3>
          <div className="max-h-64 overflow-y-auto border rounded">
            <table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0"><tr>
              <th className="px-2 py-1 text-left">捲號</th>
              <th className="px-2 py-1 text-left">開始號碼</th>
              <th className="px-2 py-1 text-left">結束號碼</th>
              <th className="px-2 py-1 text-left">張數</th>
            </tr></thead><tbody>
              {batchPreview.map((r, i) => (
                <tr key={i} className="border-t">
                  <td className="px-2 py-1 font-medium">{r.roll_number}</td>
                  <td className="px-2 py-1">{r.start_number.toLocaleString()}</td>
                  <td className="px-2 py-1">{r.end_number.toLocaleString()}</td>
                  <td className="px-2 py-1">{(r.end_number - r.start_number + 1).toLocaleString()}</td>
                </tr>
              ))}
            </tbody></table>
          </div>
        </div>
      )}
      <div className="flex gap-4 justify-end pt-4 border-t">
        <button onClick={() => { setShowBatchForm(false); setBatchPreview([]); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleBatchSubmit} disabled={loading || batchPreview.length === 0} className="px-6 py-2 bg-green-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : `確認新增 ${batchPreview.length} 捲`}</button>
      </div>
    </div></div>
  );

  if (showForm) return (
    <div className="p-6"><div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯標章進貨' : '新增標章進貨'}</h2>
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">進貨日期 *</label>
          <input type="date" value={form.import_date} onChange={e => setForm({...form, import_date: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">供應商 *</label>
          <input value={form.supplier} onChange={e => setForm({...form, supplier: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">捲號 *</label>
          <input value={form.roll_number} onChange={e => setForm({...form, roll_number: e.target.value})} placeholder="例：R2024001" className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">開始號碼 *</label>
          <input type="number" value={form.start_number} onChange={e => setForm({...form, start_number: parseInt(e.target.value) || 0})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">結束號碼 *</label>
          <input type="number" value={form.end_number} onChange={e => setForm({...form, end_number: parseInt(e.target.value) || 0})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">總張數</label>
          <input value={form.end_number - form.start_number + 1 > 0 ? form.end_number - form.start_number + 1 : 0} disabled className="w-full border rounded px-3 py-2 bg-gray-100" />
        </div>
        {editing && (
          <div>
            <label className="block text-sm font-medium mb-1">剩餘張數</label>
            <input type="number" value={form.remaining_sheets} onChange={e => setForm({...form, remaining_sheets: parseInt(e.target.value) || 0})} className="w-full border rounded px-3 py-2" />
          </div>
        )}
        <div className="col-span-2">
          <label className="block text-sm font-medium mb-1">備註</label>
          <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} />
        </div>
      </div>
      <div className="flex gap-4 justify-end pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyDoc); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading} className="px-6 py-2 bg-green-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">標章進貨管理</h1>
        <div className="flex gap-3">
          <button onClick={() => setShowBatchForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">批次新增</button>
          <button onClick={() => setShowForm(true)} className="bg-green-600 text-white px-4 py-2 rounded-lg">+ 單筆新增</button>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">總捲數</div>
          <div className="text-2xl font-bold text-green-600">{filtered.length} 捲</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">剩餘總張數</div>
          <div className="text-2xl font-bold text-blue-600">{totalRemaining.toLocaleString()} 張</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">每捲張數</div>
          <div className="text-2xl font-bold text-gray-600">1,000 張</div>
        </div>
      </div>
      <div className="mb-4">
        <input placeholder="搜尋捲號/供應商..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr>
          <th className={thStyle}>進貨日期</th>
          <th className={thStyle}>供應商</th>
          <th className={thStyle}>捲號</th>
          <th className={thStyle}>開始號碼</th>
          <th className={thStyle}>結束號碼</th>
          <th className={thStyle}>總張數</th>
          <th className={thStyle}>剩餘張數</th>
          <th className={thStyle}>備註</th>
          <th className={`${thStyle} text-center`}>操作</th>
        </tr></thead><tbody>
          {filtered.map(item => (
            <tr key={item.id} className="border-t hover:bg-gray-50">
              <td className="px-3 py-2">{item.import_date}</td>
              <td className="px-3 py-2">{item.supplier}</td>
              <td className="px-3 py-2 font-medium">{item.roll_number}</td>
              <td className="px-3 py-2">{item.start_number?.toLocaleString()}</td>
              <td className="px-3 py-2">{item.end_number?.toLocaleString()}</td>
              <td className="px-3 py-2">{((item.end_number || 0) - (item.start_number || 0) + 1).toLocaleString()}</td>
              <td className="px-3 py-2">
                <span className={`px-2 py-1 rounded text-sm ${item.remaining_sheets > 100 ? 'bg-green-100 text-green-800' : item.remaining_sheets > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                  {item.remaining_sheets?.toLocaleString()}
                </span>
              </td>
              <td className="px-3 py-2">{item.notes}</td>
              <td className="px-3 py-2 text-center space-x-2">
                <button onClick={() => handleEdit(item)} className="text-blue-600 hover:underline">編輯</button>
                <button onClick={() => handleDelete(item.id!)} className="text-red-600 hover:underline">刪除</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">尚無進貨資料</td></tr>}
        </tbody></table>
      </div>
    </div>
  );
}

// ==================== LABEL INVENTORY & TRANSFER PAGE ====================
export function OrganicLabelInventoryPage() {
  const [imports, setImports] = useState<LabelImport[]>([]);
  const [transfers, setTransfers] = useState<LabelTransfer[]>([]);
  const [showTransferForm, setShowTransferForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const emptyTransfer: LabelTransfer = {
    transfer_date: new Date().toISOString().split('T')[0],
    from_roll: '',
    to_warehouse: '',
    quantity: 0,
    transfer_person: '',
    notes: ''
  };
  const [transferForm, setTransferForm] = useState<LabelTransfer>(emptyTransfer);

  useEffect(() => { load(); }, []);

  const load = async () => {
    const [importsRes, transfersRes] = await Promise.all([
      supabase.from('organic_label_imports').select('*').order('import_date', { ascending: false }),
      supabase.from('organic_label_transfers').select('*').order('transfer_date', { ascending: false }).limit(50)
    ]);
    setImports(importsRes.data || []);
    setTransfers(transfersRes.data || []);
  };

  const handleTransfer = async () => {
    if (!transferForm.from_roll || !transferForm.to_warehouse || transferForm.quantity <= 0) {
      alert('請填寫完整資料');
      return;
    }
    const sourceRoll = imports.find(i => i.roll_number === transferForm.from_roll);
    if (!sourceRoll || (sourceRoll.remaining_sheets || 0) < transferForm.quantity) {
      alert('該捲剩餘張數不足');
      return;
    }
    setLoading(true);
    try {
      await supabase.from('organic_label_transfers').insert(transferForm);
      await supabase.from('organic_label_imports').update({
        remaining_sheets: (sourceRoll.remaining_sheets || 0) - transferForm.quantity
      }).eq('id', sourceRoll.id);
      setShowTransferForm(false);
      setTransferForm(emptyTransfer);
      load();
    } finally {
      setLoading(false);
    }
  };

  const activeRolls = imports.filter(i => (i.remaining_sheets || 0) > 0);

  if (showTransferForm) return (
    <div className="p-6"><div className="max-w-xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">標章調撥</h2>
      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">調撥日期</label>
          <input type="date" value={transferForm.transfer_date} onChange={e => setTransferForm({...transferForm, transfer_date: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">來源捲號 *</label>
          <select value={transferForm.from_roll} onChange={e => setTransferForm({...transferForm, from_roll: e.target.value})} className="w-full border rounded px-3 py-2">
            <option value="">-- 選擇捲號 --</option>
            {activeRolls.map(r => (
              <option key={r.id} value={r.roll_number}>{r.roll_number} (剩餘: {r.remaining_sheets})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">調撥至倉庫 *</label>
          <input value={transferForm.to_warehouse} onChange={e => setTransferForm({...transferForm, to_warehouse: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">數量 *</label>
          <input type="number" value={transferForm.quantity} onChange={e => setTransferForm({...transferForm, quantity: parseInt(e.target.value) || 0})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">經手人</label>
          <input value={transferForm.transfer_person} onChange={e => setTransferForm({...transferForm, transfer_person: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">備註</label>
          <input value={transferForm.notes} onChange={e => setTransferForm({...transferForm, notes: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
      </div>
      <div className="flex gap-4 justify-end pt-4 border-t">
        <button onClick={() => { setShowTransferForm(false); setTransferForm(emptyTransfer); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleTransfer} disabled={loading} className="px-6 py-2 bg-green-600 text-white rounded disabled:opacity-50">{loading ? '處理中...' : '確認調撥'}</button>
      </div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">標章庫存與調撥</h1>
        <button onClick={() => setShowTransferForm(true)} className="bg-green-600 text-white px-4 py-2 rounded-lg">+ 新增調撥</button>
      </div>

      <h2 className="text-lg font-semibold mb-4">各捲庫存狀況</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {imports.map(item => (
          <div key={item.id} className={`bg-white rounded-lg shadow p-4 border-l-4 ${(item.remaining_sheets || 0) > 100 ? 'border-green-500' : (item.remaining_sheets || 0) > 0 ? 'border-yellow-500' : 'border-red-500'}`}>
            <div className="flex justify-between items-start mb-2">
              <div className="font-bold text-lg">{item.roll_number}</div>
              <span className={`px-2 py-1 rounded text-xs ${(item.remaining_sheets || 0) > 100 ? 'bg-green-100 text-green-800' : (item.remaining_sheets || 0) > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                {(item.remaining_sheets || 0) > 0 ? '有庫存' : '已用完'}
              </span>
            </div>
            <div className="text-sm text-gray-600 space-y-1">
              <div>號碼範圍: {item.start_number?.toLocaleString()} ~ {item.end_number?.toLocaleString()}</div>
              <div>剩餘: <span className="font-semibold text-blue-600">{item.remaining_sheets?.toLocaleString()}</span> 張</div>
              <div>供應商: {item.supplier}</div>
            </div>
          </div>
        ))}
        {imports.length === 0 && <div className="col-span-full text-center py-8 text-gray-500">尚無庫存資料</div>}
      </div>

      <h2 className="text-lg font-semibold mb-4">近期調撥記錄</h2>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr>
          <th className={thStyle}>調撥日期</th>
          <th className={thStyle}>來源捲號</th>
          <th className={thStyle}>調撥至</th>
          <th className={thStyle}>數量</th>
          <th className={thStyle}>經手人</th>
          <th className={thStyle}>備註</th>
        </tr></thead><tbody>
          {transfers.map(t => (
            <tr key={t.id} className="border-t hover:bg-gray-50">
              <td className="px-3 py-2">{t.transfer_date}</td>
              <td className="px-3 py-2">{t.from_roll}</td>
              <td className="px-3 py-2">{t.to_warehouse}</td>
              <td className="px-3 py-2">{t.quantity}</td>
              <td className="px-3 py-2">{t.transfer_person}</td>
              <td className="px-3 py-2">{t.notes}</td>
            </tr>
          ))}
          {transfers.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">尚無調撥記錄</td></tr>}
        </tbody></table>
      </div>
    </div>
  );
}

// ==================== LABEL USAGE PAGE (DO10-1) ====================
export function OrganicLabelUsagePage() {
  const [usages, setUsages] = useState<LabelUsage[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showImportFromSales, setShowImportFromSales] = useState(false);
  const [editing, setEditing] = useState<LabelUsage | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [imports, setImports] = useState<LabelImport[]>([]);

  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

  const emptyDoc: LabelUsage = {
    usage_date: new Date().toISOString().split('T')[0],
    product_name: '',
    product_spec: '',
    weight: 0,
    package_count: 0,
    label_batch: '',
    label_start: 0,
    label_end: 0,
    sales_location: '',
    warehouse_id: '',
    source_type: 'manual',
    source_doc_number: '',
    notes: ''
  };
  const [form, setForm] = useState<LabelUsage>(emptyDoc);

  useEffect(() => { load(); }, [dateFrom, dateTo]);

  const load = async () => {
    let q = supabase.from('organic_label_usage').select('*').order('usage_date', { ascending: false });
    if (dateFrom) q = q.gte('usage_date', dateFrom);
    if (dateTo) q = q.lte('usage_date', dateTo);
    const [usageRes, salesRes, importsRes, warehouseRes] = await Promise.all([
      q,
      supabase.from('sales_orders').select('id, doc_number, order_date, customer_name').order('order_date', { ascending: false }).limit(100),
      supabase.from('organic_label_imports').select('*').gt('remaining_sheets', 0),
      supabase.from('warehouses').select('*').eq('status', '啟用').order('warehouse_id')
    ]);
    setUsages(usageRes.data || []);
    setSalesOrders(salesRes.data || []);
    setImports(importsRes.data || []);
    setWarehouses(warehouseRes.data || []);
  };

  const handleSubmit = async () => {
    if (!form.product_name || !form.label_batch || form.label_start >= form.label_end) {
      alert('請填寫完整資料');
      return;
    }
    setLoading(true);
    try {
      const usedCount = form.label_end - form.label_start + 1;
      if (editing?.id) {
        await supabase.from('organic_label_usage').update(form).eq('id', editing.id);
      } else {
        await supabase.from('organic_label_usage').insert(form);
        // 扣除標章庫存
        const roll = imports.find(i => i.roll_number === form.label_batch);
        if (roll) {
          await supabase.from('organic_label_imports').update({
            remaining_sheets: Math.max(0, (roll.remaining_sheets || 0) - usedCount)
          }).eq('id', roll.id);
        }
      }
      setShowForm(false);
      setForm(emptyDoc);
      setEditing(null);
      load();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item: LabelUsage) => {
    setForm(item);
    setEditing(item);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此使用記錄嗎？')) return;
    await supabase.from('organic_label_usage').delete().eq('id', id);
    load();
  };

  const handleImportFromSales = async (order: SalesOrder) => {
    // 從銷貨單抓取資料
    const { data: items } = await supabase.from('sales_order_items').select('*').eq('sales_order_id', order.id);
    if (!items || items.length === 0) {
      alert('此銷貨單沒有明細項目');
      return;
    }
    // 預填表單
    const firstItem = items[0];
    setForm({
      ...emptyDoc,
      usage_date: order.order_date,
      product_name: firstItem.product_name || '',
      product_spec: firstItem.unit || '',
      package_count: items.reduce((sum: number, i: SalesOrderItem) => sum + (i.qty || 0), 0),
      sales_location: order.customer_name || '',
      source_type: 'sales',
      source_doc_id: order.id,
      source_doc_number: order.doc_number
    });
    setShowImportFromSales(false);
    setShowForm(true);
  };

  const filtered = usages.filter(u =>
    (u.product_name || '').includes(search) ||
    (u.label_batch || '').includes(search) ||
    (u.sales_location || '').includes(search)
  );

  // 從銷貨單匯入對話框
  if (showImportFromSales) return (
    <div className="p-6"><div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between mb-6">
        <h2 className="text-xl font-bold">從銷貨單匯入</h2>
        <button onClick={() => setShowImportFromSales(false)} className="text-gray-500">X</button>
      </div>
      <p className="text-gray-600 mb-4">選擇一筆銷貨單來匯入使用記錄：</p>
      <div className="max-h-96 overflow-y-auto border rounded">
        <table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0"><tr>
          <th className="px-3 py-2 text-left">銷貨單號</th>
          <th className="px-3 py-2 text-left">日期</th>
          <th className="px-3 py-2 text-left">客戶</th>
          <th className="px-3 py-2 text-center">操作</th>
        </tr></thead><tbody>
          {salesOrders.map(order => (
            <tr key={order.id} className="border-t hover:bg-gray-50">
              <td className="px-3 py-2 font-medium">{order.doc_number}</td>
              <td className="px-3 py-2">{order.order_date}</td>
              <td className="px-3 py-2">{order.customer_name}</td>
              <td className="px-3 py-2 text-center">
                <button onClick={() => handleImportFromSales(order)} className="text-blue-600 hover:underline">選取</button>
              </td>
            </tr>
          ))}
        </tbody></table>
      </div>
    </div></div>
  );

  // 表單
  if (showForm) return (
    <div className="p-6"><div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯使用記錄' : '新增使用記錄'}</h2>
      {form.source_type === 'sales' && form.source_doc_number && (
        <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-4 text-sm">
          來源：銷貨單 {form.source_doc_number}
        </div>
      )}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">日期 *</label>
          <input type="date" value={form.usage_date} onChange={e => setForm({...form, usage_date: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">產品名稱 *</label>
          <input value={form.product_name} onChange={e => setForm({...form, product_name: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">產品規格 (公克)</label>
          <input value={form.product_spec} onChange={e => setForm({...form, product_spec: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">重量</label>
          <input type="number" value={form.weight} onChange={e => setForm({...form, weight: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">包數</label>
          <input type="number" value={form.package_count} onChange={e => setForm({...form, package_count: parseInt(e.target.value) || 0})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">標章批號 *</label>
          <select value={form.label_batch} onChange={e => setForm({...form, label_batch: e.target.value})} className="w-full border rounded px-3 py-2">
            <option value="">-- 選擇捲號 --</option>
            {imports.map(r => (
              <option key={r.id} value={r.roll_number}>{r.roll_number} (剩餘: {r.remaining_sheets})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">開始號碼 *</label>
          <input type="number" value={form.label_start} onChange={e => setForm({...form, label_start: parseInt(e.target.value) || 0})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">結束號碼 *</label>
          <input type="number" value={form.label_end} onChange={e => setForm({...form, label_end: parseInt(e.target.value) || 0})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">使用張數</label>
          <input value={form.label_end - form.label_start + 1 > 0 ? form.label_end - form.label_start + 1 : 0} disabled className="w-full border rounded px-3 py-2 bg-gray-100" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">銷售地點/對象</label>
          <input value={form.sales_location} onChange={e => setForm({...form, sales_location: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">倉庫</label>
          <select value={form.warehouse_id} onChange={e => setForm({...form, warehouse_id: e.target.value})} className="w-full border rounded px-3 py-2">
            <option value="">-- 選擇倉庫 --</option>
            {warehouses.map(w => <option key={w.id} value={w.warehouse_id}>{w.warehouse_id} {w.warehouse_name}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium mb-1">備註</label>
          <input value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
      </div>
      <div className="flex gap-4 justify-end pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyDoc); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading} className="px-6 py-2 bg-green-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">標章使用記錄表 (DO10-1)</h1>
        <div className="flex gap-3">
          <button onClick={() => setShowImportFromSales(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">從銷貨單匯入</button>
          <button onClick={() => setShowForm(true)} className="bg-green-600 text-white px-4 py-2 rounded-lg">+ 手動新增</button>
        </div>
      </div>
      <div className="flex flex-wrap gap-4 mb-4">
        <input placeholder="搜尋產品/批號/地點..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">日期:</span>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border rounded px-3 py-2" />
          <span>~</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border rounded px-3 py-2" />
        </div>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr>
          <th className={thStyle}>日期</th>
          <th className={thStyle}>產品名稱</th>
          <th className={thStyle}>規格</th>
          <th className={thStyle}>重量</th>
          <th className={thStyle}>包數</th>
          <th className={thStyle}>標章批號</th>
          <th className={thStyle}>號碼範圍</th>
          <th className={thStyle}>銷售地點/對象</th>
          <th className={thStyle}>倉庫</th>
          <th className={thStyle}>來源</th>
          <th className={`${thStyle} text-center`}>操作</th>
        </tr></thead><tbody>
          {filtered.map(item => (
            <tr key={item.id} className="border-t hover:bg-gray-50">
              <td className="px-3 py-2">{item.usage_date}</td>
              <td className="px-3 py-2">{item.product_name}</td>
              <td className="px-3 py-2">{item.product_spec}</td>
              <td className="px-3 py-2">{item.weight}</td>
              <td className="px-3 py-2">{item.package_count}</td>
              <td className="px-3 py-2 font-medium">{item.label_batch}</td>
              <td className="px-3 py-2">{item.label_start}~{item.label_end}</td>
              <td className="px-3 py-2">{item.sales_location}</td>
              <td className="px-3 py-2">{item.warehouse_id}</td>
              <td className="px-3 py-2">
                <span className={`px-2 py-1 rounded text-xs ${item.source_type === 'sales' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100'}`}>
                  {item.source_type === 'sales' ? '銷貨單' : '手動'}
                </span>
              </td>
              <td className="px-3 py-2 text-center space-x-2">
                <button onClick={() => handleEdit(item)} className="text-blue-600 hover:underline">編輯</button>
                <button onClick={() => handleDelete(item.id!)} className="text-red-600 hover:underline">刪除</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={11} className="px-4 py-8 text-center text-gray-500">尚無使用記錄</td></tr>}
        </tbody></table>
      </div>
      <div className="mt-4 text-sm text-gray-500">共 {filtered.length} 筆記錄</div>
    </div>
  );
}


// ==================== LABEL SCRAP PAGE ====================
const SCRAP_REASONS = ['破損', '污損', '過期', '其他'];

export function OrganicLabelScrapPage() {
  const [list, setList] = useState<(LabelScrap & { items?: LabelScrapItem[] })[]>([]);
  const [imports, setImports] = useState<LabelImport[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const emptyDoc: LabelScrap = {
    scrap_date: new Date().toISOString().split('T')[0],
    warehouse_id: '',
    scrap_reason: '破損',
    notes: ''
  };
  const [form, setForm] = useState<LabelScrap>(emptyDoc);
  const [items, setItems] = useState<LabelScrapItem[]>([{ label_number: 0, import_batch: '' }]);

  useEffect(() => { load(); }, []);

  const load = async () => {
    const [scrapRes, importsRes, warehouseRes] = await Promise.all([
      supabase.from('organic_label_scraps').select('*').order('scrap_date', { ascending: false }),
      supabase.from('organic_label_imports').select('*').order('roll_number'),
      supabase.from('warehouses').select('*').eq('status', '啟用').order('warehouse_id')
    ]);
    // Load items for each scrap
    const scraps = scrapRes.data || [];
    for (const scrap of scraps) {
      const { data: scrapItems } = await supabase.from('organic_label_scrap_items').select('*').eq('scrap_id', scrap.id);
      scrap.items = scrapItems || [];
    }
    setList(scraps);
    setImports(importsRes.data || []);
    setWarehouses(warehouseRes.data || []);
  };

  const handleSubmit = async () => {
    const validItems = items.filter(i => i.label_number > 0 && i.import_batch);
    if (validItems.length === 0) {
      alert('請至少填寫一筆報廢標章明細');
      return;
    }
    setLoading(true);
    try {
      const { data: scrap } = await supabase.from('organic_label_scraps').insert(form).select().single();
      if (scrap) {
        await supabase.from('organic_label_scrap_items').insert(
          validItems.map(i => ({ scrap_id: scrap.id, label_number: i.label_number, import_batch: i.import_batch }))
        );
        // Deduct from imports
        const batchCounts: Record<string, number> = {};
        validItems.forEach(i => { batchCounts[i.import_batch] = (batchCounts[i.import_batch] || 0) + 1; });
        for (const [batch, count] of Object.entries(batchCounts)) {
          const roll = imports.find(r => r.roll_number === batch);
          if (roll) {
            await supabase.from('organic_label_imports').update({
              remaining_sheets: Math.max(0, (roll.remaining_sheets || 0) - count)
            }).eq('id', roll.id);
          }
        }
      }
      setShowForm(false);
      setForm(emptyDoc);
      setItems([{ label_number: 0, import_batch: '' }]);
      load();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此報廢記錄嗎？')) return;
    await supabase.from('organic_label_scrap_items').delete().eq('scrap_id', id);
    await supabase.from('organic_label_scraps').delete().eq('id', id);
    load();
  };

  const addItem = () => setItems([...items, { label_number: 0, import_batch: '' }]);
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i: number, field: keyof LabelScrapItem, val: string | number) => {
    const newItems = [...items];
    (newItems[i] as Record<string, unknown>)[field] = val;
    setItems(newItems);
  };

  const filtered = list.filter(s =>
    (s.scrap_reason || '').includes(search) ||
    (s.warehouse_id || '').includes(search) ||
    (s.notes || '').includes(search)
  );

  if (showForm) return (
    <div className="p-6"><div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">新增報廢記錄</h2>
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">日期 *</label>
          <input type="date" value={form.scrap_date} onChange={e => setForm({...form, scrap_date: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">倉庫</label>
          <select value={form.warehouse_id} onChange={e => setForm({...form, warehouse_id: e.target.value})} className="w-full border rounded px-3 py-2">
            <option value="">-- 選擇倉庫 --</option>
            {warehouses.map(w => <option key={w.id} value={w.warehouse_id}>{w.warehouse_id} {w.warehouse_name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">報廢原因 *</label>
          <select value={form.scrap_reason} onChange={e => setForm({...form, scrap_reason: e.target.value})} className="w-full border rounded px-3 py-2">
            {SCRAP_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">備註</label>
          <input value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" />
        </div>
      </div>
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <label className="font-medium">報廢標章明細</label>
          <button type="button" onClick={addItem} className="px-3 py-1 bg-green-600 text-white rounded text-sm">+ 新增一行</button>
        </div>
        <p className="text-xs text-gray-500 mb-2">因報廢標章會跳號，請逐行輸入每個報廢的標章號碼</p>
        <div className="border rounded overflow-hidden">
          <table className="w-full text-sm"><thead className="bg-gray-100"><tr>
            <th className="px-3 py-2 text-left">標章號碼</th>
            <th className="px-3 py-2 text-left">進貨批次</th>
            <th className="px-3 py-2 w-16"></th>
          </tr></thead><tbody>
            {items.map((item, i) => (
              <tr key={i} className="border-t">
                <td className="p-1"><input type="number" value={item.label_number || ''} onChange={e => updateItem(i, 'label_number', parseInt(e.target.value) || 0)} placeholder="標章號碼" className="w-full border rounded px-2 py-1" /></td>
                <td className="p-1">
                  <select value={item.import_batch} onChange={e => updateItem(i, 'import_batch', e.target.value)} className="w-full border rounded px-2 py-1">
                    <option value="">選擇批次</option>
                    {imports.map(r => <option key={r.id} value={r.roll_number}>{r.roll_number}</option>)}
                  </select>
                </td>
                <td className="p-1 text-center">
                  {items.length > 1 && <button type="button" onClick={() => removeItem(i)} className="text-red-600 hover:underline text-xs">刪除</button>}
                </td>
              </tr>
            ))}
          </tbody></table>
        </div>
      </div>
      <div className="flex gap-4 justify-end pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyDoc); setItems([{ label_number: 0, import_batch: '' }]); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading} className="px-6 py-2 bg-green-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">標章報廢記錄</h1>
        <button onClick={() => setShowForm(true)} className="bg-green-600 text-white px-4 py-2 rounded-lg">+ 新增報廢</button>
      </div>
      <div className="mb-4">
        <input placeholder="搜尋..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className={thBg}><tr>
          <th className={thStyle}>日期</th>
          <th className={thStyle}>倉庫</th>
          <th className={thStyle}>報廢原因</th>
          <th className={thStyle}>報廢標章</th>
          <th className={thStyle}>備註</th>
          <th className={`${thStyle} text-center`}>操作</th>
        </tr></thead><tbody>
          {filtered.map(item => (
            <tr key={item.id} className="border-t hover:bg-gray-50">
              <td className="px-3 py-2">{item.scrap_date}</td>
              <td className="px-3 py-2">{item.warehouse_id}</td>
              <td className="px-3 py-2">{item.scrap_reason}</td>
              <td className="px-3 py-2">
                <div className="flex flex-wrap gap-1">
                  {(item.items || []).map((si, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-red-100 text-red-800 rounded text-xs">
                      {si.label_number} ({si.import_batch})
                    </span>
                  ))}
                </div>
              </td>
              <td className="px-3 py-2">{item.notes}</td>
              <td className="px-3 py-2 text-center">
                <button onClick={() => handleDelete(item.id!)} className="text-red-600 hover:underline">刪除</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">尚無報廢記錄</td></tr>}
        </tbody></table>
      </div>
      <div className="mt-4 text-sm text-gray-500">共 {filtered.length} 筆記錄</div>
    </div>
  );
}
