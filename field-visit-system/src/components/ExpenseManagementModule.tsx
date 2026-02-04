import { useState, useEffect } from 'react';
import { supabase, uploadFile } from '../lib/supabase';
import * as XLSX from 'xlsx';

// 费用申请接口
interface ExpenseApplication {
  id?: string;
  application_number: string;
  applicant_name: string;
  application_date: string;
  department: string;
  category: string;
  total_amount: number;
  attachments: string[];
  status: string;
  notes: string;
  reimbursement_type: string;
  advance_payment_number: string;
  related_ar_ap_number: string;
}

const REIMBURSEMENT_TYPES = [
  { value: '墊付報帳', label: '墊付報帳', desc: '員工自己先墊付的費用' },
  { value: '預支款報帳', label: '預支款報帳', desc: '使用預支款項進行報帳' },
  { value: '應收/應付帳款', label: '應收/應付帳款', desc: '涉及應收或應付帳款的報帳' },
];

// 费用明细接口
interface ExpenseItem {
  id?: string;
  application_id?: string;
  item_date: string;
  description: string;
  amount: number;
}

// 审核记录接口
interface ExpenseReview {
  id?: string;
  application_id: string;
  reviewer_name: string;
  review_date: string;
  action: string;
  comments: string;
}

// 费用类别接口
interface ExpenseCategory {
  id?: string;
  name: string;
  description: string;
}

