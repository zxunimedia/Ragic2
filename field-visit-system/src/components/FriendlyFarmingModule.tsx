import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface Farmer {
  id?: string;
  entity_type: string;
  name: string;
  phone: string;
  phone2: string;
  fax: string;
  mobile: string;
  email: string;
  wechat: string;
  qq: string;
  job_title: string;
  status: string;
  verification_status: string;
  inspection_batch: string;
  inspection_date: string;
  next_inspection: string;
  certification_unit: string;
  previous_admin_date: string;
  notes: string;
}

interface LandOBBO {
  id?: string;
  farmer_id: string;
  land_number: string;
  crop_name: string;
  area_hectare: number;
  county: string;
  township: string;
  verification_standard: string;
  review_field: string;
  first_verification: string;
  current_verification: string;
  next_verification: string;
  internal_verification: string;
  certificate_type: string;
  confirmed: boolean;
  notes: string;
}

interface TimelineRecord {
  id?: string;
  entity_type: string;
  entity_id: string;
  record_type: string;
  title: string;
  description: string;
  record_date: string;
  created_by: string;
}

interface FarmerVisit {
  id?: string;
  farmer_id: string;
  visit_date: string;
  visitor_name: string;
  purpose: string;
  notes: string;
}

interface FarmerExpense {
  id?: string;
  farmer_id: string;
  expense_date: string;
  category: string;
  amount: number;
  description: string;
}

interface FarmerAccounting {
  id?: string;
  farmer_id: string;
  transaction_date: string;
  transaction_type: string;
  amount: number;
  description: string;
}

interface FarmerNote {
  id?: string;
  farmer_id: string;
  note_date: string;
  content: string;
  author: string;
}

