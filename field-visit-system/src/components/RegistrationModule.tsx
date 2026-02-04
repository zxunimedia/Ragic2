import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import * as XLSX from 'xlsx';

// Types
interface Event {
  id?: string;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  location: string;
  registration_deadline: string;
  max_participants: number;
  fee: number;
  fee_type: string;
  status: string;
  custom_fields: CustomField[];
  created_at?: string;
}

interface CustomField {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'select' | 'checkbox';
  required: boolean;
  options?: string[];
}

interface Registration {
  id?: string;
  event_id: string;
  registration_number: string;
  name: string;
  id_number: string;
  phone: string;
  email: string;
  address: string;
  company_name: string;
  tax_id: string;
  custom_data: Record<string, unknown>;
  login_account: string;
  login_password: string;
  payment_status: string;
  payment_date: string;
  payment_method: string;
  receipt_id: string;
  notes: string;
  created_at?: string;
}

interface Receipt {
  id?: string;
  receipt_number: string;
  receipt_date: string;
  payer_name: string;
  id_or_tax_number: string;
  purpose: string;
  payment_method: string;
  amount: number;
  amount_chinese: string;
  handler: string;
  registration_id: string;
  created_at?: string;
}

interface ReceiptSettings {
  id?: string;
  org_name: string;
  org_english_name: string;
  case_number: string;
  tax_id: string;
  address: string;
  phone: string;
  fax: string;
  email: string;
  default_note: string;
  logo_url: string;
  stamp_url: string;
}

// Number to Chinese
const numberToChinese = (num: number): string => {
  const units = ['', '拾', '佰', '仟', '萬', '拾', '佰', '仟', '億'];
  const chars = ['零', '壹', '貳', '參', '肆', '伍', '陸', '柒', '捌', '玖'];
  const str = Math.floor(num).toString();
  let result = '';
  for (let i = 0; i < str.length; i++) {
    const digit = parseInt(str[i]);
    const unit = units[str.length - 1 - i];
    if (digit === 0) {
      if (result && result[result.length - 1] !== '零') result += '零';
    } else {
      result += chars[digit] + unit;
    }
  }
  result = result.replace(/零+$/, '');
  return result + '元整';
};

