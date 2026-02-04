import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import QRCode from 'qrcode';
import * as XLSX from 'xlsx';

interface Product {
  id: string;
  name: string;
  sku: string;
  unit: string;
  ingredients?: string;
  net_weight?: string;
}

interface BOM {
  id: string;
  bom_name: string;
  product_id: string;
  product?: Product;
}

interface WorkOrder {
  id?: string;
  order_number: string;
  product_id: string;
  bom_id: string;
  quantity: number;
  status: string;
  planned_date: string;
  actual_start_date: string;
  actual_end_date: string;
  batch_number: string;
  production_date: string;
  expiry_date: string;
  notes: string;
  product?: Product;
  bom?: BOM;
}

const WORK_ORDER_STATUS = ['待生产', '生产中', '已完成', '已取消'];

// 工单管理页面
export function WorkOrderPage({ onPrintLabel }: { onPrintLabel?: (order: WorkOrder) => void }) {
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [boms, setBoms] = useState<BOM[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<WorkOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const emptyOrder: WorkOrder = {
    order_number: '',
    product_id: '',
    bom_id: '',
    quantity: 0,
    status: '待生产',
    planned_date: new Date().toISOString().split('T')[0],
    actual_start_date: '',
    actual_end_date: '',
    batch_number: '',
    production_date: new Date().toISOString().split('T')[0],
    expiry_date: '',
    notes: ''
  };

  const [form, setForm] = useState<WorkOrder>(emptyOrder);

  useEffect(() => { loadOrders(); loadProducts(); loadBOMs(); }, []);

  const loadOrders = async () => {
    const { data } = await supabase.from('work_orders').select('*, product:products(*), bom:bom_master(*)').order('created_at', { ascending: false });
    setOrders(data || []);
  };

  const loadProducts = async () => {
    const { data } = await supabase.from('products').select('*').order('name');
    setProducts(data || []);
  };

  const loadBOMs = async () => {
    const { data } = await supabase.from('bom_master').select('*, product:products(*)').eq('status', '启用');
    setBoms(data || []);
  };

  const generateOrderNumber = () => {
    const date = new Date();
    return `WO${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
  };

  const generateBatchNumber = () => {
    const date = new Date();
    return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const finalForm = {
        ...form,
        order_number: form.order_number || generateOrderNumber(),
        batch_number: form.batch_number || generateBatchNumber()
      };
      if (editing?.id) {
        await supabase.from('work_orders').update(finalForm).eq('id', editing.id);
      } else {
        await supabase.from('work_orders').insert(finalForm);
      }
      setShowForm(false);
      setForm(emptyOrder);
      setEditing(null);
      loadOrders();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (order: WorkOrder) => {
    setForm(order);
    setEditing(order);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此工单吗？')) return;
    await supabase.from('work_orders').delete().eq('id', id);
    loadOrders();
  };

  const handleProductChange = (productId: string) => {
    const matchingBom = boms.find(b => b.product_id === productId);
    setForm({ ...form, product_id: productId, bom_id: matchingBom?.id || '' });
  };

  const exportToExcel = () => {
    const data = filtered.map(o => ({
      '工单号': o.order_number,
      '产品': o.product?.name,
      '数量': o.quantity,
      '批号': o.batch_number,
      '生产日期': o.production_date,
      '有效期限': o.expiry_date,
      '状态': o.status,
      '计划日期': o.planned_date
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '工单');
    XLSX.writeFile(wb, `工单_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const filtered = orders.filter(o =>
    (!search || o.order_number.includes(search) || o.product?.name?.includes(search) || o.batch_number?.includes(search)) &&
    (!statusFilter || o.status === statusFilter)
  );

  if (showForm) {
    return (
      <div className="p-6">
        <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-6">{editing ? '编辑工单' : '新增工单'}</h2>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-1">工单号</label>
              <input type="text" value={form.order_number} onChange={e => setForm({ ...form, order_number: e.target.value })}
                placeholder="自动生成" className="w-full border rounded px-3 py-2 bg-gray-50" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">产品 *</label>
              <select value={form.product_id} onChange={e => handleProductChange(e.target.value)}
                className="w-full border rounded px-3 py-2" required>
                <option value="">请选择</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">BOM</label>
              <select value={form.bom_id} onChange={e => setForm({ ...form, bom_id: e.target.value })}
                className="w-full border rounded px-3 py-2">
                <option value="">请选择</option>
                {boms.filter(b => b.product_id === form.product_id).map(b => <option key={b.id} value={b.id}>{b.bom_name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">数量 *</label>
              <input type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: parseFloat(e.target.value) || 0 })}
                className="w-full border rounded px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">批号</label>
              <input type="text" value={form.batch_number} onChange={e => setForm({ ...form, batch_number: e.target.value })}
                placeholder="自动生成" className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">状态</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                className="w-full border rounded px-3 py-2">
                {WORK_ORDER_STATUS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">生产日期</label>
              <input type="date" value={form.production_date} onChange={e => setForm({ ...form, production_date: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">有效期限</label>
              <input type="date" value={form.expiry_date} onChange={e => setForm({ ...form, expiry_date: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">计划日期</label>
              <input type="date" value={form.planned_date} onChange={e => setForm({ ...form, planned_date: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">实际开始日期</label>
              <input type="date" value={form.actual_start_date} onChange={e => setForm({ ...form, actual_start_date: e.target.value })}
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
            <button onClick={() => { setShowForm(false); setForm(emptyOrder); setEditing(null); }}
              className="bg-gray-300 px-6 py-2 rounded hover:bg-gray-400">取消</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">工单管理</h1>
        <div className="flex gap-2">
          <button onClick={exportToExcel} className="bg-blue-100 text-blue-700 px-4 py-2 rounded hover:bg-blue-200">
            导出Excel
          </button>
          <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700">
            + 新增工单
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow mb-6 p-4 flex gap-4">
        <input type="text" placeholder="搜索工单号、产品、批号..." value={search} onChange={e => setSearch(e.target.value)}
          className="border rounded px-3 py-2 w-64" />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded px-3 py-2">
          <option value="">全部状态</option>
          {WORK_ORDER_STATUS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">工单号</th>
              <th className="px-4 py-3 text-left">产品</th>
              <th className="px-4 py-3 text-right">数量</th>
              <th className="px-4 py-3 text-left">批号</th>
              <th className="px-4 py-3 text-left">生产日期</th>
              <th className="px-4 py-3 text-left">状态</th>
              <th className="px-4 py-3 text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(order => (
              <tr key={order.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{order.order_number}</td>
                <td className="px-4 py-3">{order.product?.name}</td>
                <td className="px-4 py-3 text-right">{order.quantity}</td>
                <td className="px-4 py-3">{order.batch_number}</td>
                <td className="px-4 py-3">{order.production_date}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded text-xs ${
                    order.status === '已完成' ? 'bg-green-100 text-green-700' :
                    order.status === '生产中' ? 'bg-yellow-100 text-yellow-700' :
                    order.status === '待生产' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>{order.status}</span>
                </td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => handleEdit(order)} className="text-blue-600 hover:underline mr-2">编辑</button>
                  <button onClick={() => onPrintLabel?.(order)} className="text-emerald-600 hover:underline mr-2">列印标签</button>
                  <button onClick={() => handleDelete(order.id!)} className="text-red-600 hover:underline">删除</button>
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

// 产品标签列印页面
export function ProductLabelPage({ workOrder }: { workOrder?: WorkOrder | null }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const labelRef = useRef<HTMLDivElement>(null);
  
  const [labelData, setLabelData] = useState({
    product_name: '',
    batch_number: '',
    production_date: '',
    expiry_date: '',
    ingredients: '',
    net_weight: '',
    manufacturer: '示范农场',
    address: '台湾省台中市西区民生路000号',
    phone: '04-0000-0000'
  });

  useEffect(() => { loadProducts(); }, []);

  useEffect(() => {
    if (workOrder) {
      setLabelData(prev => ({
        ...prev,
        product_name: workOrder.product?.name || '',
        batch_number: workOrder.batch_number || '',
        production_date: workOrder.production_date || '',
        expiry_date: workOrder.expiry_date || '',
        ingredients: workOrder.product?.ingredients || '',
        net_weight: workOrder.product?.net_weight || ''
      }));
    }
  }, [workOrder]);

  useEffect(() => {
    generateQRCode();
  }, [labelData.batch_number, labelData.product_name]);

  const loadProducts = async () => {
    const { data } = await supabase.from('products').select('*').order('name');
    setProducts(data || []);
  };

  const generateQRCode = async () => {
    if (!labelData.batch_number) {
      setQrDataUrl('');
      return;
    }
    const qrContent = JSON.stringify({
      product: labelData.product_name,
      batch: labelData.batch_number,
      date: labelData.production_date,
      expiry: labelData.expiry_date
    });
    try {
      const url = await QRCode.toDataURL(qrContent, { width: 80, margin: 1 });
      setQrDataUrl(url);
    } catch (err) {
      console.error('QR Code generation error:', err);
    }
  };

  const handleProductChange = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      setLabelData(prev => ({
        ...prev,
        product_name: product.name,
        ingredients: product.ingredients || '',
        net_weight: product.net_weight || ''
      }));
    }
  };

  const handlePrint = () => {
    const printContent = labelRef.current;
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>产品标签</title>
        <style>
          @page { size: 95mm 53mm; margin: 0; }
          body { margin: 0; padding: 0; font-family: 'Microsoft YaHei', sans-serif; }
          .label { width: 95mm; height: 53mm; padding: 3mm; box-sizing: border-box; border: 1px solid #000; }
          .label-header { font-size: 14pt; font-weight: bold; text-align: center; margin-bottom: 2mm; }
          .label-content { display: flex; gap: 3mm; }
          .label-info { flex: 1; font-size: 9pt; line-height: 1.4; }
          .label-qr { width: 22mm; display: flex; align-items: center; justify-content: center; }
          .label-qr img { width: 20mm; height: 20mm; }
          .label-row { margin-bottom: 1mm; }
          .label-footer { font-size: 10pt; margin-top: 2mm; border-top: 0.5pt solid #000; padding-top: 1mm; }
          .small-text { font-size: 8pt; }
        </style>
      </head>
      <body>
        ${printContent.innerHTML}
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">产品标签列印</h1>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-medium mb-4">标签信息</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">产品名称 *</label>
              <select onChange={e => handleProductChange(e.target.value)} className="w-full border rounded px-3 py-2">
                <option value="">选择产品自动填充</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <input type="text" value={labelData.product_name} onChange={e => setLabelData({ ...labelData, product_name: e.target.value })}
                className="w-full border rounded px-3 py-2 mt-2" placeholder="或直接输入产品名称" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">批号 *</label>
                <input type="text" value={labelData.batch_number} onChange={e => setLabelData({ ...labelData, batch_number: e.target.value })}
                  className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">净重</label>
                <input type="text" value={labelData.net_weight} onChange={e => setLabelData({ ...labelData, net_weight: e.target.value })}
                  className="w-full border rounded px-3 py-2" placeholder="如: 500g" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">生产日期</label>
                <input type="date" value={labelData.production_date} onChange={e => setLabelData({ ...labelData, production_date: e.target.value })}
                  className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">有效期限</label>
                <input type="date" value={labelData.expiry_date} onChange={e => setLabelData({ ...labelData, expiry_date: e.target.value })}
                  className="w-full border rounded px-3 py-2" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">成分</label>
              <textarea value={labelData.ingredients} onChange={e => setLabelData({ ...labelData, ingredients: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">制造商</label>
              <input type="text" value={labelData.manufacturer} onChange={e => setLabelData({ ...labelData, manufacturer: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">地址</label>
              <input type="text" value={labelData.address} onChange={e => setLabelData({ ...labelData, address: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">电话</label>
              <input type="text" value={labelData.phone} onChange={e => setLabelData({ ...labelData, phone: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
          </div>

          <button onClick={handlePrint} className="mt-6 w-full bg-emerald-600 text-white px-6 py-3 rounded hover:bg-emerald-700">
            列印标签
          </button>
        </div>

        <div>
          <h3 className="font-medium mb-4">标签预览 (95mm x 53mm)</h3>
          <div className="bg-gray-100 p-6 flex items-center justify-center">
            <div ref={labelRef} className="label bg-white border-2 border-black"
              style={{ width: '95mm', height: '53mm', padding: '3mm', boxSizing: 'border-box', fontFamily: 'Microsoft YaHei, sans-serif' }}>
              <div style={{ fontSize: '14pt', fontWeight: 'bold', textAlign: 'center', marginBottom: '2mm' }}>
                {labelData.product_name || '产品名称'}
              </div>
              <div style={{ display: 'flex', gap: '3mm' }}>
                <div style={{ flex: 1, fontSize: '9pt', lineHeight: '1.4' }}>
                  <div style={{ marginBottom: '1mm' }}>批号: {labelData.batch_number}</div>
                  <div style={{ marginBottom: '1mm' }}>净重: {labelData.net_weight}</div>
                  <div style={{ marginBottom: '1mm' }}>生产日期: {labelData.production_date}</div>
                  <div style={{ marginBottom: '1mm' }}>有效期限: {labelData.expiry_date}</div>
                  {labelData.ingredients && <div style={{ marginBottom: '1mm', fontSize: '8pt' }}>成分: {labelData.ingredients}</div>}
                </div>
                <div style={{ width: '22mm', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {qrDataUrl && <img src={qrDataUrl} alt="QR Code" style={{ width: '20mm', height: '20mm' }} />}
                </div>
              </div>
              <div style={{ fontSize: '10pt', marginTop: '2mm', borderTop: '0.5pt solid #000', paddingTop: '1mm' }}>
                <div>{labelData.manufacturer}</div>
                <div style={{ fontSize: '8pt' }}>{labelData.address}</div>
                <div style={{ fontSize: '8pt' }}>电话: {labelData.phone}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WorkOrderPage;