// 土地耕作者列表页
export function FarmersPage() {
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Farmer | null>(null);
  const [selectedFarmer, setSelectedFarmer] = useState<Farmer | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const emptyFarmer: Farmer = {
    entity_type: 'individual',
    name: '',
    phone: '',
    phone2: '',
    fax: '',
    mobile: '',
    email: '',
    wechat: '',
    qq: '',
    job_title: '',
    status: '',
    verification_status: '',
    inspection_batch: '',
    inspection_date: '',
    next_inspection: '',
    certification_unit: '',
    previous_admin_date: '',
    notes: ''
  };

  const [form, setForm] = useState<Farmer>(emptyFarmer);

  useEffect(() => { loadFarmers(); }, []);

  const loadFarmers = async () => {
    const { data } = await supabase.from('farmers').select('*').order('name');
    setFarmers(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) {
        await supabase.from('farmers').update(form).eq('id', editing.id);
        // 创建时间轴记录
        await supabase.from('timeline_records').insert({
          entity_type: 'farmer',
          entity_id: editing.id,
          record_type: 'update',
          title: '更新耕作者资料',
          description: `更新了 ${form.name} 的资料`,
          created_by: 'system'
        });
      } else {
        const { data } = await supabase.from('farmers').insert(form).select().single();
        if (data) {
          await supabase.from('timeline_records').insert({
            entity_type: 'farmer',
            entity_id: data.id,
            record_type: 'create',
            title: '创建耕作者',
            description: `创建了新耕作者 ${form.name}`,
            created_by: 'system'
          });
        }
      }
      setShowForm(false);
      setForm(emptyFarmer);
      setEditing(null);
      loadFarmers();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('确定删除此耕作者？')) {
      await supabase.from('farmers').delete().eq('id', id);
      setSelectedFarmer(null);
      loadFarmers();
    }
  };

  const filtered = farmers.filter(f =>
    f.name.includes(search) || (f.phone || '').includes(search)
  );

  // 表单视图
  if (showForm) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '编辑土地耕作者' : '新增土地耕作者'}</h2>
      <div className="mb-4">
        <label className="block font-medium mb-2">类型</label>
        <div className="flex gap-4">
          <label className="flex items-center gap-2">
            <input type="radio" checked={form.entity_type === 'individual'} onChange={() => setForm({...form, entity_type: 'individual'})} />
            个人
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" checked={form.entity_type === 'company'} onChange={() => setForm({...form, entity_type: 'company'})} />
            公司
          </label>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4 text-sm">
        <div><label className="block font-medium mb-1">农户姓名 *</label><input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">电话</label><input type="text" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">电话2</label><input type="text" value={form.phone2} onChange={e => setForm({...form, phone2: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">传真</label><input type="text" value={form.fax} onChange={e => setForm({...form, fax: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">手机</label><input type="text" value={form.mobile} onChange={e => setForm({...form, mobile: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">Email</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">微信</label><input type="text" value={form.wechat} onChange={e => setForm({...form, wechat: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">QQ</label><input type="text" value={form.qq} onChange={e => setForm({...form, qq: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">工作职称</label><input type="text" value={form.job_title} onChange={e => setForm({...form, job_title: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">Status</label><input type="text" value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">验证状态</label><input type="text" value={form.verification_status} onChange={e => setForm({...form, verification_status: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">本次抽验批次编号</label><input type="text" value={form.inspection_batch} onChange={e => setForm({...form, inspection_batch: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">本次查验日期</label><input type="date" value={form.inspection_date} onChange={e => setForm({...form, inspection_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">下次查验日期</label><input type="date" value={form.next_inspection} onChange={e => setForm({...form, next_inspection: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">有机验证单位</label><input type="text" value={form.certification_unit} onChange={e => setForm({...form, certification_unit: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">前任行政日期</label><input type="date" value={form.previous_admin_date} onChange={e => setForm({...form, previous_admin_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div className="col-span-3"><label className="block font-medium mb-1">备注</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={3} /></div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyFarmer); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading || !form.name} className="px-6 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{loading ? '储存中...' : '储存'}</button>
      </div>
    </div></div>
  );

  // 详情视图
  if (selectedFarmer) {
    return <FarmerDetailPage farmer={selectedFarmer} onBack={() => setSelectedFarmer(null)} onEdit={() => { setForm(selectedFarmer); setEditing(selectedFarmer); setShowForm(true); setSelectedFarmer(null); }} onDelete={handleDelete} />;
  }

  // 主列表视图
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <input type="text" placeholder="搜寻姓名/电话..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg">+ 新增耕作者</button>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm"><thead className="bg-gray-100"><tr>
          <th className="px-4 py-3 text-left">农户姓名</th>
          <th className="px-4 py-3 text-left">电话</th>
          <th className="px-4 py-3 text-left">本次抽验批次编号</th>
          <th className="px-4 py-3 text-left">本次查验日期</th>
          <th className="px-4 py-3 text-left">下次查验日期</th>
          <th className="px-4 py-3 text-left">有机验证单位</th>
          <th className="px-4 py-3 text-left">前任行政日期</th>
          <th className="px-4 py-3">操作</th>
        </tr></thead><tbody>
          {filtered.map(f => (
            <tr key={f.id} className="border-t hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedFarmer(f)}>
              <td className="px-4 py-3">{f.name}</td>
              <td className="px-4 py-3">{f.phone || '-'}</td>
              <td className="px-4 py-3">{f.inspection_batch || '-'}</td>
              <td className="px-4 py-3">{f.inspection_date || '-'}</td>
              <td className="px-4 py-3">{f.next_inspection || '-'}</td>
              <td className="px-4 py-3">{f.certification_unit || '-'}</td>
              <td className="px-4 py-3">{f.previous_admin_date || '-'}</td>
              <td className="px-4 py-3 text-center space-x-2" onClick={e => e.stopPropagation()}>
                <button onClick={() => { setForm(f); setEditing(f); setShowForm(true); }} className="text-blue-600 hover:underline">编辑</button>
                <button onClick={() => handleDelete(f.id!)} className="text-red-600 hover:underline">删除</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚无耕作者资料</td></tr>}
        </tbody></table>
      </div>
    </div>
  );
}

// 土地耕作者详情页
function FarmerDetailPage({ farmer, onBack, onEdit, onDelete }: { farmer: Farmer; onBack: () => void; onEdit: () => void; onDelete: (id: string) => void }) {
  const [activeTab, setActiveTab] = useState<'visits' | 'expenses' | 'accounting' | 'notes' | 'land-maintenance' | 'basic' | 'lands'>('basic');
  const [timeline, setTimeline] = useState<TimelineRecord[]>([]);
  const [visits, setVisits] = useState<FarmerVisit[]>([]);
  const [expenses, setExpenses] = useState<FarmerExpense[]>([]);
  const [accounting, setAccounting] = useState<FarmerAccounting[]>([]);
  const [notes, setNotes] = useState<FarmerNote[]>([]);
  const [lands, setLands] = useState<LandOBBO[]>([]);

  useEffect(() => {
    loadTimeline();
    loadVisits();
    loadExpenses();
    loadAccounting();
    loadNotes();
    loadLands();
  }, [farmer.id]);

  const loadTimeline = async () => {
    const { data } = await supabase.from('timeline_records').select('*').eq('entity_type', 'farmer').eq('entity_id', farmer.id).order('record_date', { ascending: false });
    setTimeline(data || []);
  };

  const loadVisits = async () => {
    const { data } = await supabase.from('farmer_visits').select('*').eq('farmer_id', farmer.id).order('visit_date', { ascending: false });
    setVisits(data || []);
  };

  const loadExpenses = async () => {
    const { data } = await supabase.from('farmer_expenses').select('*').eq('farmer_id', farmer.id).order('expense_date', { ascending: false });
    setExpenses(data || []);
  };

  const loadAccounting = async () => {
    const { data } = await supabase.from('farmer_accounting').select('*').eq('farmer_id', farmer.id).order('transaction_date', { ascending: false });
    setAccounting(data || []);
  };

  const loadNotes = async () => {
    const { data } = await supabase.from('farmer_internal_notes').select('*').eq('farmer_id', farmer.id).order('note_date', { ascending: false });
    setNotes(data || []);
  };

  const loadLands = async () => {
    const { data } = await supabase.from('lands_obbo').select('*').eq('farmer_id', farmer.id);
    setLands(data || []);
  };

  return (
    <div className="p-6">
      <button onClick={onBack} className="mb-4 text-gray-600 hover:text-gray-800 flex items-center gap-2">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>返回列表
      </button>

      <div className="grid grid-cols-3 gap-6">
        {/* 主要内容区 */}
        <div className="col-span-2">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold">{farmer.name}</h2>
                <p className="text-gray-600">{farmer.entity_type === 'individual' ? '个人' : '公司'}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={onEdit} className="px-4 py-2 bg-blue-600 text-white rounded">编辑</button>
                <button onClick={() => onDelete(farmer.id!)} className="px-4 py-2 bg-red-600 text-white rounded">删除</button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b mb-4 overflow-x-auto">
              <button onClick={() => setActiveTab('basic')} className={`px-4 py-2 font-medium whitespace-nowrap ${activeTab === 'basic' ? 'border-b-2 border-emerald-600 text-emerald-600' : 'text-gray-600'}`}>基本资料</button>
              <button onClick={() => setActiveTab('visits')} className={`px-4 py-2 font-medium whitespace-nowrap ${activeTab === 'visits' ? 'border-b-2 border-emerald-600 text-emerald-600' : 'text-gray-600'}`}>联系人及出访 ({visits.length})</button>
              <button onClick={() => setActiveTab('expenses')} className={`px-4 py-2 font-medium whitespace-nowrap ${activeTab === 'expenses' ? 'border-b-2 border-emerald-600 text-emerald-600' : 'text-gray-600'}`}>经费用包装 ({expenses.length})</button>
              <button onClick={() => setActiveTab('accounting')} className={`px-4 py-2 font-medium whitespace-nowrap ${activeTab === 'accounting' ? 'border-b-2 border-emerald-600 text-emerald-600' : 'text-gray-600'}`}>会计 ({accounting.length})</button>
              <button onClick={() => setActiveTab('notes')} className={`px-4 py-2 font-medium whitespace-nowrap ${activeTab === 'notes' ? 'border-b-2 border-emerald-600 text-emerald-600' : 'text-gray-600'}`}>内部笔记 ({notes.length})</button>
              <button onClick={() => setActiveTab('land-maintenance')} className={`px-4 py-2 font-medium whitespace-nowrap ${activeTab === 'land-maintenance' ? 'border-b-2 border-emerald-600 text-emerald-600' : 'text-gray-600'}`}>土地维护</button>
              <button onClick={() => setActiveTab('lands')} className={`px-4 py-2 font-medium whitespace-nowrap ${activeTab === 'lands' ? 'border-b-2 border-emerald-600 text-emerald-600' : 'text-gray-600'}`}>土地资料 ({lands.length})</button>
            </div>

            {/* Tab Content */}
            {activeTab === 'basic' && (
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-gray-500">电话：</span>{farmer.phone || '-'}</div>
                <div><span className="text-gray-500">电话2：</span>{farmer.phone2 || '-'}</div>
                <div><span className="text-gray-500">传真：</span>{farmer.fax || '-'}</div>
                <div><span className="text-gray-500">手机：</span>{farmer.mobile || '-'}</div>
                <div><span className="text-gray-500">Email：</span>{farmer.email || '-'}</div>
                <div><span className="text-gray-500">微信：</span>{farmer.wechat || '-'}</div>
                <div><span className="text-gray-500">QQ：</span>{farmer.qq || '-'}</div>
                <div><span className="text-gray-500">工作职称：</span>{farmer.job_title || '-'}</div>
                <div><span className="text-gray-500">Status：</span>{farmer.status || '-'}</div>
                <div><span className="text-gray-500">验证状态：</span>{farmer.verification_status || '-'}</div>
                <div><span className="text-gray-500">本次抽验批次编号：</span>{farmer.inspection_batch || '-'}</div>
                <div><span className="text-gray-500">本次查验日期：</span>{farmer.inspection_date || '-'}</div>
                <div><span className="text-gray-500">下次查验日期：</span>{farmer.next_inspection || '-'}</div>
                <div><span className="text-gray-500">有机验证单位：</span>{farmer.certification_unit || '-'}</div>
                <div><span className="text-gray-500">前任行政日期：</span>{farmer.previous_admin_date || '-'}</div>
                {farmer.notes && <div className="col-span-2"><span className="text-gray-500">备注：</span>{farmer.notes}</div>}
              </div>
            )}

            {activeTab === 'visits' && (
              <div>
                {visits.length > 0 ? (
                  <table className="w-full text-sm"><thead className="bg-gray-100"><tr>
                    <th className="px-3 py-2 text-left">日期</th>
                    <th className="px-3 py-2 text-left">访问者</th>
                    <th className="px-3 py-2 text-left">目的</th>
                    <th className="px-3 py-2 text-left">备注</th>
                  </tr></thead><tbody>
                    {visits.map(v => (
                      <tr key={v.id} className="border-t">
                        <td className="px-3 py-2">{v.visit_date}</td>
                        <td className="px-3 py-2">{v.visitor_name}</td>
                        <td className="px-3 py-2">{v.purpose}</td>
                        <td className="px-3 py-2">{v.notes || '-'}</td>
                      </tr>
                    ))}
                  </tbody></table>
                ) : <p className="text-gray-500">尚无出访记录</p>}
              </div>
            )}

            {activeTab === 'expenses' && (
              <ExpensesTab farmerId={farmer.id!} expenses={expenses} onRefresh={loadExpenses} />
            )}

            {activeTab === 'accounting' && (
              <AccountingTab farmerId={farmer.id!} farmerName={farmer.name} accounting={accounting} onRefresh={loadAccounting} />
            )}

            {activeTab === 'notes' && (
              <div>
                {notes.length > 0 ? (
                  <div className="space-y-3">
                    {notes.map(n => (
                      <div key={n.id} className="border rounded p-3 bg-gray-50">
                        <div className="flex justify-between text-sm text-gray-600 mb-2">
                          <span>{n.note_date}</span>
                          <span>{n.author || '系统'}</span>
                        </div>
                        <p className="text-sm">{n.content}</p>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-gray-500">尚无内部笔记</p>}
              </div>
            )}

            {activeTab === 'land-maintenance' && (
              <div>
                <p className="text-gray-500">土地维护资讯</p>
              </div>
            )}

            {activeTab === 'lands' && (
              <div>
                {lands.length > 0 ? (
                  <table className="w-full text-sm"><thead className="bg-gray-100"><tr>
                    <th className="px-3 py-2 text-left">地号</th>
                    <th className="px-3 py-2 text-left">作物品项验证名称</th>
                    <th className="px-3 py-2 text-left">面积(公顷)</th>
                    <th className="px-3 py-2 text-left">首次验证日期</th>
                  </tr></thead><tbody>
                    {lands.map(l => (
                      <tr key={l.id} className="border-t">
                        <td className="px-3 py-2">{l.land_number}</td>
                        <td className="px-3 py-2">{l.crop_name}</td>
                        <td className="px-3 py-2">{l.area_hectare}</td>
                        <td className="px-3 py-2">{l.first_verification || '-'}</td>
                      </tr>
                    ))}
                  </tbody></table>
                ) : <p className="text-gray-500">尚无土地资料</p>}
              </div>
            )}
          </div>
        </div>

        {/* 右侧时间轴 */}
        <div className="col-span-1">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-bold mb-4">活动时间轴</h3>
            <div className="space-y-4">
              {timeline.map((t, i) => (
                <div key={t.id} className="relative pl-6 pb-4">
                  {i < timeline.length - 1 && <div className="absolute left-2 top-6 bottom-0 w-0.5 bg-gray-300"></div>}
                  <div className="absolute left-0 top-1 w-4 h-4 rounded-full bg-emerald-600"></div>
                  <div className="text-sm">
                    <div className="font-medium">{t.title}</div>
                    <div className="text-gray-600 text-xs">{new Date(t.record_date).toLocaleString()}</div>
                    {t.description && <div className="text-gray-500 text-xs mt-1">{t.description}</div>}
                  </div>
                </div>
              ))}
              {timeline.length === 0 && <p className="text-gray-500 text-sm">尚无活动记录</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 土地管理列表页
export function LandsOBBOPage() {
  const [lands, setLands] = useState<LandOBBO[]>([]);
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<LandOBBO | null>(null);
  const [selectedLand, setSelectedLand] = useState<LandOBBO | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const emptyLand: LandOBBO = {
    farmer_id: '',
    land_number: '',
    crop_name: '',
    area_hectare: 0,
    county: '',
    township: '',
    verification_standard: '',
    review_field: '',
    first_verification: '',
    current_verification: '',
    next_verification: '',
    internal_verification: '',
    certificate_type: '',
    confirmed: false,
    notes: ''
  };

  const [form, setForm] = useState<LandOBBO>(emptyLand);

  useEffect(() => { loadLands(); loadFarmers(); }, []);

  const loadLands = async () => {
    const { data } = await supabase.from('lands_obbo').select('*').order('land_number');
    setLands(data || []);
  };

  const loadFarmers = async () => {
    const { data } = await supabase.from('farmers').select('*').order('name');
    setFarmers(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) {
        await supabase.from('lands_obbo').update(form).eq('id', editing.id);
        await supabase.from('timeline_records').insert({
          entity_type: 'land',
          entity_id: editing.id,
          record_type: 'update',
          title: '更新土地资料',
          description: `更新了地号 ${form.land_number} 的资料`,
          created_by: 'system'
        });
      } else {
        const { data } = await supabase.from('lands_obbo').insert(form).select().single();
        if (data) {
          await supabase.from('timeline_records').insert({
            entity_type: 'land',
            entity_id: data.id,
            record_type: 'create',
            title: '创建土地',
            description: `创建了新土地 ${form.land_number}`,
            created_by: 'system'
          });
        }
      }
      setShowForm(false);
      setForm(emptyLand);
      setEditing(null);
      loadLands();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('确定删除此土地？')) {
      await supabase.from('lands_obbo').delete().eq('id', id);
      setSelectedLand(null);
      loadLands();
    }
  };

  const filtered = lands.filter(l =>
    l.land_number.includes(search) || l.crop_name.includes(search)
  );

  // 表单视图
  if (showForm) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '编辑土地资料' : '新增土地资料'}</h2>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div><label className="block font-medium mb-1">耕作者 *</label>
          <select value={form.farmer_id} onChange={e => setForm({...form, farmer_id: e.target.value})} className="w-full border rounded px-3 py-2">
            <option value="">请选择</option>
            {farmers.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </div>
        <div><label className="block font-medium mb-1">地号 *</label><input type="text" value={form.land_number} onChange={e => setForm({...form, land_number: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">作物品项验证名称 *</label><input type="text" value={form.crop_name} onChange={e => setForm({...form, crop_name: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">面积(公顷) *</label><input type="number" step="0.0001" value={form.area_hectare} onChange={e => setForm({...form, area_hectare: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">县市</label><input type="text" value={form.county} onChange={e => setForm({...form, county: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">乡镇区</label><input type="text" value={form.township} onChange={e => setForm({...form, township: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">验证标准</label><input type="text" value={form.verification_standard} onChange={e => setForm({...form, verification_standard: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">评审栏位</label><input type="text" value={form.review_field} onChange={e => setForm({...form, review_field: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">首次验证日期</label><input type="date" value={form.first_verification} onChange={e => setForm({...form, first_verification: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">本次验证日期</label><input type="date" value={form.current_verification} onChange={e => setForm({...form, current_verification: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">下次验证日期</label><input type="date" value={form.next_verification} onChange={e => setForm({...form, next_verification: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">内次验证</label><input type="text" value={form.internal_verification} onChange={e => setForm({...form, internal_verification: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">证书类型</label><input type="text" value={form.certificate_type} onChange={e => setForm({...form, certificate_type: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div className="flex items-center pt-6">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.confirmed} onChange={e => setForm({...form, confirmed: e.target.checked})} />
            确认
          </label>
        </div>
        <div className="col-span-2"><label className="block font-medium mb-1">备注</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={3} /></div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyLand); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading || !form.land_number || !form.crop_name} className="px-6 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{loading ? '储存中...' : '储存'}</button>
      </div>
    </div></div>
  );

  // 详情视图
  if (selectedLand) {
    return <LandDetailPage land={selectedLand} farmers={farmers} onBack={() => setSelectedLand(null)} onEdit={() => { setForm(selectedLand); setEditing(selectedLand); setShowForm(true); setSelectedLand(null); }} onDelete={handleDelete} />;
  }

  // 主列表视图
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <input type="text" placeholder="搜寻地号/作物..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg">+ 新增土地</button>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm"><thead className="bg-gray-100"><tr>
          <th className="px-4 py-3 text-left">地号</th>
          <th className="px-4 py-3 text-left">作物品项验证名称</th>
          <th className="px-4 py-3 text-left">面积(公顷)</th>
          <th className="px-4 py-3 text-left">首次验证日期</th>
          <th className="px-4 py-3 text-left">耕作者</th>
          <th className="px-4 py-3">操作</th>
        </tr></thead><tbody>
          {filtered.map(l => {
            const farmer = farmers.find(f => f.id === l.farmer_id);
            return (
              <tr key={l.id} className="border-t hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedLand(l)}>
                <td className="px-4 py-3">{l.land_number}</td>
                <td className="px-4 py-3">{l.crop_name}</td>
                <td className="px-4 py-3">{l.area_hectare}</td>
                <td className="px-4 py-3">{l.first_verification || '-'}</td>
                <td className="px-4 py-3">{farmer?.name || '-'}</td>
                <td className="px-4 py-3 text-center space-x-2" onClick={e => e.stopPropagation()}>
                  <button onClick={() => { setForm(l); setEditing(l); setShowForm(true); }} className="text-blue-600 hover:underline">编辑</button>
                  <button onClick={() => handleDelete(l.id!)} className="text-red-600 hover:underline">删除</button>
                </td>
              </tr>
            );
          })}
          {filtered.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">尚无土地资料</td></tr>}
        </tbody></table>
      </div>
    </div>
  );
}

// 土地详情页
function LandDetailPage({ land, farmers, onBack, onEdit, onDelete }: { land: LandOBBO; farmers: Farmer[]; onBack: () => void; onEdit: () => void; onDelete: (id: string) => void }) {
  const [timeline, setTimeline] = useState<TimelineRecord[]>([]);
  const farmer = farmers.find(f => f.id === land.farmer_id);

  useEffect(() => {
    loadTimeline();
  }, [land.id]);

  const loadTimeline = async () => {
    const { data } = await supabase.from('timeline_records').select('*').eq('entity_type', 'land').eq('entity_id', land.id).order('record_date', { ascending: false });
    setTimeline(data || []);
  };

  return (
    <div className="p-6">
      <button onClick={onBack} className="mb-4 text-gray-600 hover:text-gray-800 flex items-center gap-2">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>返回列表
      </button>

      <div className="grid grid-cols-3 gap-6">
        {/* 主要内容区 */}
        <div className="col-span-2">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold">{land.land_number}</h2>
                <p className="text-gray-600">{land.crop_name}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={onEdit} className="px-4 py-2 bg-blue-600 text-white rounded">编辑</button>
                <button onClick={() => onDelete(land.id!)} className="px-4 py-2 bg-red-600 text-white rounded">删除</button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">作物品项验证名称：</span>{land.crop_name}</div>
              <div><span className="text-gray-500">面积：</span>{land.area_hectare} 公顷</div>
              <div><span className="text-gray-500">县市：</span>{land.county || '-'}</div>
              <div><span className="text-gray-500">乡镇区：</span>{land.township || '-'}</div>
              <div><span className="text-gray-500">验证标准：</span>{land.verification_standard || '-'}</div>
              <div><span className="text-gray-500">地号：</span>{land.land_number}</div>
              <div><span className="text-gray-500">评审栏位：</span>{land.review_field || '-'}</div>
              <div><span className="text-gray-500">首次验证日期：</span>{land.first_verification || '-'}</div>
              <div><span className="text-gray-500">本次验证日期：</span>{land.current_verification || '-'}</div>
              <div><span className="text-gray-500">下次验证日期：</span>{land.next_verification || '-'}</div>
              <div><span className="text-gray-500">内次验证：</span>{land.internal_verification || '-'}</div>
              <div><span className="text-gray-500">证书类型：</span>{land.certificate_type || '-'}</div>
              <div><span className="text-gray-500">确认：</span>{land.confirmed ? '是' : '否'}</div>
              <div><span className="text-gray-500">耕作者：</span>{farmer?.name || '-'}</div>
              {land.notes && <div className="col-span-2"><span className="text-gray-500">备注：</span>{land.notes}</div>}
            </div>
          </div>
        </div>

        {/* 右侧验证历程时间轴 */}
        <div className="col-span-1">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-bold mb-4">验证历程</h3>
            <div className="space-y-4">
              {timeline.map((t, i) => (
                <div key={t.id} className="relative pl-6 pb-4">
                  {i < timeline.length - 1 && <div className="absolute left-2 top-6 bottom-0 w-0.5 bg-gray-300"></div>}
                  <div className="absolute left-0 top-1 w-4 h-4 rounded-full bg-emerald-600"></div>
                  <div className="text-sm">
                    <div className="font-medium">{t.title}</div>
                    <div className="text-gray-600 text-xs">{new Date(t.record_date).toLocaleString()}</div>
                    {t.description && <div className="text-gray-500 text-xs mt-1">{t.description}</div>}
                  </div>
                </div>
              ))}
              {timeline.length === 0 && <p className="text-gray-500 text-sm">尚无验证记录</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


// 经费包装Tab组件（增强版 - 支持生成凭证）
function ExpensesTab({ farmerId, expenses, onRefresh }: { farmerId: string; expenses: FarmerExpense[]; onRefresh: () => void }) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    expense_date: new Date().toISOString().split('T')[0],
    expense_type: '验证费用',
    amount: 0,
    description: ''
  });
  const [loading, setLoading] = useState(false);

  const handleAddExpense = async () => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('farmer_expenses')
        .insert({
          farmer_id: farmerId,
          expense_date: form.expense_date,
          expense_type: form.expense_type,
          amount: form.amount,
          description: form.description,
          status: 'pending'
        });

      if (error) throw error;
      
      alert('经费记录已添加！');
      setShowModal(false);
      setForm({
        expense_date: new Date().toISOString().split('T')[0],
        expense_type: '验证费用',
        amount: 0,
        description: ''
      });
      onRefresh();
    } catch (error) {
      console.error('添加经费失败:', error);
      alert('添加失败，请重试。');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateVoucher = async (expenseId: string, amount: number, description: string) => {
    if (!confirm('确定要为这笔经费生成会计凭证吗？')) return;

    try {
      // 生成凭证号
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      
      const { data: lastVoucher } = await supabase
        .from('accounting_vouchers')
        .select('voucher_no')
        .like('voucher_no', `JZ${year}${month}%`)
        .order('voucher_no', { ascending: false })
        .limit(1);

      let voucherNo = `JZ${year}${month}0001`;
      if (lastVoucher && lastVoucher.length > 0) {
        const lastSeq = parseInt(lastVoucher[0].voucher_no.slice(-4));
        voucherNo = `JZ${year}${month}${String(lastSeq + 1).padStart(4, '0')}`;
      }

      // 创建凭证
      const { data: voucher, error: voucherError } = await supabase
        .from('accounting_vouchers')
        .insert({
          voucher_no: voucherNo,
          voucher_date: new Date().toISOString().split('T')[0],
          total_debit: amount,
          total_credit: amount,
          summary: description,
          status: 'draft',
          created_by: 'system'
        })
        .select()
        .single();

      if (voucherError) throw voucherError;

      // 创建凭证分录
      const entries = [
        {
          voucher_id: voucher.id,
          subject_code: '6602',
          subject_name: '管理费用',
          debit_amount: amount,
          credit_amount: 0,
          summary: description
        },
        {
          voucher_id: voucher.id,
          subject_code: '2201',
          subject_name: '应付账款',
          debit_amount: 0,
          credit_amount: amount,
          summary: description
        }
      ];

      const { error: entriesError } = await supabase
        .from('voucher_entries')
        .insert(entries);

      if (entriesError) throw entriesError;

      // 更新经费记录状态
      const { error: updateError } = await supabase
        .from('farmer_expenses')
        .update({
          voucher_id: voucher.id,
          status: 'voucher_generated'
        })
        .eq('id', expenseId);

      if (updateError) throw updateError;

      alert('会计凭证已生成！凭证号：' + voucherNo);
      onRefresh();
    } catch (error) {
      console.error('生成凭证失败:', error);
      alert('生成凭证失败，请重试。');
    }
  };

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700"
        >
          + 添加经费记录
        </button>
      </div>

      {expenses.length > 0 ? (
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-3 py-2 text-left">日期</th>
              <th className="px-3 py-2 text-left">费用类型</th>
              <th className="px-3 py-2 text-left">金额</th>
              <th className="px-3 py-2 text-left">说明</th>
              <th className="px-3 py-2 text-left">状态</th>
              <th className="px-3 py-2 text-left">操作</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map(e => (
              <tr key={e.id} className="border-t">
                <td className="px-3 py-2">{e.expense_date}</td>
                <td className="px-3 py-2">{(e as any).expense_type || e.category}</td>
                <td className="px-3 py-2 font-semibold">¥{e.amount?.toLocaleString()}</td>
                <td className="px-3 py-2">{e.description || '-'}</td>
                <td className="px-3 py-2">
                  <span className={`px-2 py-1 rounded text-xs ${
                    (e as any).status === 'voucher_generated' ? 'bg-green-100 text-green-800' :
                    (e as any).status === 'paid' ? 'bg-blue-100 text-blue-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {(e as any).status === 'pending' ? '待处理' :
                     (e as any).status === 'voucher_generated' ? '已生成凭证' : '已支付'}
                  </span>
                </td>
                <td className="px-3 py-2">
                  {(e as any).status === 'pending' && (
                    <button
                      onClick={() => handleGenerateVoucher(e.id!, e.amount, e.description || '')}
                      className="text-blue-600 hover:underline text-xs"
                    >
                      生成凭证
                    </button>
                  )}
                  {(e as any).status === 'voucher_generated' && (
                    <span className="text-gray-500 text-xs">已生成</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-gray-500">尚无经费记录</p>
      )}

      {/* 添加经费模态框 */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold mb-4">添加经费记录</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">日期</label>
                <input
                  type="date"
                  value={form.expense_date}
                  onChange={e => setForm({ ...form, expense_date: e.target.value })}
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">费用类型</label>
                <select
                  value={form.expense_type}
                  onChange={e => setForm({ ...form, expense_type: e.target.value })}
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="验证费用">验证费用</option>
                  <option value="培训费用">培训费用</option>
                  <option value="包装费用">包装费用</option>
                  <option value="其他费用">其他费用</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">金额</label>
                <input
                  type="number"
                  value={form.amount}
                  onChange={e => setForm({ ...form, amount: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">说明</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  rows={3}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border rounded hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleAddExpense}
                disabled={loading}
                className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50"
              >
                {loading ? '保存中...' : '保存'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 会计Tab组件（增强版 - 显示凭证和财务往来）
function AccountingTab({ farmerId, farmerName, accounting, onRefresh }: { farmerId: string; farmerName: string; accounting: FarmerAccounting[]; onRefresh: () => void }) {
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVouchers();
  }, [farmerId]);

  const loadVouchers = async () => {
    try {
      setLoading(true);
      // 获取与该农户相关的经费记录
      const { data: expenses } = await supabase
        .from('farmer_expenses')
        .select('voucher_id')
        .eq('farmer_id', farmerId)
        .not('voucher_id', 'is', null);

      if (!expenses || expenses.length === 0) {
        setVouchers([]);
        return;
      }

      const voucherIds = expenses.map(e => e.voucher_id);

      // 获取这些凭证的详细信息
      const { data: voucherData } = await supabase
        .from('accounting_vouchers')
        .select('*')
        .in('id', voucherIds)
        .order('voucher_date', { ascending: false });

      setVouchers(voucherData || []);
    } catch (error) {
      console.error('加载凭证失败:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 相关会计凭证 */}
      <div>
        <h4 className="font-semibold mb-3 text-gray-700">相关会计凭证</h4>
        {loading ? (
          <p className="text-gray-500 text-sm">加载中...</p>
        ) : vouchers.length > 0 ? (
          <div className="bg-gray-50 rounded-lg p-4">
            <table className="w-full text-sm">
              <thead className="bg-white">
                <tr>
                  <th className="px-3 py-2 text-left">凭证号</th>
                  <th className="px-3 py-2 text-left">日期</th>
                  <th className="px-3 py-2 text-left">摘要</th>
                  <th className="px-3 py-2 text-left">借方</th>
                  <th className="px-3 py-2 text-left">贷方</th>
                  <th className="px-3 py-2 text-left">状态</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {vouchers.map(v => (
                  <tr key={v.id} className="border-t">
                    <td className="px-3 py-2 text-blue-600 font-medium">{v.voucher_no}</td>
                    <td className="px-3 py-2">{v.voucher_date}</td>
                    <td className="px-3 py-2">{v.summary || '-'}</td>
                    <td className="px-3 py-2">¥{Number(v.total_debit).toFixed(2)}</td>
                    <td className="px-3 py-2">¥{Number(v.total_credit).toFixed(2)}</td>
                    <td className="px-3 py-2">
                      <span className={`px-2 py-1 rounded text-xs ${
                        v.status === 'approved' ? 'bg-green-100 text-green-800' :
                        v.status === 'posted' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {v.status === 'draft' ? '草稿' : v.status === 'approved' ? '已审核' : '已过账'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-sm">暂无相关凭证</p>
        )}
      </div>

      {/* 财务往来记录 */}
      <div>
        <h4 className="font-semibold mb-3 text-gray-700">财务往来记录</h4>
        {accounting.length > 0 ? (
          <table className="w-full text-sm bg-white rounded-lg overflow-hidden">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-3 py-2 text-left">日期</th>
                <th className="px-3 py-2 text-left">类型</th>
                <th className="px-3 py-2 text-left">金额</th>
                <th className="px-3 py-2 text-left">说明</th>
              </tr>
            </thead>
            <tbody>
              {accounting.map(a => (
                <tr key={a.id} className="border-t">
                  <td className="px-3 py-2">{a.transaction_date}</td>
                  <td className="px-3 py-2">{a.transaction_type}</td>
                  <td className="px-3 py-2 font-semibold">¥{a.amount?.toLocaleString()}</td>
                  <td className="px-3 py-2">{a.description || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-500 text-sm">尚无财务往来记录</p>
        )}
      </div>

      {/* 汇总信息 */}
      <div className="bg-blue-50 rounded-lg p-4">
        <h4 className="font-semibold mb-2 text-blue-900">财务汇总</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">总支出：</span>
            <span className="font-bold text-red-600">
              ¥{accounting
                .filter(a => a.transaction_type === '支出')
                .reduce((sum, a) => sum + a.amount, 0)
                .toLocaleString()}
            </span>
          </div>
          <div>
            <span className="text-gray-600">总收入：</span>
            <span className="font-bold text-green-600">
              ¥{accounting
                .filter(a => a.transaction_type === '收入')
                .reduce((sum, a) => sum + a.amount, 0)
                .toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