// Generate random password
const generatePassword = () => {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Events Page
export function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Event | null>(null);
  const [loading, setLoading] = useState(false);

  const emptyEvent: Event = {
    name: '', description: '', start_date: '', end_date: '', location: '',
    registration_deadline: '', max_participants: 0, fee: 0, fee_type: '報名費',
    status: 'open', custom_fields: []
  };
  const [form, setForm] = useState<Event>(emptyEvent);

  useEffect(() => { loadEvents(); }, []);

  const loadEvents = async () => {
    const { data } = await supabase.from('events').select('*').order('created_at', { ascending: false });
    setEvents(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) {
        await supabase.from('events').update({ ...form, updated_at: new Date().toISOString() }).eq('id', editing.id);
      } else {
        await supabase.from('events').insert(form);
      }
      setShowForm(false);
      setForm(emptyEvent);
      setEditing(null);
      loadEvents();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (event: Event) => {
    setForm(event);
    setEditing(event);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此活動嗎？相關報名記錄也會被刪除。')) return;
    await supabase.from('registrations').delete().eq('event_id', id);
    await supabase.from('events').delete().eq('id', id);
    loadEvents();
  };

  const addCustomField = () => {
    const newField: CustomField = {
      id: Date.now().toString(),
      name: '',
      type: 'text',
      required: false,
      options: []
    };
    setForm({ ...form, custom_fields: [...(form.custom_fields || []), newField] });
  };

  const updateCustomField = (index: number, field: Partial<CustomField>) => {
    const fields = [...(form.custom_fields || [])];
    fields[index] = { ...fields[index], ...field };
    setForm({ ...form, custom_fields: fields });
  };

  const removeCustomField = (index: number) => {
    const fields = (form.custom_fields || []).filter((_, i) => i !== index);
    setForm({ ...form, custom_fields: fields });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open': return <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">開放報名</span>;
      case 'closed': return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-sm">已截止</span>;
      case 'ended': return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-sm">已結束</span>;
      default: return <span className="px-2 py-1 bg-gray-100 rounded text-sm">{status}</span>;
    }
  };

  if (showForm) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-6">{editing ? '編輯活動' : '新增活動'}</h2>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">活動名稱 *</label>
              <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full border rounded px-3 py-2" required />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">活動說明</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={3} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">開始日期</label>
              <input type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">結束日期</label>
              <input type="date" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">活動地點</label>
              <input type="text" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">報名截止日</label>
              <input type="date" value={form.registration_deadline} onChange={e => setForm({ ...form, registration_deadline: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">人數上限</label>
              <input type="number" value={form.max_participants} onChange={e => setForm({ ...form, max_participants: parseInt(e.target.value) || 0 })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">費用</label>
              <input type="number" value={form.fee} onChange={e => setForm({ ...form, fee: parseFloat(e.target.value) || 0 })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">費用類別</label>
              <select value={form.fee_type} onChange={e => setForm({ ...form, fee_type: e.target.value })}
                className="w-full border rounded px-3 py-2">
                <option value="報名費">報名費</option>
                <option value="會費">會費</option>
                <option value="保證金">保證金</option>
                <option value="其他">其他</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">狀態</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                className="w-full border rounded px-3 py-2">
                <option value="open">開放報名</option>
                <option value="closed">已截止</option>
                <option value="ended">已結束</option>
              </select>
            </div>
          </div>

          {/* Custom Fields */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">自訂報名欄位</h3>
              <button onClick={addCustomField} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                + 新增欄位
              </button>
            </div>
            {(form.custom_fields || []).map((field, index) => (
              <div key={field.id} className="border rounded p-4 mb-3 bg-gray-50">
                <div className="grid grid-cols-4 gap-3">
                  <div>
                    <label className="block text-sm mb-1">欄位名稱</label>
                    <input type="text" value={field.name} onChange={e => updateCustomField(index, { name: e.target.value })}
                      className="w-full border rounded px-2 py-1" placeholder="例：用餐需求" />
                  </div>
                  <div>
                    <label className="block text-sm mb-1">類型</label>
                    <select value={field.type} onChange={e => updateCustomField(index, { type: e.target.value as CustomField['type'] })}
                      className="w-full border rounded px-2 py-1">
                      <option value="text">文字</option>
                      <option value="number">數字</option>
                      <option value="date">日期</option>
                      <option value="select">下拉選單</option>
                      <option value="checkbox">勾選</option>
                    </select>
                  </div>
                  <div className="flex items-end gap-2">
                    <label className="flex items-center gap-1">
                      <input type="checkbox" checked={field.required} onChange={e => updateCustomField(index, { required: e.target.checked })} />
                      <span className="text-sm">必填</span>
                    </label>
                  </div>
                  <div className="flex items-end">
                    <button onClick={() => removeCustomField(index)} className="text-red-600 hover:underline text-sm">移除</button>
                  </div>
                </div>
                {field.type === 'select' && (
                  <div className="mt-2">
                    <label className="block text-sm mb-1">選項（逗號分隔）</label>
                    <input type="text" value={(field.options || []).join(',')}
                      onChange={e => updateCustomField(index, { options: e.target.value.split(',').map(s => s.trim()) })}
                      className="w-full border rounded px-2 py-1" placeholder="選項1,選項2,選項3" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-4 justify-end pt-4 border-t">
            <button onClick={() => { setShowForm(false); setForm(emptyEvent); setEditing(null); }}
              className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
            <button onClick={handleSubmit} disabled={loading || !form.name}
              className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">
              {loading ? '儲存中...' : '儲存'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">活動管理</h1>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700">
          + 新增活動
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map(event => (
          <div key={event.id} className="bg-white rounded-lg shadow p-5 hover:shadow-lg transition">
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-bold text-lg">{event.name}</h3>
              {getStatusBadge(event.status)}
            </div>
            <p className="text-gray-600 text-sm mb-3 line-clamp-2">{event.description || '無說明'}</p>
            <div className="text-sm text-gray-500 space-y-1">
              {event.start_date && <div>日期: {event.start_date} ~ {event.end_date}</div>}
              {event.location && <div>地點: {event.location}</div>}
              <div>費用: ${event.fee} ({event.fee_type})</div>
              {event.registration_deadline && <div>報名截止: {event.registration_deadline}</div>}
            </div>
            <div className="flex gap-2 mt-4 pt-3 border-t">
              <button onClick={() => handleEdit(event)} className="text-blue-600 hover:underline text-sm">編輯</button>
              <button onClick={() => handleDelete(event.id!)} className="text-red-600 hover:underline text-sm">刪除</button>
            </div>
          </div>
        ))}
        {events.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500">尚無活動資料</div>
        )}
      </div>
    </div>
  );
}

// Registrations Page
export function RegistrationsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Registration | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const emptyReg: Registration = {
    event_id: '', registration_number: '', name: '', id_number: '', phone: '', email: '',
    address: '', company_name: '', tax_id: '', custom_data: {}, login_account: '',
    login_password: '', payment_status: 'unpaid', payment_date: '', payment_method: '',
    receipt_id: '', notes: ''
  };
  const [form, setForm] = useState<Registration>(emptyReg);

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    if (selectedEvent) loadRegistrations();
  }, [selectedEvent]);

  const loadEvents = async () => {
    const { data } = await supabase.from('events').select('*').order('created_at', { ascending: false });
    setEvents(data || []);
    if (data && data.length > 0) setSelectedEvent(data[0].id);
  };

  const loadRegistrations = async () => {
    if (!selectedEvent) return;
    const { data } = await supabase.from('registrations').select('*').eq('event_id', selectedEvent).order('created_at', { ascending: false });
    setRegistrations(data || []);
  };

  const generateRegNumber = () => {
    const now = new Date();
    const prefix = `R${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
    const seq = String(registrations.length + 1).padStart(4, '0');
    return prefix + seq;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let data = { ...form };
      if (!editing) {
        data.registration_number = generateRegNumber();
        data.login_account = data.phone || data.email?.split('@')[0] || generateRegNumber();
        data.login_password = generatePassword();
      }
      data.event_id = selectedEvent;

      if (editing?.id) {
        await supabase.from('registrations').update({ ...data, updated_at: new Date().toISOString() }).eq('id', editing.id);
      } else {
        await supabase.from('registrations').insert(data);
      }
      setShowForm(false);
      setForm(emptyReg);
      setEditing(null);
      loadRegistrations();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (reg: Registration) => {
    setForm(reg);
    setEditing(reg);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此報名記錄嗎？')) return;
    await supabase.from('registrations').delete().eq('id', id);
    loadRegistrations();
  };

  const exportToExcel = () => {
    const event = events.find(e => e.id === selectedEvent);
    const data = registrations.map(r => ({
      '報名編號': r.registration_number,
      '姓名': r.name,
      '身分證字號': r.id_number,
      '電話': r.phone,
      'Email': r.email,
      '地址': r.address,
      '公司名稱': r.company_name,
      '統一編號': r.tax_id,
      '帳號': r.login_account,
      '密碼': r.login_password,
      '繳費狀態': r.payment_status === 'paid' ? '已繳' : r.payment_status === 'refund' ? '退費' : '未繳',
      '繳費日期': r.payment_date,
      '繳費方式': r.payment_method,
      '備註': r.notes,
      ...r.custom_data as Record<string, unknown>
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '報名名單');
    XLSX.writeFile(wb, `${event?.name || '報名名單'}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const currentEvent = events.find(e => e.id === selectedEvent);
  const filtered = registrations.filter(r =>
    r.name.includes(search) || r.phone?.includes(search) || r.email?.includes(search) || r.registration_number?.includes(search)
  );

  const getPaymentBadge = (status: string) => {
    switch (status) {
      case 'paid': return <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">已繳</span>;
      case 'refund': return <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs">退費</span>;
      default: return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs">未繳</span>;
    }
  };

  if (showForm) {
    return (
      <div className="p-6">
        <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-6">{editing ? '編輯報名' : '新增報名'}</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">姓名 *</label>
              <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full border rounded px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">身分證字號</label>
              <input type="text" value={form.id_number} onChange={e => setForm({ ...form, id_number: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">電話</label>
              <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">地址</label>
              <input type="text" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">公司名稱</label>
              <input type="text" value={form.company_name} onChange={e => setForm({ ...form, company_name: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">統一編號</label>
              <input type="text" value={form.tax_id} onChange={e => setForm({ ...form, tax_id: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">繳費狀態</label>
              <select value={form.payment_status} onChange={e => setForm({ ...form, payment_status: e.target.value })}
                className="w-full border rounded px-3 py-2">
                <option value="unpaid">未繳</option>
                <option value="paid">已繳</option>
                <option value="refund">退費</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">繳費方式</label>
              <select value={form.payment_method} onChange={e => setForm({ ...form, payment_method: e.target.value })}
                className="w-full border rounded px-3 py-2">
                <option value="">請選擇</option>
                <option value="現金">現金</option>
                <option value="匯款">匯款</option>
                <option value="信用卡">信用卡</option>
                <option value="支票">支票</option>
              </select>
            </div>
            {form.payment_status === 'paid' && (
              <div>
                <label className="block text-sm font-medium mb-1">繳費日期</label>
                <input type="date" value={form.payment_date} onChange={e => setForm({ ...form, payment_date: e.target.value })}
                  className="w-full border rounded px-3 py-2" />
              </div>
            )}
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">備註</label>
              <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>

            {/* Custom Fields */}
            {(currentEvent?.custom_fields || []).map(field => (
              <div key={field.id}>
                <label className="block text-sm font-medium mb-1">
                  {field.name} {field.required && '*'}
                </label>
                {field.type === 'select' ? (
                  <select
                    value={String(form.custom_data[field.name] || '')}
                    onChange={e => setForm({ ...form, custom_data: { ...form.custom_data, [field.name]: e.target.value } })}
                    className="w-full border rounded px-3 py-2">
                    <option value="">請選擇</option>
                    {(field.options || []).map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                ) : field.type === 'checkbox' ? (
                  <input type="checkbox" checked={Boolean(form.custom_data[field.name])}
                    onChange={e => setForm({ ...form, custom_data: { ...form.custom_data, [field.name]: e.target.checked } })}
                    className="w-5 h-5" />
                ) : (
                  <input type={field.type} value={String(form.custom_data[field.name] || '')}
                    onChange={e => setForm({ ...form, custom_data: { ...form.custom_data, [field.name]: e.target.value } })}
                    className="w-full border rounded px-3 py-2" />
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
            <button onClick={() => { setShowForm(false); setForm(emptyReg); setEditing(null); }}
              className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
            <button onClick={handleSubmit} disabled={loading || !form.name}
              className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">
              {loading ? '儲存中...' : '儲存'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">報名名單</h1>
        <div className="flex gap-3">
          <button onClick={exportToExcel} disabled={registrations.length === 0}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
            匯出 Excel
          </button>
          <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">
            + 新增報名
          </button>
        </div>
      </div>

      <div className="flex gap-4 mb-4">
        <select value={selectedEvent} onChange={e => setSelectedEvent(e.target.value)}
          className="border rounded-lg px-4 py-2 min-w-[200px]">
          {events.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
        <input type="text" placeholder="搜尋姓名/電話/Email..." value={search} onChange={e => setSearch(e.target.value)}
          className="border rounded-lg px-4 py-2 w-64" />
        <div className="ml-auto text-gray-600">
          共 {filtered.length} 筆報名
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">報名編號</th>
              <th className="px-4 py-3 text-left">姓名</th>
              <th className="px-4 py-3 text-left">電話</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">帳號/密碼</th>
              <th className="px-4 py-3 text-left">繳費狀態</th>
              <th className="px-4 py-3 text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(reg => (
              <tr key={reg.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">{reg.registration_number}</td>
                <td className="px-4 py-3 font-medium">{reg.name}</td>
                <td className="px-4 py-3">{reg.phone}</td>
                <td className="px-4 py-3">{reg.email}</td>
                <td className="px-4 py-3 text-sm">
                  <div>{reg.login_account}</div>
                  <div className="text-gray-400">{reg.login_password}</div>
                </td>
                <td className="px-4 py-3">{getPaymentBadge(reg.payment_status)}</td>
                <td className="px-4 py-3 text-center space-x-2">
                  <button onClick={() => handleEdit(reg)} className="text-blue-600 hover:underline">編輯</button>
                  <button onClick={() => handleDelete(reg.id!)} className="text-red-600 hover:underline">刪除</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">尚無報名資料</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Receipts Page
export function ReceiptsPage() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [settings, setSettings] = useState<ReceiptSettings | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showPreview, setShowPreview] = useState<Receipt | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedReg, setSelectedReg] = useState<Registration | null>(null);

  const emptyReceipt: Receipt = {
    receipt_number: '', receipt_date: new Date().toISOString().split('T')[0],
    payer_name: '', id_or_tax_number: '', purpose: '', payment_method: '',
    amount: 0, amount_chinese: '', handler: '', registration_id: ''
  };
  const [form, setForm] = useState<Receipt>(emptyReceipt);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [receiptsRes, regsRes, eventsRes, settingsRes] = await Promise.all([
      supabase.from('receipts').select('*').order('created_at', { ascending: false }),
      supabase.from('registrations').select('*').eq('payment_status', 'paid'),
      supabase.from('events').select('*'),
      supabase.from('receipt_settings').select('*').single()
    ]);
    setReceipts(receiptsRes.data || []);
    setRegistrations(regsRes.data || []);
    setEvents(eventsRes.data || []);
    setSettings(settingsRes.data);
  };

  const generateReceiptNumber = () => {
    const now = new Date();
    const year = now.getFullYear() - 1911; // 民國年
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const existing = receipts.filter(r => r.receipt_number?.startsWith(`M${year}${month}`));
    const seq = String(existing.length + 1).padStart(4, '0');
    return `M${year}${month}-${seq}`;
  };

  const handleSelectRegistration = (reg: Registration) => {
    const event = events.find(e => e.id === reg.event_id);
    setSelectedReg(reg);
    setForm({
      ...emptyReceipt,
      receipt_number: generateReceiptNumber(),
      payer_name: reg.company_name || reg.name,
      id_or_tax_number: reg.tax_id || reg.id_number,
      purpose: event?.fee_type || '報名費',
      payment_method: reg.payment_method,
      amount: event?.fee || 0,
      amount_chinese: numberToChinese(event?.fee || 0),
      registration_id: reg.id!
    });
    setShowForm(true);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const data = { ...form, amount_chinese: numberToChinese(form.amount) };
      await supabase.from('receipts').insert(data);
      if (selectedReg?.id) {
        await supabase.from('registrations').update({ receipt_id: data.receipt_number }).eq('id', selectedReg.id);
      }
      setShowForm(false);
      setForm(emptyReceipt);
      setSelectedReg(null);
      loadData();
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = (receipt: Receipt) => {
    setShowPreview(receipt);
  };

  // Receipt Preview Modal
  if (showPreview) {
    const printReceipt = () => {
      const content = document.getElementById('receipt-print-area');
      if (!content) return;
      const printWindow = window.open('', '', 'width=800,height=600');
      if (!printWindow) return;
      printWindow.document.write(`
        <html>
          <head>
            <title>收據列印</title>
            <style>
              body { font-family: "Microsoft JhengHei", sans-serif; padding: 20px; }
              .receipt { border: 2px solid #000; padding: 20px; max-width: 700px; margin: 0 auto; }
              .header { text-align: center; margin-bottom: 20px; }
              .header h1 { font-size: 24px; margin: 10px 0; }
              .header h2 { font-size: 18px; margin: 5px 0; color: #333; }
              .receipt-number { text-align: right; font-size: 14px; margin-bottom: 10px; }
              table { width: 100%; border-collapse: collapse; margin: 20px 0; }
              th, td { border: 1px solid #000; padding: 8px; text-align: center; }
              th { background: #f5f5f5; }
              .org-info { font-size: 12px; margin-top: 20px; line-height: 1.6; }
              .note { font-size: 11px; margin-top: 15px; padding: 10px; background: #f9f9f9; }
              .amount-large { font-size: 16px; font-weight: bold; }
              @media print { body { padding: 0; } }
            </style>
          </head>
          <body>${content.innerHTML}</body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => { printWindow.print(); printWindow.close(); }, 250);
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-auto">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-bold">收據預覽</h2>
            <div className="flex gap-2">
              <button onClick={printReceipt} className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700">列印</button>
              <button onClick={() => setShowPreview(null)} className="px-4 py-2 border rounded hover:bg-gray-100">關閉</button>
            </div>
          </div>
          <div id="receipt-print-area" className="p-6">
            <div className="receipt border-2 border-black p-6">
              <div className="header text-center mb-6">
                <img src="/images/receipt-logo.png" alt="Logo" className="h-16 mx-auto mb-2" />
                <h1 className="text-2xl font-bold">{settings?.org_name || '社團法人台灣原住民族學院促進會'}</h1>
                <h2 className="text-lg text-gray-700">收 執 聯</h2>
              </div>
              <div className="text-right mb-4">收據編號: {showPreview.receipt_number}</div>
              <table className="w-full border-collapse">
                <tbody>
                  <tr>
                    <th className="border border-black bg-gray-100 px-3 py-2 w-32">日期</th>
                    <td className="border border-black px-3 py-2">{showPreview.receipt_date}</td>
                    <th className="border border-black bg-gray-100 px-3 py-2 w-32">經辦人</th>
                    <td className="border border-black px-3 py-2">{showPreview.handler}</td>
                  </tr>
                  <tr>
                    <th className="border border-black bg-gray-100 px-3 py-2">姓名/抬頭</th>
                    <td className="border border-black px-3 py-2" colSpan={3}>{showPreview.payer_name}</td>
                  </tr>
                  <tr>
                    <th className="border border-black bg-gray-100 px-3 py-2">身分證/統編</th>
                    <td className="border border-black px-3 py-2" colSpan={3}>{showPreview.id_or_tax_number}</td>
                  </tr>
                  <tr>
                    <th className="border border-black bg-gray-100 px-3 py-2">收入用途/類別</th>
                    <td className="border border-black px-3 py-2">{showPreview.purpose}</td>
                    <th className="border border-black bg-gray-100 px-3 py-2">繳費方式</th>
                    <td className="border border-black px-3 py-2">{showPreview.payment_method}</td>
                  </tr>
                  <tr>
                    <th className="border border-black bg-gray-100 px-3 py-2">金額(大寫)</th>
                    <td className="border border-black px-3 py-2 text-lg font-bold" colSpan={3}>{showPreview.amount_chinese}</td>
                  </tr>
                  <tr>
                    <th className="border border-black bg-gray-100 px-3 py-2">金額(小寫)</th>
                    <td className="border border-black px-3 py-2 text-xl font-bold" colSpan={3}>NT$ {showPreview.amount.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
              <div className="org-info text-sm mt-6 leading-relaxed">
                <p><strong>{settings?.org_name || '社團法人台灣原住民族學院促進會'}</strong></p>
                {settings?.case_number && <p>立案字號: {settings.case_number}</p>}
                {settings?.tax_id && <p>統一編號: {settings.tax_id}</p>}
                {settings?.address && <p>地址: {settings.address}</p>}
                {settings?.phone && <p>電話: {settings.phone} {settings?.fax && `傳真: ${settings.fax}`}</p>}
              </div>
              {settings?.default_note && (
                <div className="note text-xs mt-4 p-3 bg-gray-50 border">
                  <strong>備註說明:</strong><br />
                  {settings.default_note}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showForm) {
    return (
      <div className="p-6">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-6">開立收據</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">收據編號</label>
              <input type="text" value={form.receipt_number} readOnly className="w-full border rounded px-3 py-2 bg-gray-100" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">日期</label>
              <input type="date" value={form.receipt_date} onChange={e => setForm({ ...form, receipt_date: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">姓名/抬頭 *</label>
              <input type="text" value={form.payer_name} onChange={e => setForm({ ...form, payer_name: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">身分證/統一編號</label>
              <input type="text" value={form.id_or_tax_number} onChange={e => setForm({ ...form, id_or_tax_number: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">收入用途/類別</label>
              <select value={form.purpose} onChange={e => setForm({ ...form, purpose: e.target.value })}
                className="w-full border rounded px-3 py-2">
                <option value="報名費">報名費</option>
                <option value="會費">會費</option>
                <option value="保證金">保證金</option>
                <option value="其他">其他</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">繳費方式</label>
              <select value={form.payment_method} onChange={e => setForm({ ...form, payment_method: e.target.value })}
                className="w-full border rounded px-3 py-2">
                <option value="現金">現金</option>
                <option value="匯款">匯款</option>
                <option value="信用卡">信用卡</option>
                <option value="支票">支票</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">金額 *</label>
              <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: parseFloat(e.target.value) || 0 })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">大寫金額</label>
              <input type="text" value={numberToChinese(form.amount)} readOnly className="w-full border rounded px-3 py-2 bg-gray-100" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">經辦人</label>
              <input type="text" value={form.handler} onChange={e => setForm({ ...form, handler: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
          </div>
          <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
            <button onClick={() => { setShowForm(false); setForm(emptyReceipt); setSelectedReg(null); }}
              className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
            <button onClick={handleSubmit} disabled={loading || !form.payer_name || !form.amount}
              className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">
              {loading ? '開立中...' : '開立收據'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Filter registrations that don't have receipts yet
  const pendingRegs = registrations.filter(r => !receipts.some(rec => rec.registration_id === r.id));

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">收據管理</h1>
        <button onClick={() => { setForm({ ...emptyReceipt, receipt_number: generateReceiptNumber() }); setShowForm(true); }}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">
          + 手動開立
        </button>
      </div>

      {pendingRegs.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <h3 className="font-semibold mb-3">待開立收據的報名記錄 ({pendingRegs.length})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {pendingRegs.slice(0, 6).map(reg => {
              const event = events.find(e => e.id === reg.event_id);
              return (
                <div key={reg.id} className="bg-white rounded p-3 border flex justify-between items-center">
                  <div>
                    <div className="font-medium">{reg.name}</div>
                    <div className="text-sm text-gray-500">{event?.name} - ${event?.fee}</div>
                  </div>
                  <button onClick={() => handleSelectRegistration(reg)}
                    className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">
                    開立
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">收據編號</th>
              <th className="px-4 py-3 text-left">日期</th>
              <th className="px-4 py-3 text-left">姓名/抬頭</th>
              <th className="px-4 py-3 text-left">用途</th>
              <th className="px-4 py-3 text-right">金額</th>
              <th className="px-4 py-3 text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            {receipts.map(receipt => (
              <tr key={receipt.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 font-mono">{receipt.receipt_number}</td>
                <td className="px-4 py-3">{receipt.receipt_date}</td>
                <td className="px-4 py-3">{receipt.payer_name}</td>
                <td className="px-4 py-3">{receipt.purpose}</td>
                <td className="px-4 py-3 text-right font-medium">${receipt.amount.toLocaleString()}</td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => handlePrint(receipt)} className="text-emerald-600 hover:underline">預覽/列印</button>
                </td>
              </tr>
            ))}
            {receipts.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">尚無收據資料</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Receipt Settings Page
export function ReceiptSettingsPage() {
  const [settings, setSettings] = useState<ReceiptSettings>({
    org_name: '社團法人台灣原住民族學院促進會',
    org_english_name: '',
    case_number: '',
    tax_id: '',
    address: '',
    phone: '',
    fax: '',
    email: '',
    default_note: '',
    logo_url: '/images/receipt-logo.png',
    stamp_url: ''
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const { data } = await supabase.from('receipt_settings').select('*').single();
    if (data) setSettings(data);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const { data: existing } = await supabase.from('receipt_settings').select('id').single();
      if (existing) {
        await supabase.from('receipt_settings').update({ ...settings, updated_at: new Date().toISOString() }).eq('id', existing.id);
      } else {
        await supabase.from('receipt_settings').insert(settings);
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">收據設定</h1>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4 pb-2 border-b">組織資訊</h2>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">組織名稱</label>
              <input type="text" value={settings.org_name} onChange={e => setSettings({ ...settings, org_name: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">英文名稱</label>
              <input type="text" value={settings.org_english_name} onChange={e => setSettings({ ...settings, org_english_name: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">立案字號</label>
              <input type="text" value={settings.case_number} onChange={e => setSettings({ ...settings, case_number: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">統一編號</label>
              <input type="text" value={settings.tax_id} onChange={e => setSettings({ ...settings, tax_id: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">地址</label>
              <input type="text" value={settings.address} onChange={e => setSettings({ ...settings, address: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">電話</label>
              <input type="text" value={settings.phone} onChange={e => setSettings({ ...settings, phone: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">傳真</label>
              <input type="text" value={settings.fax} onChange={e => setSettings({ ...settings, fax: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">Email</label>
              <input type="email" value={settings.email} onChange={e => setSettings({ ...settings, email: e.target.value })}
                className="w-full border rounded px-3 py-2" />
            </div>
          </div>

          <h2 className="text-lg font-semibold mb-4 pb-2 border-b">收據備註說明</h2>
          <div className="mb-6">
            <label className="block text-sm font-medium mb-1">預設備註（會顯示在所有收據上）</label>
            <textarea value={settings.default_note} onChange={e => setSettings({ ...settings, default_note: e.target.value })}
              className="w-full border rounded px-3 py-2" rows={4}
              placeholder="例：本收據為正式收據，請妥善保管。如有任何問題，請洽本會。" />
          </div>

          <h2 className="text-lg font-semibold mb-4 pb-2 border-b">圖片設定</h2>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-1">Logo 網址</label>
              <input type="text" value={settings.logo_url} onChange={e => setSettings({ ...settings, logo_url: e.target.value })}
                className="w-full border rounded px-3 py-2" placeholder="/images/logo.png" />
              {settings.logo_url && <img src={settings.logo_url} alt="Logo Preview" className="h-16 mt-2" />}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">印章圖片網址</label>
              <input type="text" value={settings.stamp_url} onChange={e => setSettings({ ...settings, stamp_url: e.target.value })}
                className="w-full border rounded px-3 py-2" placeholder="/images/stamp.png" />
              {settings.stamp_url && <img src={settings.stamp_url} alt="Stamp Preview" className="h-16 mt-2" />}
            </div>
          </div>

          <div className="flex items-center justify-end gap-4 pt-4 border-t">
            {saved && <span className="text-green-600">設定已儲存!</span>}
            <button onClick={handleSave} disabled={loading}
              className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">
              {loading ? '儲存中...' : '儲存設定'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


// Registrant Login Page (Public)
export function RegistrantLoginPage({ onLogin }: { onLogin: (reg: Registration) => void }) {
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data, error: err } = await supabase
        .from('registrations')
        .select('*')
        .eq('login_account', account)
        .eq('login_password', password)
        .single();
      
      if (err || !data) {
        setError('帳號或密碼錯誤');
        return;
      }
      onLogin(data);
    } catch {
      setError('登入失敗，請稍後再試');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <img src="/logo.png" alt="Logo" className="h-20 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-gray-800">報名者登入</h1>
          <p className="text-gray-500 text-sm mt-2">使用您收到的帳號密碼登入</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">帳號</label>
            <input type="text" value={account} onChange={e => setAccount(e.target.value)}
              className="w-full border rounded-lg px-4 py-3" required placeholder="請輸入帳號" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">密碼</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              className="w-full border rounded-lg px-4 py-3" required placeholder="請輸入密碼" />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50">
            {loading ? '登入中...' : '登入'}
          </button>
        </form>
        <div className="mt-6 text-center">
          <a href="/" className="text-sm text-gray-500 hover:text-gray-700">返回首頁</a>
        </div>
      </div>
    </div>
  );
}

// Registrant Portal (After Login)
export function RegistrantPortal({ registration: initialReg, onLogout }: { registration: Registration; onLogout: () => void }) {
  const [registration, setRegistration] = useState<Registration>(initialReg);
  const [event, setEvent] = useState<Event | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<Registration>(initialReg);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadData();
  }, [registration.id]);

  const loadData = async () => {
    // Load event info
    if (registration.event_id) {
      const { data: eventData } = await supabase.from('events').select('*').eq('id', registration.event_id).single();
      if (eventData) setEvent(eventData);
    }
    // Load receipt if exists
    if (registration.receipt_id) {
      const { data: receiptData } = await supabase.from('receipts').select('*').eq('receipt_number', registration.receipt_id).single();
      if (receiptData) setReceipt(receiptData);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const updateData = {
        name: form.name,
        phone: form.phone,
        email: form.email,
        address: form.address,
        company_name: form.company_name,
        tax_id: form.tax_id,
        custom_data: form.custom_data,
        updated_at: new Date().toISOString()
      };
      await supabase.from('registrations').update(updateData).eq('id', registration.id);
      setRegistration({ ...registration, ...updateData });
      setIsEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setLoading(false);
    }
  };

  const getPaymentStatusText = (status: string) => {
    switch (status) {
      case 'paid': return { text: '已繳費', color: 'bg-green-100 text-green-800' };
      case 'refund': return { text: '已退費', color: 'bg-red-100 text-red-800' };
      default: return { text: '待繳費', color: 'bg-yellow-100 text-yellow-800' };
    }
  };

  const paymentStatus = getPaymentStatusText(registration.payment_status);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Logo" className="h-10" />
            <div>
              <h1 className="font-bold text-gray-800">報名資料管理</h1>
              <p className="text-sm text-gray-500">歡迎, {registration.name}</p>
            </div>
          </div>
          <button onClick={onLogout} className="text-red-600 hover:underline text-sm">登出</button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        {saved && (
          <div className="bg-green-100 border border-green-200 text-green-800 px-4 py-3 rounded mb-6">
            資料已儲存成功！
          </div>
        )}

        {/* Event Info */}
        {event && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h2 className="font-bold text-blue-800 mb-2">報名活動</h2>
            <div className="text-blue-700">
              <p className="font-semibold text-lg">{event.name}</p>
              {event.start_date && <p className="text-sm">活動日期: {event.start_date} ~ {event.end_date}</p>}
              {event.location && <p className="text-sm">地點: {event.location}</p>}
            </div>
          </div>
        )}

        {/* Payment Status */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">繳費狀態</h2>
            <span className={`px-4 py-2 rounded-full font-medium ${paymentStatus.color}`}>
              {paymentStatus.text}
            </span>
          </div>
          {registration.payment_status === 'paid' && (
            <div className="mt-4 text-sm text-gray-600">
              <p>繳費日期: {registration.payment_date || '-'}</p>
              <p>繳費方式: {registration.payment_method || '-'}</p>
              {event && <p>繳費金額: NT$ {event.fee?.toLocaleString()}</p>}
            </div>
          )}
          {registration.payment_status === 'unpaid' && event && event.fee > 0 && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded text-sm">
              <p className="font-medium">待繳金額: NT$ {event.fee.toLocaleString()}</p>
              <p className="text-gray-600 mt-1">請依照指定方式完成繳費，繳費後請聯繫主辦單位更新狀態。</p>
            </div>
          )}
        </div>

        {/* Receipt Info */}
        {receipt && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-lg font-bold mb-4">收據資訊</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">收據編號:</span> {receipt.receipt_number}</div>
              <div><span className="text-gray-500">開立日期:</span> {receipt.receipt_date}</div>
              <div><span className="text-gray-500">金額:</span> NT$ {receipt.amount?.toLocaleString()}</div>
              <div><span className="text-gray-500">用途:</span> {receipt.purpose}</div>
            </div>
          </div>
        )}

        {/* Registration Info */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold">報名資料</h2>
            {!isEditing ? (
              <button onClick={() => { setForm(registration); setIsEditing(true); }}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                編輯資料
              </button>
            ) : (
              <div className="flex gap-2">
                <button onClick={() => setIsEditing(false)} className="px-4 py-2 border rounded hover:bg-gray-100">取消</button>
                <button onClick={handleSave} disabled={loading}
                  className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700 disabled:opacity-50">
                  {loading ? '儲存中...' : '儲存'}
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">報名編號</label>
              <p className="font-mono">{registration.registration_number}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">姓名</label>
              {isEditing ? (
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full border rounded px-3 py-2" />
              ) : (
                <p>{registration.name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">電話</label>
              {isEditing ? (
                <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                  className="w-full border rounded px-3 py-2" />
              ) : (
                <p>{registration.phone || '-'}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
              {isEditing ? (
                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full border rounded px-3 py-2" />
              ) : (
                <p>{registration.email || '-'}</p>
              )}
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-500 mb-1">地址</label>
              {isEditing ? (
                <input type="text" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
                  className="w-full border rounded px-3 py-2" />
              ) : (
                <p>{registration.address || '-'}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">公司名稱</label>
              {isEditing ? (
                <input type="text" value={form.company_name} onChange={e => setForm({ ...form, company_name: e.target.value })}
                  className="w-full border rounded px-3 py-2" />
              ) : (
                <p>{registration.company_name || '-'}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">統一編號</label>
              {isEditing ? (
                <input type="text" value={form.tax_id} onChange={e => setForm({ ...form, tax_id: e.target.value })}
                  className="w-full border rounded px-3 py-2" />
              ) : (
                <p>{registration.tax_id || '-'}</p>
              )}
            </div>

            {/* Custom Fields */}
            {event?.custom_fields?.map(field => (
              <div key={field.id}>
                <label className="block text-sm font-medium text-gray-500 mb-1">{field.name}</label>
                {isEditing ? (
                  field.type === 'select' ? (
                    <select value={String(form.custom_data[field.name] || '')}
                      onChange={e => setForm({ ...form, custom_data: { ...form.custom_data, [field.name]: e.target.value } })}
                      className="w-full border rounded px-3 py-2">
                      <option value="">請選擇</option>
                      {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  ) : field.type === 'checkbox' ? (
                    <input type="checkbox" checked={Boolean(form.custom_data[field.name])}
                      onChange={e => setForm({ ...form, custom_data: { ...form.custom_data, [field.name]: e.target.checked } })}
                      className="w-5 h-5" />
                  ) : (
                    <input type={field.type} value={String(form.custom_data[field.name] || '')}
                      onChange={e => setForm({ ...form, custom_data: { ...form.custom_data, [field.name]: e.target.value } })}
                      className="w-full border rounded px-3 py-2" />
                  )
                ) : (
                  <p>{String(registration.custom_data[field.name] || '-')}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Account Info */}
        <div className="mt-6 p-4 bg-gray-100 rounded-lg text-sm text-gray-600">
          <p><strong>您的登入帳號:</strong> {registration.login_account}</p>
          <p className="text-xs mt-1">如需修改密碼，請聯繫主辦單位</p>
        </div>
      </main>
    </div>
  );
}

// Combined Registrant Page (handles login state)
export function RegistrantPage() {
  const [loggedInRegistrant, setLoggedInRegistrant] = useState<Registration | null>(null);

  // Check for saved session
  useEffect(() => {
    const saved = sessionStorage.getItem('registrant');
    if (saved) {
      try {
        setLoggedInRegistrant(JSON.parse(saved));
      } catch {}
    }
  }, []);

  const handleLogin = (reg: Registration) => {
    sessionStorage.setItem('registrant', JSON.stringify(reg));
    setLoggedInRegistrant(reg);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('registrant');
    setLoggedInRegistrant(null);
  };

  if (loggedInRegistrant) {
    return <RegistrantPortal registration={loggedInRegistrant} onLogout={handleLogout} />;
  }

  return <RegistrantLoginPage onLogin={handleLogin} />;
}