// 费用申请页面
export function ExpenseApplicationPage() {
  const [applications, setApplications] = useState<ExpenseApplication[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ExpenseApplication | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [items, setItems] = useState<ExpenseItem[]>([]);

  const emptyApplication: ExpenseApplication = {
    application_number: '',
    applicant_name: '',
    application_date: new Date().toISOString().split('T')[0],
    department: '',
    category: '',
    total_amount: 0,
    attachments: [],
    status: '待审核',
    notes: '',
    reimbursement_type: '墊付報帳',
    advance_payment_number: '',
    related_ar_ap_number: ''
  };

  const [form, setForm] = useState<ExpenseApplication>(emptyApplication);

  useEffect(() => { 
    loadApplications(); 
    loadCategories();
  }, []);

  const loadApplications = async () => {
    const { data } = await supabase.from('expense_applications').select('*').order('created_at', { ascending: false });
    setApplications(data || []);
  };

  const loadCategories = async () => {
    const { data } = await supabase.from('expense_categories').select('*').order('name');
    setCategories(data || []);
  };

  const generateApplicationNumber = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `EXP${year}${month}${random}`;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const totalAmount = items.reduce((sum, item) => sum + (parseFloat(String(item.amount)) || 0), 0);
      const finalForm = { 
        ...form, 
        total_amount: totalAmount,
        application_number: form.application_number || generateApplicationNumber()
      };

      let applicationId = editing?.id;
      if (editing?.id) {
        await supabase.from('expense_applications').update(finalForm).eq('id', editing.id);
      } else {
        const { data } = await supabase.from('expense_applications').insert(finalForm).select().single();
        applicationId = data?.id;
      }

      if (applicationId) {
        await supabase.from('expense_items').delete().eq('application_id', applicationId);
        if (items.length > 0) {
          await supabase.from('expense_items').insert(items.map(item => ({ ...item, application_id: applicationId })));
        }
      }

      setShowForm(false);
      setForm(emptyApplication);
      setItems([]);
      setEditing(null);
      loadApplications();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (app: ExpenseApplication) => {
    setForm(app);
    setEditing(app);
    const { data } = await supabase.from('expense_items').select('*').eq('application_id', app.id);
    setItems(data || []);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此申请吗？')) return;
    await supabase.from('expense_applications').delete().eq('id', id);
    loadApplications();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      const path = `expenses/${Date.now()}_${file.name}`;
      const url = await uploadFile(file, path);
      if (url) urls.push(url);
    }
    setForm({ ...form, attachments: [...form.attachments, ...urls] });
  };

  const removeAttachment = (index: number) => {
    const newAttachments = form.attachments.filter((_, i) => i !== index);
    setForm({ ...form, attachments: newAttachments });
  };

  const addItem = () => {
    setItems([...items, { item_date: new Date().toISOString().split('T')[0], description: '', amount: 0 }]);
  };

  const updateItem = (index: number, field: keyof ExpenseItem, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const exportToExcel = () => {
    const data = filtered.map(d => ({
      '申请单号': d.application_number,
      '申请人': d.applicant_name,
      '申请日期': d.application_date,
      '部门': d.department,
      '费用类别': d.category,
      '总金额': d.total_amount,
      '状态': d.status,
      '备注': d.notes
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '费用申请');
    XLSX.writeFile(wb, `费用申请_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const filtered = applications.filter(d => 
    (!search || d.applicant_name.includes(search) || d.application_number.includes(search)) &&
    (!statusFilter || d.status === statusFilter)
  );

  const totalAmount = items.reduce((sum, item) => sum + (parseFloat(String(item.amount)) || 0), 0);

  if (showForm) {
    return (
      <div className="p-6">
        <div className="max-w-5xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-6">{editing ? '编辑费用申请' : '新增费用申请'}</h2>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-1">申请单号</label>
              <input type="text" value={form.application_number} onChange={e => setForm({ ...form, application_number: e.target.value })}
                placeholder="自动生成" className="w-full border rounded px-3 py-2 bg-gray-50" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">申请人 *</label>
              <input type="text" value={form.applicant_name} onChange={e => setForm({ ...form, applicant_name: e.target.value })}
                className="w-full border rounded px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">申请日期 *</label>
              <input type="date" value={form.application_date} onChange={e => setForm({ ...form, application_date: e.target.value })}
                className="w-full border rounded px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">部门</label>
              <input type="text" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">费用类别 *</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full border rounded px-3 py-2" required>
                <option value="">请选择</option>
                {categories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">报账类型 *</label>
              <select value={form.reimbursement_type} onChange={e => setForm({ ...form, reimbursement_type: e.target.value, advance_payment_number: '', related_ar_ap_number: '' })}
                className="w-full border rounded px-3 py-2" required>
                {REIMBURSEMENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label} - {t.desc}</option>)}
              </select>
            </div>
            {form.reimbursement_type === '預支款報帳' && (
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">预支款单号</label>
                <input type="text" value={form.advance_payment_number} onChange={e => setForm({ ...form, advance_payment_number: e.target.value })}
                  className="w-full border rounded px-3 py-2" placeholder="请输入相关预支款单号" />
              </div>
            )}
            {form.reimbursement_type === '應收/應付帳款' && (
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">应收/应付帐款单号</label>
                <input type="text" value={form.related_ar_ap_number} onChange={e => setForm({ ...form, related_ar_ap_number: e.target.value })}
                  className="w-full border rounded px-3 py-2" placeholder="请输入相关应收/应付帐款单号" />
              </div>
            )}
          </div>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium">费用明细</h3>
              <button onClick={addItem} className="text-sm bg-emerald-100 text-emerald-700 px-3 py-1 rounded hover:bg-emerald-200">
                + 新增明细
              </button>
            </div>
            <div className="border rounded overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left">日期</th>
                    <th className="px-3 py-2 text-left">项目说明</th>
                    <th className="px-3 py-2 text-left">金额</th>
                    <th className="px-3 py-2 text-center">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, i) => (
                    <tr key={i} className="border-t">
                      <td className="px-3 py-2">
                        <input type="date" value={item.item_date} onChange={e => updateItem(i, 'item_date', e.target.value)}
                          className="border rounded px-2 py-1 w-full" />
                      </td>
                      <td className="px-3 py-2">
                        <input type="text" value={item.description} onChange={e => updateItem(i, 'description', e.target.value)}
                          className="border rounded px-2 py-1 w-full" placeholder="费用说明" />
                      </td>
                      <td className="px-3 py-2">
                        <input type="number" step="0.01" value={item.amount} onChange={e => updateItem(i, 'amount', parseFloat(e.target.value) || 0)}
                          className="border rounded px-2 py-1 w-full" />
                      </td>
                      <td className="px-3 py-2 text-center">
                        <button onClick={() => removeItem(i)} className="text-red-600 hover:underline text-sm">删除</button>
                      </td>
                    </tr>
                  ))}
                  {items.length === 0 && (
                    <tr><td colSpan={4} className="px-3 py-4 text-center text-gray-500">暂无明细，请点击"新增明细"添加</td></tr>
                  )}
                </tbody>
                <tfoot className="bg-gray-50 font-medium">
                  <tr>
                    <td colSpan={2} className="px-3 py-2 text-right">总金额：</td>
                    <td className="px-3 py-2">{totalAmount.toFixed(2)}</td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium mb-1">附件上传</label>
            <input type="file" multiple onChange={handleFileUpload} className="mb-2" />
            {form.attachments.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.attachments.map((url, i) => (
                  <div key={i} className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded">
                    <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                      附件 {i + 1}
                    </a>
                    <button onClick={() => removeAttachment(i)} className="text-red-600 hover:text-red-800 text-xs">×</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium mb-1">备注</label>
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
              className="w-full border rounded px-3 py-2" rows={3} />
          </div>

          <div className="flex gap-4 justify-end pt-4 border-t">
            <button onClick={() => { setShowForm(false); setForm(emptyApplication); setItems([]); setEditing(null); }}
              className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
            <button onClick={handleSubmit} disabled={loading || !form.applicant_name || !form.category || items.length === 0}
              className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">
              {loading ? '提交中...' : '提交申请'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">费用申请</h1>
      </div>
      
      <div className="flex gap-4 mb-4 flex-wrap">
        <input type="text" placeholder="搜索申请人或单号..." value={search} onChange={e => setSearch(e.target.value)}
          className="border rounded-lg px-4 py-2 flex-1 min-w-64" />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded-lg px-4 py-2">
          <option value="">全部状态</option>
          <option value="待审核">待审核</option>
          <option value="审核中">审核中</option>
          <option value="已核准">已核准</option>
          <option value="已驳回">已驳回</option>
        </select>
        <button onClick={exportToExcel} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
          汇出Excel
        </button>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">
          + 新增申请
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left">申请单号</th>
                <th className="px-4 py-3 text-left">申请人</th>
                <th className="px-4 py-3 text-left">申请日期</th>
                <th className="px-4 py-3 text-left">部门</th>
                <th className="px-4 py-3 text-left">费用类别</th>
                <th className="px-4 py-3 text-right">总金额</th>
                <th className="px-4 py-3 text-left">状态</th>
                <th className="px-4 py-3 text-center">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(app => (
                <tr key={app.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-sm">{app.application_number}</td>
                  <td className="px-4 py-3">{app.applicant_name}</td>
                  <td className="px-4 py-3">{app.application_date}</td>
                  <td className="px-4 py-3">{app.department}</td>
                  <td className="px-4 py-3">{app.category}</td>
                  <td className="px-4 py-3 text-right">{app.total_amount.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-sm ${
                      app.status === '已核准' ? 'bg-green-100 text-green-800' :
                      app.status === '已驳回' ? 'bg-red-100 text-red-800' :
                      app.status === '审核中' ? 'bg-blue-100 text-blue-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {app.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center space-x-2">
                    <button onClick={() => handleEdit(app)} className="text-blue-600 hover:underline">查看</button>
                    {app.status === '待审核' && (
                      <button onClick={() => handleDelete(app.id!)} className="text-red-600 hover:underline">删除</button>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚无申请记录</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-4 text-sm text-gray-500">共 {filtered.length} 笔申请</div>
    </div>
  );
}

// 费用审核页面
export function ExpenseReviewPage() {
  const [applications, setApplications] = useState<ExpenseApplication[]>([]);
  const [selectedApp, setSelectedApp] = useState<ExpenseApplication | null>(null);
  const [items, setItems] = useState<ExpenseItem[]>([]);
  const [reviews, setReviews] = useState<ExpenseReview[]>([]);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewAction, setReviewAction] = useState<'核准' | '驳回'>('核准');
  const [reviewComments, setReviewComments] = useState('');
  const [reviewerName, setReviewerName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadApplications(); }, []);

  const loadApplications = async () => {
    const { data } = await supabase.from('expense_applications').select('*').order('created_at', { ascending: false });
    setApplications(data || []);
  };

  const loadApplicationDetails = async (app: ExpenseApplication) => {
    setSelectedApp(app);
    const { data: itemsData } = await supabase.from('expense_items').select('*').eq('application_id', app.id);
    setItems(itemsData || []);
    const { data: reviewsData } = await supabase.from('expense_reviews').select('*').eq('application_id', app.id).order('created_at', { ascending: false });
    setReviews(reviewsData || []);
  };

  const handleReview = async () => {
    if (!selectedApp || !reviewerName.trim()) {
      alert('请填写审核人姓名');
      return;
    }

    setLoading(true);
    try {
      const newStatus = reviewAction === '核准' ? '已核准' : '已驳回';
      
      await supabase.from('expense_applications').update({ status: newStatus }).eq('id', selectedApp.id);
      
      await supabase.from('expense_reviews').insert({
        application_id: selectedApp.id!,
        reviewer_name: reviewerName,
        action: reviewAction,
        comments: reviewComments
      });

      setShowReviewForm(false);
      setReviewerName('');
      setReviewComments('');
      setSelectedApp(null);
      loadApplications();
    } finally {
      setLoading(false);
    }
  };

  const pendingApplications = applications.filter(app => app.status === '待审核' || app.status === '审核中');

  if (selectedApp) {
    return (
      <div className="p-6">
        <div className="max-w-5xl mx-auto">
          <button onClick={() => setSelectedApp(null)} className="mb-4 text-gray-600 hover:text-gray-800 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            返回列表
          </button>

          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-6">费用申请详情</h2>
            
            <div className="grid grid-cols-3 gap-4 mb-6 text-sm">
              <div><span className="text-gray-500">申请单号：</span><span className="font-mono">{selectedApp.application_number}</span></div>
              <div><span className="text-gray-500">申请人：</span>{selectedApp.applicant_name}</div>
              <div><span className="text-gray-500">申请日期：</span>{selectedApp.application_date}</div>
              <div><span className="text-gray-500">部门：</span>{selectedApp.department || '-'}</div>
              <div><span className="text-gray-500">费用类别：</span>{selectedApp.category}</div>
              <div>
                <span className="text-gray-500">状态：</span>
                <span className={`ml-2 px-2 py-1 rounded text-xs ${
                  selectedApp.status === '已核准' ? 'bg-green-100 text-green-800' :
                  selectedApp.status === '已驳回' ? 'bg-red-100 text-red-800' :
                  selectedApp.status === '审核中' ? 'bg-blue-100 text-blue-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {selectedApp.status}
                </span>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-medium mb-3">费用明细</h3>
              <table className="w-full text-sm border">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left border-b">日期</th>
                    <th className="px-3 py-2 text-left border-b">项目说明</th>
                    <th className="px-3 py-2 text-right border-b">金额</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(item => (
                    <tr key={item.id} className="border-b">
                      <td className="px-3 py-2">{item.item_date}</td>
                      <td className="px-3 py-2">{item.description}</td>
                      <td className="px-3 py-2 text-right">{item.amount.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50 font-medium">
                  <tr>
                    <td colSpan={2} className="px-3 py-2 text-right">总金额：</td>
                    <td className="px-3 py-2 text-right">{selectedApp.total_amount.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {selectedApp.attachments.length > 0 && (
              <div className="mb-6">
                <h3 className="font-medium mb-3">附件</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedApp.attachments.map((url, i) => (
                    <a key={i} href={url} target="_blank" rel="noopener noreferrer"
                      className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-sm">
                      附件 {i + 1}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {selectedApp.notes && (
              <div className="mb-6">
                <h3 className="font-medium mb-2">备注</h3>
                <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">{selectedApp.notes}</p>
              </div>
            )}

            {reviews.length > 0 && (
              <div className="mb-6">
                <h3 className="font-medium mb-3">审核记录</h3>
                <div className="space-y-2">
                  {reviews.map(review => (
                    <div key={review.id} className="border rounded p-3 text-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{review.reviewer_name}</span>
                        <span className={`px-2 py-1 rounded text-xs ${
                          review.action === '核准' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {review.action}
                        </span>
                      </div>
                      <div className="text-gray-600">审核时间：{new Date(review.review_date).toLocaleString('zh-CN')}</div>
                      {review.comments && <div className="mt-2 text-gray-700">审核意见：{review.comments}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(selectedApp.status === '待审核' || selectedApp.status === '审核中') && !showReviewForm && (
              <div className="flex gap-3 pt-4 border-t">
                <button onClick={() => { setReviewAction('核准'); setShowReviewForm(true); }}
                  className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700">
                  核准
                </button>
                <button onClick={() => { setReviewAction('驳回'); setShowReviewForm(true); }}
                  className="px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700">
                  驳回
                </button>
              </div>
            )}

            {showReviewForm && (
              <div className="pt-4 border-t">
                <h3 className="font-medium mb-3">审核操作：{reviewAction}</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">审核人 *</label>
                    <input type="text" value={reviewerName} onChange={e => setReviewerName(e.target.value)}
                      className="w-full border rounded px-3 py-2" placeholder="请输入审核人姓名" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">审核意见</label>
                    <textarea value={reviewComments} onChange={e => setReviewComments(e.target.value)}
                      className="w-full border rounded px-3 py-2" rows={3} placeholder="请填写审核意见（选填）" />
                  </div>
                  <div className="flex gap-3">
                    <button onClick={handleReview} disabled={loading || !reviewerName.trim()}
                      className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">
                      {loading ? '提交中...' : '确认提交'}
                    </button>
                    <button onClick={() => { setShowReviewForm(false); setReviewerName(''); setReviewComments(''); }}
                      className="px-6 py-2 border rounded hover:bg-gray-100">
                      取消
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">费用审核</h1>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
        <div className="px-6 py-4 bg-yellow-50 border-b">
          <h2 className="font-medium">待审核申请 ({pendingApplications.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left">申请单号</th>
                <th className="px-4 py-3 text-left">申请人</th>
                <th className="px-4 py-3 text-left">申请日期</th>
                <th className="px-4 py-3 text-left">费用类别</th>
                <th className="px-4 py-3 text-right">总金额</th>
                <th className="px-4 py-3 text-left">状态</th>
                <th className="px-4 py-3 text-center">操作</th>
              </tr>
            </thead>
            <tbody>
              {pendingApplications.map(app => (
                <tr key={app.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-sm">{app.application_number}</td>
                  <td className="px-4 py-3">{app.applicant_name}</td>
                  <td className="px-4 py-3">{app.application_date}</td>
                  <td className="px-4 py-3">{app.category}</td>
                  <td className="px-4 py-3 text-right">{app.total_amount.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-sm ${
                      app.status === '审核中' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {app.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => loadApplicationDetails(app)} className="text-emerald-600 hover:underline">
                      审核
                    </button>
                  </td>
                </tr>
              ))}
              {pendingApplications.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">暂无待审核申请</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b">
          <h2 className="font-medium">全部申请记录</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left">申请单号</th>
                <th className="px-4 py-3 text-left">申请人</th>
                <th className="px-4 py-3 text-left">申请日期</th>
                <th className="px-4 py-3 text-left">费用类别</th>
                <th className="px-4 py-3 text-right">总金额</th>
                <th className="px-4 py-3 text-left">状态</th>
                <th className="px-4 py-3 text-center">操作</th>
              </tr>
            </thead>
            <tbody>
              {applications.map(app => (
                <tr key={app.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-sm">{app.application_number}</td>
                  <td className="px-4 py-3">{app.applicant_name}</td>
                  <td className="px-4 py-3">{app.application_date}</td>
                  <td className="px-4 py-3">{app.category}</td>
                  <td className="px-4 py-3 text-right">{app.total_amount.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-sm ${
                      app.status === '已核准' ? 'bg-green-100 text-green-800' :
                      app.status === '已驳回' ? 'bg-red-100 text-red-800' :
                      app.status === '审核中' ? 'bg-blue-100 text-blue-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {app.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => loadApplicationDetails(app)} className="text-blue-600 hover:underline">
                      查看详情
                    </button>
                  </td>
                </tr>
              ))}
              {applications.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">尚无申请记录</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// 费用类别管理页面
export function ExpenseCategoriesPage() {
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ExpenseCategory | null>(null);
  const [loading, setLoading] = useState(false);

  const emptyCategory: ExpenseCategory = {
    name: '',
    description: ''
  };

  const [form, setForm] = useState<ExpenseCategory>(emptyCategory);

  useEffect(() => { loadCategories(); }, []);

  const loadCategories = async () => {
    const { data } = await supabase.from('expense_categories').select('*').order('name');
    setCategories(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) {
        await supabase.from('expense_categories').update(form).eq('id', editing.id);
      } else {
        await supabase.from('expense_categories').insert(form);
      }
      setShowForm(false);
      setForm(emptyCategory);
      setEditing(null);
      loadCategories();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (cat: ExpenseCategory) => {
    setForm(cat);
    setEditing(cat);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此类别吗？删除后可能影响已有申请记录。')) return;
    await supabase.from('expense_categories').delete().eq('id', id);
    loadCategories();
  };

  if (showForm) {
    return (
      <div className="p-6">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-6">{editing ? '编辑费用类别' : '新增费用类别'}</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">类别名称 *</label>
              <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full border rounded px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">描述</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={3} />
            </div>
          </div>
          <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
            <button onClick={() => { setShowForm(false); setForm(emptyCategory); setEditing(null); }}
              className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
            <button onClick={handleSubmit} disabled={loading || !form.name}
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
        <h1 className="text-2xl font-bold">费用类别管理</h1>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">
          + 新增类别
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">类别名称</th>
              <th className="px-4 py-3 text-left">描述</th>
              <th className="px-4 py-3 text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(cat => (
              <tr key={cat.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{cat.name}</td>
                <td className="px-4 py-3 text-gray-600">{cat.description}</td>
                <td className="px-4 py-3 text-center space-x-2">
                  <button onClick={() => handleEdit(cat)} className="text-blue-600 hover:underline">编辑</button>
                  <button onClick={() => handleDelete(cat.id!)} className="text-red-600 hover:underline">删除</button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr><td colSpan={3} className="px-4 py-8 text-center text-gray-500">尚无类别</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-4 text-sm text-gray-500">共 {categories.length} 个类别</div>
    </div>
  );
}
