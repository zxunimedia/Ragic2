import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import * as XLSX from 'xlsx';

// 客诉抱怨处理记录
interface ComplaintRecord {
  id?: string;
  complaint_number: string;
  date: string;
  customer_name: string;
  complaint_content: string;
  product_name: string;
  batch_number: string;
  cause_analysis: string;
  handling_method: string;
  handling_result: string;
  handler: string;
  approver: string;
  status: string;
  notes: string;
}

export function ComplaintRecordsPage() {
  const [records, setRecords] = useState<ComplaintRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ComplaintRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const emptyRecord: ComplaintRecord = {
    complaint_number: '',
    date: new Date().toISOString().split('T')[0],
    customer_name: '',
    complaint_content: '',
    product_name: '',
    batch_number: '',
    cause_analysis: '',
    handling_method: '',
    handling_result: '',
    handler: '',
    approver: '',
    status: '待处理',
    notes: ''
  };

  const [form, setForm] = useState<ComplaintRecord>(emptyRecord);

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    const { data } = await supabase
      .from('complaint_records')
      .select('*')
      .order('date', { ascending: false });
    setRecords(data || []);
  };

  const generateNumber = async () => {
    const year = new Date().getFullYear();
    const { data } = await supabase
      .from('complaint_records')
      .select('complaint_number')
      .like('complaint_number', `KS${year}%`)
      .order('complaint_number', { ascending: false })
      .limit(1);

    let nextNum = 1;
    if (data && data.length > 0) {
      const lastNum = parseInt(data[0].complaint_number.substring(6));
      nextNum = lastNum + 1;
    }

    return `KS${year}${String(nextNum).padStart(4, '0')}`;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let finalForm = { ...form };
      if (!editing) {
        finalForm.complaint_number = await generateNumber();
      }

      if (editing?.id) {
        await supabase.from('complaint_records').update(finalForm).eq('id', editing.id);
      } else {
        await supabase.from('complaint_records').insert(finalForm);
      }

      setShowForm(false);
      setForm(emptyRecord);
      setEditing(null);
      loadRecords();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (record: ComplaintRecord) => {
    setForm(record);
    setEditing(record);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此客诉记录吗？')) return;
    await supabase.from('complaint_records').delete().eq('id', id);
    loadRecords();
  };

  const exportToExcel = () => {
    const data = filtered.map(d => ({
      '客诉编号': d.complaint_number,
      '日期': d.date,
      '客户名称': d.customer_name,
      '抱怨内容': d.complaint_content,
      '产品名称': d.product_name,
      '批号': d.batch_number,
      '原因分析': d.cause_analysis,
      '处理方式': d.handling_method,
      '处理结果': d.handling_result,
      '经办人': d.handler,
      '核准': d.approver,
      '状态': d.status,
      '备注': d.notes
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '客诉记录');
    XLSX.writeFile(wb, `客诉记录_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const filtered = records.filter(d => {
    const matchSearch = !search || 
      d.customer_name.includes(search) || 
      d.product_name.includes(search) ||
      d.complaint_number.includes(search);
    const matchDateFrom = !dateFrom || d.date >= dateFrom;
    const matchDateTo = !dateTo || d.date <= dateTo;
    return matchSearch && matchDateFrom && matchDateTo;
  });

  if (showForm) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-6">{editing ? '编辑客诉记录' : '新增客诉记录'}</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">日期 *</label>
              <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                className="w-full border rounded px-3 py-2" required />
            </div>
            {editing && (
              <div>
                <label className="block text-sm font-medium mb-1">客诉编号</label>
                <input type="text" value={form.complaint_number} disabled
                  className="w-full border rounded px-3 py-2 bg-gray-100" />
              </div>
            )}
            <div className={editing ? '' : 'col-span-2'}>
              <label className="block text-sm font-medium mb-1">客户名称 *</label>
              <input type="text" value={form.customer_name} onChange={e => setForm({ ...form, customer_name: e.target.value })}
                className="w-full border rounded px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">产品名称</label>
              <input type="text" value={form.product_name} onChange={e => setForm({ ...form, product_name: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">批号</label>
              <input type="text" value={form.batch_number} onChange={e => setForm({ ...form, batch_number: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">抱怨内容 *</label>
              <textarea value={form.complaint_content} onChange={e => setForm({ ...form, complaint_content: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={3} required />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">原因分析</label>
              <textarea value={form.cause_analysis} onChange={e => setForm({ ...form, cause_analysis: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">处理方式</label>
              <textarea value={form.handling_method} onChange={e => setForm({ ...form, handling_method: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">处理结果</label>
              <textarea value={form.handling_result} onChange={e => setForm({ ...form, handling_result: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">经办人</label>
              <input type="text" value={form.handler} onChange={e => setForm({ ...form, handler: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">核准</label>
              <input type="text" value={form.approver} onChange={e => setForm({ ...form, approver: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">状态</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                className="w-full border rounded px-3 py-2">
                <option value="待处理">待处理</option>
                <option value="处理中">处理中</option>
                <option value="已完成">已完成</option>
                <option value="已结案">已结案</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">备注</label>
              <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>
          </div>
          <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
            <button onClick={() => { setShowForm(false); setForm(emptyRecord); setEditing(null); }}
              className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
            <button onClick={handleSubmit} disabled={loading || !form.date || !form.customer_name || !form.complaint_content}
              className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">
              {loading ? '储存中...' : '储存'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">DO04-1 客诉抱怨处理记录表</h1>
      </div>

      <div className="flex gap-4 mb-4 flex-wrap">
        <input type="text" placeholder="搜索客户名称、产品、编号..." value={search} onChange={e => setSearch(e.target.value)}
          className="border rounded-lg px-4 py-2 flex-1 min-w-64" />
        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
          className="border rounded-lg px-4 py-2" />
        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
          className="border rounded-lg px-4 py-2" />
        <button onClick={exportToExcel} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
          汇出Excel
        </button>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">
          + 新增客诉记录
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left">客诉编号</th>
                <th className="px-4 py-3 text-left">日期</th>
                <th className="px-4 py-3 text-left">客户名称</th>
                <th className="px-4 py-3 text-left">产品名称</th>
                <th className="px-4 py-3 text-left">抱怨内容</th>
                <th className="px-4 py-3 text-left">经办人</th>
                <th className="px-4 py-3 text-left">状态</th>
                <th className="px-4 py-3 text-center">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(record => (
                <tr key={record.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-sm">{record.complaint_number}</td>
                  <td className="px-4 py-3">{record.date}</td>
                  <td className="px-4 py-3">{record.customer_name}</td>
                  <td className="px-4 py-3">{record.product_name}</td>
                  <td className="px-4 py-3 max-w-xs truncate" title={record.complaint_content}>
                    {record.complaint_content}
                  </td>
                  <td className="px-4 py-3">{record.handler}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-sm ${
                      record.status === '已完成' || record.status === '已结案' ? 'bg-green-100 text-green-800' :
                      record.status === '处理中' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>{record.status}</span>
                  </td>
                  <td className="px-4 py-3 text-center space-x-2">
                    <button onClick={() => handleEdit(record)} className="text-blue-600 hover:underline">编辑</button>
                    <button onClick={() => handleDelete(record.id!)} className="text-red-600 hover:underline">删除</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚无客诉记录</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-4 text-sm text-gray-500">共 {filtered.length} 笔记录</div>
    </div>
  );
}

// 产品召回处理记录
interface RecallRecord {
  id?: string;
  recall_number: string;
  date: string;
  product_name: string;
  batch_number: string;
  recall_reason: string;
  recall_scope: string;
  recall_quantity: number;
  recovered_quantity: number;
  handling_method: string;
  handling_result: string;
  responsible_person: string;
  approver: string;
  status: string;
  notes: string;
}

export function RecallRecordsPage() {
  const [records, setRecords] = useState<RecallRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<RecallRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const emptyRecord: RecallRecord = {
    recall_number: '',
    date: new Date().toISOString().split('T')[0],
    product_name: '',
    batch_number: '',
    recall_reason: '',
    recall_scope: '',
    recall_quantity: 0,
    recovered_quantity: 0,
    handling_method: '',
    handling_result: '',
    responsible_person: '',
    approver: '',
    status: '进行中',
    notes: ''
  };

  const [form, setForm] = useState<RecallRecord>(emptyRecord);

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    const { data } = await supabase
      .from('recall_records')
      .select('*')
      .order('date', { ascending: false });
    setRecords(data || []);
  };

  const generateNumber = async () => {
    const year = new Date().getFullYear();
    const { data } = await supabase
      .from('recall_records')
      .select('recall_number')
      .like('recall_number', `ZH${year}%`)
      .order('recall_number', { ascending: false })
      .limit(1);

    let nextNum = 1;
    if (data && data.length > 0) {
      const lastNum = parseInt(data[0].recall_number.substring(6));
      nextNum = lastNum + 1;
    }

    return `ZH${year}${String(nextNum).padStart(4, '0')}`;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let finalForm = { ...form };
      if (!editing) {
        finalForm.recall_number = await generateNumber();
      }

      if (editing?.id) {
        await supabase.from('recall_records').update(finalForm).eq('id', editing.id);
      } else {
        await supabase.from('recall_records').insert(finalForm);
      }

      setShowForm(false);
      setForm(emptyRecord);
      setEditing(null);
      loadRecords();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (record: RecallRecord) => {
    setForm(record);
    setEditing(record);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此召回记录吗？')) return;
    await supabase.from('recall_records').delete().eq('id', id);
    loadRecords();
  };

  const exportToExcel = () => {
    const data = filtered.map(d => ({
      '召回编号': d.recall_number,
      '日期': d.date,
      '产品名称': d.product_name,
      '批号': d.batch_number,
      '召回原因': d.recall_reason,
      '召回范围': d.recall_scope,
      '召回数量': d.recall_quantity,
      '已回收数量': d.recovered_quantity,
      '处理方式': d.handling_method,
      '处理结果': d.handling_result,
      '负责人': d.responsible_person,
      '核准': d.approver,
      '状态': d.status
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '召回记录');
    XLSX.writeFile(wb, `召回记录_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const filtered = records.filter(d => 
    !search || 
    d.product_name.includes(search) || 
    d.batch_number.includes(search) ||
    d.recall_number.includes(search)
  );

  if (showForm) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-6">{editing ? '编辑召回记录' : '新增召回记录'}</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">日期 *</label>
              <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                className="w-full border rounded px-3 py-2" required />
            </div>
            {editing && (
              <div>
                <label className="block text-sm font-medium mb-1">召回编号</label>
                <input type="text" value={form.recall_number} disabled
                  className="w-full border rounded px-3 py-2 bg-gray-100" />
              </div>
            )}
            <div className={editing ? '' : 'col-span-2'}>
              <label className="block text-sm font-medium mb-1">产品名称 *</label>
              <input type="text" value={form.product_name} onChange={e => setForm({ ...form, product_name: e.target.value })}
                className="w-full border rounded px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">批号 *</label>
              <input type="text" value={form.batch_number} onChange={e => setForm({ ...form, batch_number: e.target.value })}
                className="w-full border rounded px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">召回数量</label>
              <input type="number" value={form.recall_quantity} onChange={e => setForm({ ...form, recall_quantity: parseInt(e.target.value) || 0 })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">已回收数量</label>
              <input type="number" value={form.recovered_quantity} onChange={e => setForm({ ...form, recovered_quantity: parseInt(e.target.value) || 0 })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">召回原因 *</label>
              <textarea value={form.recall_reason} onChange={e => setForm({ ...form, recall_reason: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} required />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">召回范围</label>
              <textarea value={form.recall_scope} onChange={e => setForm({ ...form, recall_scope: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">处理方式</label>
              <textarea value={form.handling_method} onChange={e => setForm({ ...form, handling_method: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">处理结果</label>
              <textarea value={form.handling_result} onChange={e => setForm({ ...form, handling_result: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">负责人</label>
              <input type="text" value={form.responsible_person} onChange={e => setForm({ ...form, responsible_person: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">核准</label>
              <input type="text" value={form.approver} onChange={e => setForm({ ...form, approver: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">状态</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                className="w-full border rounded px-3 py-2">
                <option value="进行中">进行中</option>
                <option value="已完成">已完成</option>
                <option value="已结案">已结案</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">备注</label>
              <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>
          </div>
          <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
            <button onClick={() => { setShowForm(false); setForm(emptyRecord); setEditing(null); }}
              className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
            <button onClick={handleSubmit} disabled={loading || !form.date || !form.product_name || !form.batch_number || !form.recall_reason}
              className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">
              {loading ? '储存中...' : '储存'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">DO04-3 产品召回处理记录单</h1>
      </div>

      <div className="flex gap-4 mb-4 flex-wrap">
        <input type="text" placeholder="搜索产品名称、批号、编号..." value={search} onChange={e => setSearch(e.target.value)}
          className="border rounded-lg px-4 py-2 flex-1 min-w-64" />
        <button onClick={exportToExcel} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
          汇出Excel
        </button>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">
          + 新增召回记录
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left">召回编号</th>
                <th className="px-4 py-3 text-left">日期</th>
                <th className="px-4 py-3 text-left">产品名称</th>
                <th className="px-4 py-3 text-left">批号</th>
                <th className="px-4 py-3 text-left">召回数量</th>
                <th className="px-4 py-3 text-left">已回收</th>
                <th className="px-4 py-3 text-left">负责人</th>
                <th className="px-4 py-3 text-left">状态</th>
                <th className="px-4 py-3 text-center">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(record => (
                <tr key={record.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-sm">{record.recall_number}</td>
                  <td className="px-4 py-3">{record.date}</td>
                  <td className="px-4 py-3">{record.product_name}</td>
                  <td className="px-4 py-3">{record.batch_number}</td>
                  <td className="px-4 py-3">{record.recall_quantity}</td>
                  <td className="px-4 py-3">{record.recovered_quantity}</td>
                  <td className="px-4 py-3">{record.responsible_person}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-sm ${
                      record.status === '已完成' || record.status === '已结案' ? 'bg-green-100 text-green-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>{record.status}</span>
                  </td>
                  <td className="px-4 py-3 text-center space-x-2">
                    <button onClick={() => handleEdit(record)} className="text-blue-600 hover:underline">编辑</button>
                    <button onClick={() => handleDelete(record.id!)} className="text-red-600 hover:underline">删除</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">尚无召回记录</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-4 text-sm text-gray-500">共 {filtered.length} 笔记录</div>
    </div>
  );
}

// 矫正措施处理单
interface CorrectiveActionRecord {
  id?: string;
  action_number: string;
  date: string;
  issue_description: string;
  cause_analysis: string;
  corrective_action: string;
  preventive_action: string;
  completion_deadline: string;
  effectiveness_verification: string;
  responsible_person: string;
  approver: string;
  status: string;
  notes: string;
}

export function CorrectiveActionRecordsPage() {
  const [records, setRecords] = useState<CorrectiveActionRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<CorrectiveActionRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const emptyRecord: CorrectiveActionRecord = {
    action_number: '',
    date: new Date().toISOString().split('T')[0],
    issue_description: '',
    cause_analysis: '',
    corrective_action: '',
    preventive_action: '',
    completion_deadline: '',
    effectiveness_verification: '',
    responsible_person: '',
    approver: '',
    status: '待处理',
    notes: ''
  };

  const [form, setForm] = useState<CorrectiveActionRecord>(emptyRecord);

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    const { data } = await supabase
      .from('corrective_action_records')
      .select('*')
      .order('date', { ascending: false });
    setRecords(data || []);
  };

  const generateNumber = async () => {
    const year = new Date().getFullYear();
    const { data } = await supabase
      .from('corrective_action_records')
      .select('action_number')
      .like('action_number', `JZ${year}%`)
      .order('action_number', { ascending: false })
      .limit(1);

    let nextNum = 1;
    if (data && data.length > 0) {
      const lastNum = parseInt(data[0].action_number.substring(6));
      nextNum = lastNum + 1;
    }

    return `JZ${year}${String(nextNum).padStart(4, '0')}`;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let finalForm = { ...form };
      if (!editing) {
        finalForm.action_number = await generateNumber();
      }

      if (editing?.id) {
        await supabase.from('corrective_action_records').update(finalForm).eq('id', editing.id);
      } else {
        await supabase.from('corrective_action_records').insert(finalForm);
      }

      setShowForm(false);
      setForm(emptyRecord);
      setEditing(null);
      loadRecords();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (record: CorrectiveActionRecord) => {
    setForm(record);
    setEditing(record);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此矫正措施记录吗？')) return;
    await supabase.from('corrective_action_records').delete().eq('id', id);
    loadRecords();
  };

  const exportToExcel = () => {
    const data = filtered.map(d => ({
      '编号': d.action_number,
      '日期': d.date,
      '异常描述': d.issue_description,
      '原因分析': d.cause_analysis,
      '矫正措施': d.corrective_action,
      '预防措施': d.preventive_action,
      '完成期限': d.completion_deadline,
      '效果确认': d.effectiveness_verification,
      '负责人': d.responsible_person,
      '核准': d.approver,
      '状态': d.status
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '矫正措施');
    XLSX.writeFile(wb, `矫正措施_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const filtered = records.filter(d => 
    !search || 
    d.issue_description.includes(search) ||
    d.action_number.includes(search)
  );

  if (showForm) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-6">{editing ? '编辑矫正措施' : '新增矫正措施'}</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">日期 *</label>
              <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                className="w-full border rounded px-3 py-2" required />
            </div>
            {editing && (
              <div>
                <label className="block text-sm font-medium mb-1">编号</label>
                <input type="text" value={form.action_number} disabled
                  className="w-full border rounded px-3 py-2 bg-gray-100" />
              </div>
            )}
            <div className={editing ? 'col-span-2' : 'col-span-2'}>
              <label className="block text-sm font-medium mb-1">异常描述 *</label>
              <textarea value={form.issue_description} onChange={e => setForm({ ...form, issue_description: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} required />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">原因分析</label>
              <textarea value={form.cause_analysis} onChange={e => setForm({ ...form, cause_analysis: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">矫正措施</label>
              <textarea value={form.corrective_action} onChange={e => setForm({ ...form, corrective_action: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">预防措施</label>
              <textarea value={form.preventive_action} onChange={e => setForm({ ...form, preventive_action: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">完成期限</label>
              <input type="date" value={form.completion_deadline} onChange={e => setForm({ ...form, completion_deadline: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">状态</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                className="w-full border rounded px-3 py-2">
                <option value="待处理">待处理</option>
                <option value="进行中">进行中</option>
                <option value="已完成">已完成</option>
                <option value="已验证">已验证</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">效果确认</label>
              <textarea value={form.effectiveness_verification} onChange={e => setForm({ ...form, effectiveness_verification: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">负责人</label>
              <input type="text" value={form.responsible_person} onChange={e => setForm({ ...form, responsible_person: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">核准</label>
              <input type="text" value={form.approver} onChange={e => setForm({ ...form, approver: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">备注</label>
              <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>
          </div>
          <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
            <button onClick={() => { setShowForm(false); setForm(emptyRecord); setEditing(null); }}
              className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
            <button onClick={handleSubmit} disabled={loading || !form.date || !form.issue_description}
              className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">
              {loading ? '储存中...' : '储存'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">DO04-4 矫正措施处理单</h1>
      </div>

      <div className="flex gap-4 mb-4 flex-wrap">
        <input type="text" placeholder="搜索异常描述、编号..." value={search} onChange={e => setSearch(e.target.value)}
          className="border rounded-lg px-4 py-2 flex-1 min-w-64" />
        <button onClick={exportToExcel} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
          汇出Excel
        </button>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">
          + 新增矫正措施
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left">编号</th>
                <th className="px-4 py-3 text-left">日期</th>
                <th className="px-4 py-3 text-left">异常描述</th>
                <th className="px-4 py-3 text-left">矫正措施</th>
                <th className="px-4 py-3 text-left">完成期限</th>
                <th className="px-4 py-3 text-left">负责人</th>
                <th className="px-4 py-3 text-left">状态</th>
                <th className="px-4 py-3 text-center">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(record => (
                <tr key={record.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-sm">{record.action_number}</td>
                  <td className="px-4 py-3">{record.date}</td>
                  <td className="px-4 py-3 max-w-xs truncate" title={record.issue_description}>
                    {record.issue_description}
                  </td>
                  <td className="px-4 py-3 max-w-xs truncate" title={record.corrective_action}>
                    {record.corrective_action}
                  </td>
                  <td className="px-4 py-3">{record.completion_deadline}</td>
                  <td className="px-4 py-3">{record.responsible_person}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-sm ${
                      record.status === '已验证' ? 'bg-green-100 text-green-800' :
                      record.status === '已完成' ? 'bg-blue-100 text-blue-800' :
                      record.status === '进行中' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                    }`}>{record.status}</span>
                  </td>
                  <td className="px-4 py-3 text-center space-x-2">
                    <button onClick={() => handleEdit(record)} className="text-blue-600 hover:underline">编辑</button>
                    <button onClick={() => handleDelete(record.id!)} className="text-red-600 hover:underline">删除</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚无矫正措施记录</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-4 text-sm text-gray-500">共 {filtered.length} 笔记录</div>
    </div>
  );
}
