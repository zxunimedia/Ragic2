import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import * as XLSX from 'xlsx';

interface Product {
  id: string;
  name: string;
  sku: string;
  unit: string;
}

interface BOMItem {
  id?: string;
  bom_id?: string;
  material_id: string;
  quantity: number;
  unit: string;
  notes: string;
  material?: Product;
}

interface BOM {
  id?: string;
  product_id: string;
  bom_name: string;
  version: string;
  status: string;
  notes: string;
  product?: Product;
}

interface Processing {
  id?: string;
  bom_id: string;
  processing_number: string;
  product_id: string;
  quantity: number;
  status: string;
  start_date: string;
  expected_end_date: string;
  actual_end_date: string;
  notes: string;
  bom?: BOM;
  product?: Product;
}

const BOM_STATUS = ['启用', '停用', '开发中'];
const PROCESSING_STATUS = ['加工中', '已完成', '已取消'];

// BOM主档管理页面
export function BOMMasterPage() {
  const [boms, setBoms] = useState<BOM[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<BOM | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<BOMItem[]>([]);

  const emptyBOM: BOM = {
    product_id: '',
    bom_name: '',
    version: '1.0',
    status: '启用',
    notes: ''
  };

  const [form, setForm] = useState<BOM>(emptyBOM);

  useEffect(() => { loadBOMs(); loadProducts(); }, []);

  const loadBOMs = async () => {
    const { data } = await supabase.from('bom_master').select('*, product:products(*)').order('created_at', { ascending: false });
    setBoms(data || []);
  };

  const loadProducts = async () => {
    const { data } = await supabase.from('products').select('*').order('name');
    setProducts(data || []);
  };

  const loadItems = async (bomId: string) => {
    const { data } = await supabase.from('bom_items').select('*, material:products(*)').eq('bom_id', bomId);
    setItems(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let bomId = editing?.id;
      if (editing?.id) {
        await supabase.from('bom_master').update(form).eq('id', editing.id);
      } else {
        const { data } = await supabase.from('bom_master').insert(form).select().single();
        bomId = data?.id;
      }

      if (bomId) {
        await supabase.from('bom_items').delete().eq('bom_id', bomId);
        if (items.length > 0) {
          await supabase.from('bom_items').insert(items.map(item => ({ ...item, bom_id: bomId })));
        }
      }

      setShowForm(false);
      setForm(emptyBOM);
      setItems([]);
      setEditing(null);
      loadBOMs();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (bom: BOM) => {
    setForm(bom);
    setEditing(bom);
    if (bom.id) await loadItems(bom.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此BOM吗？')) return;
    await supabase.from('bom_master').delete().eq('id', id);
    loadBOMs();
  };

  const addItem = () => {
    setItems([...items, { material_id: '', quantity: 0, unit: '', notes: '' }]);
  };

  const updateItem = (index: number, field: keyof BOMItem, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    if (field === 'material_id') {
      const mat = products.find(p => p.id === value);
      if (mat) newItems[index].unit = mat.unit || '';
    }
    setItems(newItems);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const filtered = boms.filter(b => 
    !search || b.bom_name.includes(search) || b.product?.name?.includes(search)
  );

  if (showForm) {
    return (
      <div className="p-6">
        <div className="max-w-5xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-6">{editing ? '编辑BOM' : '新增BOM'}</h2>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-1">BOM名称 *</label>
              <input type="text" value={form.bom_name} onChange={e => setForm({ ...form, bom_name: e.target.value })}
                className="w-full border rounded px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">产品 *</label>
              <select value={form.product_id} onChange={e => setForm({ ...form, product_id: e.target.value })}
                className="w-full border rounded px-3 py-2" required>
                <option value="">请选择</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">版本</label>
              <input type="text" value={form.version} onChange={e => setForm({ ...form, version: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">状态</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                className="w-full border rounded px-3 py-2">
                {BOM_STATUS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">备注</label>
              <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>
          </div>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium">原料明细</h3>
              <button onClick={addItem} className="text-sm bg-emerald-100 text-emerald-700 px-3 py-1 rounded hover:bg-emerald-200">
                + 新增原料
              </button>
            </div>
            <div className="border rounded overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left">原料</th>
                    <th className="px-3 py-2 text-left">数量</th>
                    <th className="px-3 py-2 text-left">单位</th>
                    <th className="px-3 py-2 text-left">备注</th>
                    <th className="px-3 py-2 text-center">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, i) => (
                    <tr key={i} className="border-t">
                      <td className="px-3 py-2">
                        <select value={item.material_id} onChange={e => updateItem(i, 'material_id', e.target.value)}
                          className="border rounded px-2 py-1 w-full">
                          <option value="">请选择</option>
                          {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <input type="number" step="0.0001" value={item.quantity} onChange={e => updateItem(i, 'quantity', parseFloat(e.target.value) || 0)}
                          className="border rounded px-2 py-1 w-full" />
                      </td>
                      <td className="px-3 py-2">
                        <input type="text" value={item.unit} onChange={e => updateItem(i, 'unit', e.target.value)}
                          className="border rounded px-2 py-1 w-full" />
                      </td>
                      <td className="px-3 py-2">
                        <input type="text" value={item.notes} onChange={e => updateItem(i, 'notes', e.target.value)}
                          className="border rounded px-2 py-1 w-full" />
                      </td>
                      <td className="px-3 py-2 text-center">
                        <button onClick={() => removeItem(i)} className="text-red-600 hover:underline text-sm">删除</button>
                      </td>
                    </tr>
                  ))}
                  {items.length === 0 && (
                    <tr><td colSpan={5} className="px-3 py-4 text-center text-gray-500">暂无原料明细</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={handleSubmit} disabled={loading}
              className="bg-emerald-600 text-white px-6 py-2 rounded hover:bg-emerald-700 disabled:opacity-50">
              {loading ? '保存中...' : '保存'}
            </button>
            <button onClick={() => { setShowForm(false); setForm(emptyBOM); setItems([]); setEditing(null); }}
              className="bg-gray-300 px-6 py-2 rounded hover:bg-gray-400">取消</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">BOM主档管理</h1>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700">
          + 新增BOM
        </button>
      </div>

      <div className="bg-white rounded-lg shadow mb-6 p-4">
        <input type="text" placeholder="搜索BOM名称或产品..." value={search} onChange={e => setSearch(e.target.value)}
          className="border rounded px-3 py-2 w-64" />
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">BOM名称</th>
              <th className="px-4 py-3 text-left">产品</th>
              <th className="px-4 py-3 text-left">版本</th>
              <th className="px-4 py-3 text-left">状态</th>
              <th className="px-4 py-3 text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(bom => (
              <tr key={bom.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">{bom.bom_name}</td>
                <td className="px-4 py-3">{bom.product?.name}</td>
                <td className="px-4 py-3">{bom.version}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded text-xs ${bom.status === '启用' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                    {bom.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => handleEdit(bom)} className="text-blue-600 hover:underline mr-3">编辑</button>
                  <button onClick={() => handleDelete(bom.id!)} className="text-red-600 hover:underline">删除</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">暂无数据</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// BOM展开计算页面
export function BOMCalculatorPage() {
  const [boms, setBoms] = useState<BOM[]>([]);
  const [selectedBom, setSelectedBom] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [items, setItems] = useState<BOMItem[]>([]);
  const [calculated, setCalculated] = useState<{material: Product; required: number; unit: string}[]>([]);

  useEffect(() => { loadBOMs(); }, []);

  const loadBOMs = async () => {
    const { data } = await supabase.from('bom_master').select('*, product:products(*)').eq('status', '启用').order('bom_name');
    setBoms(data || []);
  };

  const handleCalculate = async () => {
    if (!selectedBom) return;
    const { data } = await supabase.from('bom_items').select('*, material:products(*)').eq('bom_id', selectedBom);
    setItems(data || []);
    const calc = (data || []).map(item => ({
      material: item.material,
      required: item.quantity * quantity,
      unit: item.unit
    }));
    setCalculated(calc);
  };

  const exportToExcel = () => {
    const data = calculated.map(c => ({
      '原料名称': c.material?.name,
      '原料编号': c.material?.sku,
      '需求数量': c.required.toFixed(4),
      '单位': c.unit
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'BOM展开');
    XLSX.writeFile(wb, `BOM展开_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">BOM展开计算</h1>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">选择BOM</label>
            <select value={selectedBom} onChange={e => setSelectedBom(e.target.value)}
              className="w-full border rounded px-3 py-2">
              <option value="">请选择</option>
              {boms.map(b => <option key={b.id} value={b.id}>{b.bom_name} - {b.product?.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">生产数量</label>
            <input type="number" value={quantity} onChange={e => setQuantity(parseFloat(e.target.value) || 0)}
              className="w-full border rounded px-3 py-2" min="0" step="0.01" />
          </div>
          <div className="flex items-end">
            <button onClick={handleCalculate} className="bg-emerald-600 text-white px-6 py-2 rounded hover:bg-emerald-700">
              计算需求
            </button>
          </div>
        </div>
      </div>

      {calculated.length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-4 border-b flex justify-between items-center">
            <h3 className="font-medium">原料需求清单</h3>
            <button onClick={exportToExcel} className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200">
              导出Excel
            </button>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left">原料名称</th>
                <th className="px-4 py-3 text-left">原料编号</th>
                <th className="px-4 py-3 text-right">需求数量</th>
                <th className="px-4 py-3 text-left">单位</th>
              </tr>
            </thead>
            <tbody>
              {calculated.map((c, i) => (
                <tr key={i} className="border-t">
                  <td className="px-4 py-3">{c.material?.name}</td>
                  <td className="px-4 py-3">{c.material?.sku}</td>
                  <td className="px-4 py-3 text-right font-medium">{c.required.toFixed(4)}</td>
                  <td className="px-4 py-3">{c.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// 加工中单据页面
export function BOMProcessingPage() {
  const [records, setRecords] = useState<Processing[]>([]);
  const [boms, setBoms] = useState<BOM[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Processing | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');

  const emptyProcessing: Processing = {
    bom_id: '',
    processing_number: '',
    product_id: '',
    quantity: 0,
    status: '加工中',
    start_date: new Date().toISOString().split('T')[0],
    expected_end_date: '',
    actual_end_date: '',
    notes: ''
  };

  const [form, setForm] = useState<Processing>(emptyProcessing);

  useEffect(() => { loadRecords(); loadBOMs(); loadProducts(); }, []);

  const loadRecords = async () => {
    const { data } = await supabase.from('bom_processing').select('*, bom:bom_master(*), product:products(*)').order('created_at', { ascending: false });
    setRecords(data || []);
  };

  const loadBOMs = async () => {
    const { data } = await supabase.from('bom_master').select('*, product:products(*)').eq('status', '启用');
    setBoms(data || []);
  };

  const loadProducts = async () => {
    const { data } = await supabase.from('products').select('*');
    setProducts(data || []);
  };

  const generateNumber = () => {
    const date = new Date();
    return `PRC${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const finalForm = { ...form, processing_number: form.processing_number || generateNumber() };
      if (editing?.id) {
        await supabase.from('bom_processing').update(finalForm).eq('id', editing.id);
      } else {
        await supabase.from('bom_processing').insert(finalForm);
      }
      setShowForm(false);
      setForm(emptyProcessing);
      setEditing(null);
      loadRecords();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (rec: Processing) => {
    setForm(rec);
    setEditing(rec);
    setShowForm(true);
  };

  const handleBomChange = (bomId: string) => {
    const bom = boms.find(b => b.id === bomId);
    setForm({ ...form, bom_id: bomId, product_id: bom?.product_id || '' });
  };

  const filtered = records.filter(r => !statusFilter || r.status === statusFilter);

  if (showForm) {
    return (
      <div className="p-6">
        <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-6">{editing ? '编辑加工单据' : '新增加工单据'}</h2>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-1">单据编号</label>
              <input type="text" value={form.processing_number} onChange={e => setForm({ ...form, processing_number: e.target.value })}
                placeholder="自动生成" className="w-full border rounded px-3 py-2 bg-gray-50" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">BOM *</label>
              <select value={form.bom_id} onChange={e => handleBomChange(e.target.value)}
                className="w-full border rounded px-3 py-2" required>
                <option value="">请选择</option>
                {boms.map(b => <option key={b.id} value={b.id}>{b.bom_name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">产品</label>
              <select value={form.product_id} onChange={e => setForm({ ...form, product_id: e.target.value })}
                className="w-full border rounded px-3 py-2">
                <option value="">请选择</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">数量</label>
              <input type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: parseFloat(e.target.value) || 0 })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">开始日期</label>
              <input type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">预计完成日期</label>
              <input type="date" value={form.expected_end_date} onChange={e => setForm({ ...form, expected_end_date: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">状态</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                className="w-full border rounded px-3 py-2">
                {PROCESSING_STATUS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">实际完成日期</label>
              <input type="date" value={form.actual_end_date} onChange={e => setForm({ ...form, actual_end_date: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">备注</label>
              <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={handleSubmit} disabled={loading}
              className="bg-emerald-600 text-white px-6 py-2 rounded hover:bg-emerald-700 disabled:opacity-50">
              {loading ? '保存中...' : '保存'}
            </button>
            <button onClick={() => { setShowForm(false); setForm(emptyProcessing); setEditing(null); }}
              className="bg-gray-300 px-6 py-2 rounded hover:bg-gray-400">取消</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">加工中单据</h1>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700">
          + 新增单据
        </button>
      </div>

      <div className="bg-white rounded-lg shadow mb-6 p-4">
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded px-3 py-2">
          <option value="">全部状态</option>
          {PROCESSING_STATUS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">单据编号</th>
              <th className="px-4 py-3 text-left">BOM</th>
              <th className="px-4 py-3 text-left">产品</th>
              <th className="px-4 py-3 text-right">数量</th>
              <th className="px-4 py-3 text-left">开始日期</th>
              <th className="px-4 py-3 text-left">状态</th>
              <th className="px-4 py-3 text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(rec => (
              <tr key={rec.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">{rec.processing_number}</td>
                <td className="px-4 py-3">{rec.bom?.bom_name}</td>
                <td className="px-4 py-3">{rec.product?.name}</td>
                <td className="px-4 py-3 text-right">{rec.quantity}</td>
                <td className="px-4 py-3">{rec.start_date}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded text-xs ${
                    rec.status === '已完成' ? 'bg-green-100 text-green-700' :
                    rec.status === '加工中' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>{rec.status}</span>
                </td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => handleEdit(rec)} className="text-blue-600 hover:underline">编辑</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">暂无数据</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default BOMMasterPage;
