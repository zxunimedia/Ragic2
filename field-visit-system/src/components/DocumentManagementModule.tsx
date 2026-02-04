import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import * as XLSX from 'xlsx';

interface DocumentIncoming {
  id?: string;
  receive_date: string;
  receive_number: string;
  from_unit: string;
  subject: string;
  attachment_count: number;
  handling_description: string;
  creator: string;
  project: string;
}

interface DocumentOutgoing {
  id?: string;
  send_number: string;
  main_recipient: string;
  cc_recipient: string;
  send_date: string;
  subject: string;
  drafter: string;
  approver: string;
  project: string;
  attachment_count: number;
  notes: string;
  approval_status: string;
}

const APPROVAL_STATUS = ['搁置', '已核准'];

export function DocumentManagementPage() {
  const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing'>('incoming');

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">收发文管理</h1>
      </div>

      <div className="flex border-b mb-6">
        <button
          onClick={() => setActiveTab('incoming')}
          className={`px-6 py-3 font-medium transition ${
            activeTab === 'incoming'
              ? 'border-b-2 border-emerald-600 text-emerald-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          收文管理
        </button>
        <button
          onClick={() => setActiveTab('outgoing')}
          className={`px-6 py-3 font-medium transition ${
            activeTab === 'outgoing'
              ? 'border-b-2 border-emerald-600 text-emerald-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          发文管理
        </button>
      </div>

      {activeTab === 'incoming' ? <IncomingDocumentsTab /> : <OutgoingDocumentsTab />}
    </div>
  );
}

// 收文管理页签
function IncomingDocumentsTab() {
  const [documents, setDocuments] = useState<DocumentIncoming[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<DocumentIncoming | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const emptyDoc: DocumentIncoming = {
    receive_date: new Date().toISOString().split('T')[0],
    receive_number: '',
    from_unit: '',
    subject: '',
    attachment_count: 0,
    handling_description: '',
    creator: '',
    project: ''
  };

  const [form, setForm] = useState<DocumentIncoming>(emptyDoc);

  useEffect(() => { loadDocuments(); }, []);

  const loadDocuments = async () => {
    const { data } = await supabase.from('document_incoming').select('*').order('receive_date', { ascending: false });
    setDocuments(data || []);
  };

  const generateNumber = async () => {
    const year = new Date().getFullYear();
    const { data } = await supabase.from('document_incoming').select('receive_number').like('receive_number', `${year}%`).order('receive_number', { ascending: false }).limit(1);
    let nextNum = 1;
    if (data && data.length > 0 && data[0].receive_number) {
      const parts = data[0].receive_number.split('-');
      if (parts.length > 1) nextNum = parseInt(parts[1]) + 1;
    }
    return `${year}-${String(nextNum).padStart(4, '0')}`;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let finalForm = { ...form };
      if (!editing && !form.receive_number) {
        finalForm.receive_number = await generateNumber();
      }
      if (editing?.id) {
        await supabase.from('document_incoming').update(finalForm).eq('id', editing.id);
      } else {
        await supabase.from('document_incoming').insert(finalForm);
      }
      setShowForm(false);
      setForm(emptyDoc);
      setEditing(null);
      loadDocuments();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (doc: DocumentIncoming) => {
    setForm(doc);
    setEditing(doc);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此收文记录吗？')) return;
    await supabase.from('document_incoming').delete().eq('id', id);
    loadDocuments();
  };

  const exportToExcel = () => {
    const data = filtered.map(d => ({
      '收文日期': d.receive_date,
      '收文文号': d.receive_number,
      '发文单位': d.from_unit,
      '收文主旨': d.subject,
      '附件': d.attachment_count,
      '处理情形说明': d.handling_description,
      '建立者': d.creator,
      '隶属专案': d.project
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '收文管理');
    XLSX.writeFile(wb, `收文管理_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const filtered = documents.filter(d =>
    !search || d.from_unit?.includes(search) || d.subject?.includes(search) || d.receive_number?.includes(search) || d.project?.includes(search)
  );

  if (showForm) {
    return (
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold mb-6">{editing ? '编辑收文' : '新增收文'}</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">收文日期 *</label>
            <input type="date" value={form.receive_date} onChange={e => setForm({ ...form, receive_date: e.target.value })}
              className="w-full border rounded px-3 py-2" required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">收文文号</label>
            <input type="text" value={form.receive_number} onChange={e => setForm({ ...form, receive_number: e.target.value })}
              placeholder="自动生成" className="w-full border rounded px-3 py-2 bg-gray-50" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">发文单位 *</label>
            <input type="text" value={form.from_unit} onChange={e => setForm({ ...form, from_unit: e.target.value })}
              className="w-full border rounded px-3 py-2" required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">附件 (数量)</label>
            <input type="number" min="0" value={form.attachment_count} onChange={e => setForm({ ...form, attachment_count: parseInt(e.target.value) || 0 })}
              className="w-full border rounded px-3 py-2" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">收文主旨 *</label>
            <textarea value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}
              className="w-full border rounded px-3 py-2" rows={3} required />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">处理情形说明</label>
            <textarea value={form.handling_description} onChange={e => setForm({ ...form, handling_description: e.target.value })}
              className="w-full border rounded px-3 py-2" rows={2} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">建立者</label>
            <input type="text" value={form.creator} onChange={e => setForm({ ...form, creator: e.target.value })}
              className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">隶属专案</label>
            <input type="text" value={form.project} onChange={e => setForm({ ...form, project: e.target.value })}
              className="w-full border rounded px-3 py-2" />
          </div>
        </div>
        <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
          <button onClick={() => { setShowForm(false); setForm(emptyDoc); setEditing(null); }}
            className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
          <button onClick={handleSubmit} disabled={loading || !form.receive_date || !form.from_unit || !form.subject}
            className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">
            {loading ? '储存中...' : '储存'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-4 mb-4 flex-wrap">
        <input type="text" placeholder="搜索发文单位、主旨、文号、专案..." value={search} onChange={e => setSearch(e.target.value)}
          className="border rounded-lg px-4 py-2 flex-1 min-w-64" />
        <button onClick={exportToExcel} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">汇出Excel</button>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">+ 新增收文</button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left">收文日期</th>
                <th className="px-4 py-3 text-left">收文文号</th>
                <th className="px-4 py-3 text-left">发文单位</th>
                <th className="px-4 py-3 text-left">收文主旨</th>
                <th className="px-4 py-3 text-center">附件</th>
                <th className="px-4 py-3 text-left">处理情形</th>
                <th className="px-4 py-3 text-left">建立者</th>
                <th className="px-4 py-3 text-left">隶属专案</th>
                <th className="px-4 py-3 text-center">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(doc => (
                <tr key={doc.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">{doc.receive_date}</td>
                  <td className="px-4 py-3 font-mono text-sm">{doc.receive_number}</td>
                  <td className="px-4 py-3">{doc.from_unit}</td>
                  <td className="px-4 py-3 max-w-xs truncate" title={doc.subject}>{doc.subject}</td>
                  <td className="px-4 py-3 text-center">{doc.attachment_count || 0}</td>
                  <td className="px-4 py-3 max-w-xs truncate" title={doc.handling_description}>{doc.handling_description}</td>
                  <td className="px-4 py-3">{doc.creator}</td>
                  <td className="px-4 py-3">{doc.project}</td>
                  <td className="px-4 py-3 text-center space-x-2">
                    <button onClick={() => handleEdit(doc)} className="text-blue-600 hover:underline">编辑</button>
                    <button onClick={() => handleDelete(doc.id!)} className="text-red-600 hover:underline">删除</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">尚无收文记录</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-4 text-sm text-gray-500">共 {filtered.length} 笔记录</div>
    </div>
  );
}

// 发文管理页签
function OutgoingDocumentsTab() {
  const [documents, setDocuments] = useState<DocumentOutgoing[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<DocumentOutgoing | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const emptyDoc: DocumentOutgoing = {
    send_number: '',
    main_recipient: '',
    cc_recipient: '',
    send_date: new Date().toISOString().split('T')[0],
    subject: '',
    drafter: '',
    approver: '',
    project: '',
    attachment_count: 0,
    notes: '',
    approval_status: '搁置'
  };

  const [form, setForm] = useState<DocumentOutgoing>(emptyDoc);

  useEffect(() => { loadDocuments(); }, []);

  const loadDocuments = async () => {
    const { data } = await supabase.from('document_outgoing').select('*').order('send_date', { ascending: false });
    setDocuments(data || []);
  };

  const generateNumber = async () => {
    const year = new Date().getFullYear();
    const { data } = await supabase.from('document_outgoing').select('send_number').like('send_number', `${year}%`).order('send_number', { ascending: false }).limit(1);
    let nextNum = 1;
    if (data && data.length > 0 && data[0].send_number) {
      const parts = data[0].send_number.split('-');
      if (parts.length > 1) nextNum = parseInt(parts[1]) + 1;
    }
    return `${year}-${String(nextNum).padStart(4, '0')}`;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let finalForm = { ...form };
      if (!editing && !form.send_number) {
        finalForm.send_number = await generateNumber();
      }
      if (editing?.id) {
        await supabase.from('document_outgoing').update(finalForm).eq('id', editing.id);
      } else {
        await supabase.from('document_outgoing').insert(finalForm);
      }
      setShowForm(false);
      setForm(emptyDoc);
      setEditing(null);
      loadDocuments();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (doc: DocumentOutgoing) => {
    setForm(doc);
    setEditing(doc);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此发文记录吗？')) return;
    await supabase.from('document_outgoing').delete().eq('id', id);
    loadDocuments();
  };

  const exportToExcel = () => {
    const data = filtered.map(d => ({
      '发文号': d.send_number,
      '正本受文单位': d.main_recipient,
      '副本受文单位': d.cc_recipient,
      '发文日期': d.send_date,
      '主旨': d.subject,
      '拟稿者': d.drafter,
      '核准者': d.approver,
      '隶属专案': d.project,
      '附件': d.attachment_count,
      '备注': d.notes,
      '核准状态': d.approval_status
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '发文管理');
    XLSX.writeFile(wb, `发文管理_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const filtered = documents.filter(d =>
    !search || d.main_recipient?.includes(search) || d.subject?.includes(search) || d.send_number?.includes(search) || d.project?.includes(search)
  );

  if (showForm) {
    return (
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold mb-6">{editing ? '编辑发文' : '新增发文'}</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">发文号</label>
            <input type="text" value={form.send_number} onChange={e => setForm({ ...form, send_number: e.target.value })}
              placeholder="自动生成" className="w-full border rounded px-3 py-2 bg-gray-50" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">发文日期 *</label>
            <input type="date" value={form.send_date} onChange={e => setForm({ ...form, send_date: e.target.value })}
              className="w-full border rounded px-3 py-2" required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">正本受文单位 *</label>
            <input type="text" value={form.main_recipient} onChange={e => setForm({ ...form, main_recipient: e.target.value })}
              className="w-full border rounded px-3 py-2" required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">副本受文单位</label>
            <input type="text" value={form.cc_recipient} onChange={e => setForm({ ...form, cc_recipient: e.target.value })}
              className="w-full border rounded px-3 py-2" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">主旨 *</label>
            <textarea value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}
              className="w-full border rounded px-3 py-2" rows={3} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">拟稿者</label>
            <input type="text" value={form.drafter} onChange={e => setForm({ ...form, drafter: e.target.value })}
              className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">核准者</label>
            <input type="text" value={form.approver} onChange={e => setForm({ ...form, approver: e.target.value })}
              className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">隶属专案</label>
            <input type="text" value={form.project} onChange={e => setForm({ ...form, project: e.target.value })}
              className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">附件 (数量)</label>
            <input type="number" min="0" value={form.attachment_count} onChange={e => setForm({ ...form, attachment_count: parseInt(e.target.value) || 0 })}
              className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">核准状态</label>
            <select value={form.approval_status} onChange={e => setForm({ ...form, approval_status: e.target.value })}
              className="w-full border rounded px-3 py-2">
              {APPROVAL_STATUS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">备注</label>
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
              className="w-full border rounded px-3 py-2" rows={2} />
          </div>
        </div>
        <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
          <button onClick={() => { setShowForm(false); setForm(emptyDoc); setEditing(null); }}
            className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
          <button onClick={handleSubmit} disabled={loading || !form.send_date || !form.main_recipient || !form.subject}
            className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">
            {loading ? '储存中...' : '储存'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-4 mb-4 flex-wrap">
        <input type="text" placeholder="搜索受文单位、主旨、文号、专案..." value={search} onChange={e => setSearch(e.target.value)}
          className="border rounded-lg px-4 py-2 flex-1 min-w-64" />
        <button onClick={exportToExcel} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">汇出Excel</button>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">+ 新增发文</button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left">发文号</th>
                <th className="px-4 py-3 text-left">正本受文单位</th>
                <th className="px-4 py-3 text-left">副本受文单位</th>
                <th className="px-4 py-3 text-left">发文日期</th>
                <th className="px-4 py-3 text-left">主旨</th>
                <th className="px-4 py-3 text-left">拟稿者</th>
                <th className="px-4 py-3 text-left">核准者</th>
                <th className="px-4 py-3 text-left">隶属专案</th>
                <th className="px-4 py-3 text-center">附件</th>
                <th className="px-4 py-3 text-left">核准状态</th>
                <th className="px-4 py-3 text-center">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(doc => (
                <tr key={doc.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-sm">{doc.send_number}</td>
                  <td className="px-4 py-3">{doc.main_recipient}</td>
                  <td className="px-4 py-3">{doc.cc_recipient}</td>
                  <td className="px-4 py-3">{doc.send_date}</td>
                  <td className="px-4 py-3 max-w-xs truncate" title={doc.subject}>{doc.subject}</td>
                  <td className="px-4 py-3">{doc.drafter}</td>
                  <td className="px-4 py-3">{doc.approver}</td>
                  <td className="px-4 py-3">{doc.project}</td>
                  <td className="px-4 py-3 text-center">{doc.attachment_count || 0}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs ${doc.approval_status === '已核准' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {doc.approval_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center space-x-2">
                    <button onClick={() => handleEdit(doc)} className="text-blue-600 hover:underline">编辑</button>
                    <button onClick={() => handleDelete(doc.id!)} className="text-red-600 hover:underline">删除</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={11} className="px-4 py-8 text-center text-gray-500">尚无发文记录</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-4 text-sm text-gray-500">共 {filtered.length} 笔记录</div>
    </div>
  );
}
