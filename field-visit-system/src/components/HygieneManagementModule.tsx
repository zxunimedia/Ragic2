import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import * as XLSX from 'xlsx';

// 人员卫生记录
interface PersonnelHygieneRecord {
  id?: string;
  date: string;
  personnel_name: string;
  health_check: any;
  hygiene_check: any;
  inspector: string;
  is_qualified: boolean;
  notes: string;
}

export function PersonnelHygieneRecordsPage() {
  const [records, setRecords] = useState<PersonnelHygieneRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PersonnelHygieneRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const emptyRecord: PersonnelHygieneRecord = {
    date: new Date().toISOString().split('T')[0],
    personnel_name: '',
    health_check: {},
    hygiene_check: {},
    inspector: '',
    is_qualified: true,
    notes: ''
  };

  const [form, setForm] = useState<PersonnelHygieneRecord>(emptyRecord);

  useEffect(() => { loadRecords(); }, []);

  const loadRecords = async () => {
    const { data } = await supabase.from('personnel_hygiene_records').select('*').order('date', { ascending: false });
    setRecords(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) {
        await supabase.from('personnel_hygiene_records').update(form).eq('id', editing.id);
      } else {
        await supabase.from('personnel_hygiene_records').insert(form);
      }
      setShowForm(false); setForm(emptyRecord); setEditing(null); loadRecords();
    } finally { setLoading(false); }
  };

  const handleEdit = (record: PersonnelHygieneRecord) => { setForm(record); setEditing(record); setShowForm(true); };
  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此记录吗？')) return;
    await supabase.from('personnel_hygiene_records').delete().eq('id', id);
    loadRecords();
  };

  const exportToExcel = () => {
    const data = filtered.map(d => ({ '日期': d.date, '人员姓名': d.personnel_name, '检查人员': d.inspector, '是否合格': d.is_qualified ? '合格' : '不合格', '备注': d.notes }));
    const ws = XLSX.utils.json_to_sheet(data); const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '人员卫生记录');
    XLSX.writeFile(wb, `人员卫生记录_\${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const filtered = records.filter(d => !search || d.personnel_name.includes(search));

  if (showForm) {
    return (
      <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold mb-6">{editing ? '编辑人员卫生记录' : '新增人员卫生记录'}</h2>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">日期 *</label>
            <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full border rounded px-3 py-2" required /></div>
          <div><label className="block text-sm font-medium mb-1">人员姓名 *</label>
            <input type="text" value={form.personnel_name} onChange={e => setForm({ ...form, personnel_name: e.target.value })} className="w-full border rounded px-3 py-2" required /></div>
          <div className="col-span-2 border rounded p-4"><h3 className="font-medium mb-3">健康状况检查</h3>
            <div className="grid grid-cols-3 gap-3">
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.health_check?.healthyStatus || false} onChange={e => setForm({ ...form, health_check: { ...form.health_check, healthyStatus: e.target.checked }})} />健康状况正常</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.health_check?.noInjuries || false} onChange={e => setForm({ ...form, health_check: { ...form.health_check, noInjuries: e.target.checked }})} />无伤口</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.health_check?.noInfection || false} onChange={e => setForm({ ...form, health_check: { ...form.health_check, noInfection: e.target.checked }})} />无感染症状</label>
            </div></div>
          <div className="col-span-2 border rounded p-4"><h3 className="font-medium mb-3">个人卫生检查</h3>
            <div className="grid grid-cols-3 gap-3">
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.hygiene_check?.cleanClothes || false} onChange={e => setForm({ ...form, hygiene_check: { ...form.hygiene_check, cleanClothes: e.target.checked }})} />工作服整洁</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.hygiene_check?.wearingHat || false} onChange={e => setForm({ ...form, hygiene_check: { ...form.hygiene_check, wearingHat: e.target.checked }})} />佩戴帽子</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.hygiene_check?.wearingMask || false} onChange={e => setForm({ ...form, hygiene_check: { ...form.hygiene_check, wearingMask: e.target.checked }})} />佩戴口罩</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.hygiene_check?.wearingGloves || false} onChange={e => setForm({ ...form, hygiene_check: { ...form.hygiene_check, wearingGloves: e.target.checked }})} />佩戴手套</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.hygiene_check?.cleanNails || false} onChange={e => setForm({ ...form, hygiene_check: { ...form.hygiene_check, cleanNails: e.target.checked }})} />指甲清洁</label>
            </div></div>
          <div><label className="block text-sm font-medium mb-1">检查人员</label>
            <input type="text" value={form.inspector} onChange={e => setForm({ ...form, inspector: e.target.value })} className="w-full border rounded px-3 py-2" /></div>
          <div><label className="block text-sm font-medium mb-1">是否合格</label>
            <select value={form.is_qualified ? 'true' : 'false'} onChange={e => setForm({ ...form, is_qualified: e.target.value === 'true' })} className="w-full border rounded px-3 py-2">
              <option value="true">合格</option><option value="false">不合格</option></select></div>
          <div className="col-span-2"><label className="block text-sm font-medium mb-1">备注</label>
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="w-full border rounded px-3 py-2" rows={2} /></div>
        </div>
        <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
          <button onClick={() => { setShowForm(false); setForm(emptyRecord); setEditing(null); }} className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
          <button onClick={handleSubmit} disabled={loading || !form.date || !form.personnel_name} className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">{loading ? '储存中...' : '储存'}</button>
        </div>
      </div></div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6"><h1 className="text-2xl font-bold">DO06-3 人员卫生记录表</h1></div>
      <div className="flex gap-4 mb-4 flex-wrap">
        <input type="text" placeholder="搜索人员姓名..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 flex-1 min-w-64" />
        <button onClick={exportToExcel} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">汇出Excel</button>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">+ 新增记录</button>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden"><div className="overflow-x-auto">
        <table className="w-full"><thead className="bg-gray-100"><tr>
          <th className="px-4 py-3 text-left">日期</th><th className="px-4 py-3 text-left">人员姓名</th><th className="px-4 py-3 text-left">检查人员</th><th className="px-4 py-3 text-left">是否合格</th><th className="px-4 py-3 text-center">操作</th>
        </tr></thead><tbody>
          {filtered.map(record => (
            <tr key={record.id} className="border-b hover:bg-gray-50">
              <td className="px-4 py-3">{record.date}</td><td className="px-4 py-3">{record.personnel_name}</td><td className="px-4 py-3">{record.inspector}</td>
              <td className="px-4 py-3"><span className={`px-2 py-1 rounded text-sm \${record.is_qualified ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{record.is_qualified ? '合格' : '不合格'}</span></td>
              <td className="px-4 py-3 text-center space-x-2">
                <button onClick={() => handleEdit(record)} className="text-blue-600 hover:underline">编辑</button>
                <button onClick={() => handleDelete(record.id!)} className="text-red-600 hover:underline">删除</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">尚无记录</td></tr>}
        </tbody></table>
      </div></div>
      <div className="mt-4 text-sm text-gray-500">共 {filtered.length} 笔记录</div>
    </div>
  );
}

// 温度湿度检查记录
interface TempHumidityRecord {
  id?: string;
  check_date: string;
  check_time: string;
  check_area: string;
  temperature: number | '';
  humidity: number | '';
  inspector: string;
  is_qualified: boolean;
  notes: string;
}

export function TempHumidityRecordsPage() {
  const [records, setRecords] = useState<TempHumidityRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<TempHumidityRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const emptyRecord: TempHumidityRecord = {
    check_date: new Date().toISOString().split('T')[0],
    check_time: new Date().toTimeString().split(' ')[0].slice(0, 5),
    check_area: '',
    temperature: '',
    humidity: '',
    inspector: '',
    is_qualified: true,
    notes: ''
  };

  const [form, setForm] = useState<TempHumidityRecord>(emptyRecord);

  useEffect(() => { loadRecords(); }, []);

  const loadRecords = async () => {
    const { data } = await supabase.from('temp_humidity_records').select('*').order('check_date', { ascending: false });
    setRecords(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) {
        await supabase.from('temp_humidity_records').update(form).eq('id', editing.id);
      } else {
        await supabase.from('temp_humidity_records').insert(form);
      }
      setShowForm(false); setForm(emptyRecord); setEditing(null); loadRecords();
    } finally { setLoading(false); }
  };

  const handleEdit = (record: TempHumidityRecord) => { setForm(record); setEditing(record); setShowForm(true); };
  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此记录吗？')) return;
    await supabase.from('temp_humidity_records').delete().eq('id', id);
    loadRecords();
  };

  const exportToExcel = () => {
    const data = filtered.map(d => ({ '检查日期': d.check_date, '检查时间': d.check_time, '检查区域': d.check_area, '温度(℃)': d.temperature, '湿度(%)': d.humidity, '检查人员': d.inspector, '是否合格': d.is_qualified ? '合格' : '不合格', '备注': d.notes }));
    const ws = XLSX.utils.json_to_sheet(data); const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '温湿度检查记录');
    XLSX.writeFile(wb, `温湿度检查记录_\${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const filtered = records.filter(d => !search || d.check_area.includes(search));

  if (showForm) {
    return (
      <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold mb-6">{editing ? '编辑温湿度检查记录' : '新增温湿度检查记录'}</h2>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">检查日期 *</label>
            <input type="date" value={form.check_date} onChange={e => setForm({ ...form, check_date: e.target.value })} className="w-full border rounded px-3 py-2" required /></div>
          <div><label className="block text-sm font-medium mb-1">检查时间 *</label>
            <input type="time" value={form.check_time} onChange={e => setForm({ ...form, check_time: e.target.value })} className="w-full border rounded px-3 py-2" required /></div>
          <div><label className="block text-sm font-medium mb-1">检查区域 *</label>
            <input type="text" value={form.check_area} onChange={e => setForm({ ...form, check_area: e.target.value })} className="w-full border rounded px-3 py-2" required /></div>
          <div><label className="block text-sm font-medium mb-1">温度 (℃) *</label>
            <input type="number" step="0.1" value={form.temperature} onChange={e => setForm({ ...form, temperature: e.target.value ? parseFloat(e.target.value) : '' })} className="w-full border rounded px-3 py-2" required /></div>
          <div><label className="block text-sm font-medium mb-1">湿度 (%) *</label>
            <input type="number" step="0.1" value={form.humidity} onChange={e => setForm({ ...form, humidity: e.target.value ? parseFloat(e.target.value) : '' })} className="w-full border rounded px-3 py-2" required /></div>
          <div><label className="block text-sm font-medium mb-1">检查人员</label>
            <input type="text" value={form.inspector} onChange={e => setForm({ ...form, inspector: e.target.value })} className="w-full border rounded px-3 py-2" /></div>
          <div><label className="block text-sm font-medium mb-1">是否合格</label>
            <select value={form.is_qualified ? 'true' : 'false'} onChange={e => setForm({ ...form, is_qualified: e.target.value === 'true' })} className="w-full border rounded px-3 py-2">
              <option value="true">合格</option><option value="false">不合格</option></select></div>
          <div className="col-span-2"><label className="block text-sm font-medium mb-1">备注</label>
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="w-full border rounded px-3 py-2" rows={2} /></div>
        </div>
        <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
          <button onClick={() => { setShowForm(false); setForm(emptyRecord); setEditing(null); }} className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
          <button onClick={handleSubmit} disabled={loading || !form.check_date || !form.check_area || form.temperature === '' || form.humidity === ''} className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">{loading ? '储存中...' : '储存'}</button>
        </div>
      </div></div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6"><h1 className="text-2xl font-bold">DO09-3 温度湿度检查记录表</h1></div>
      <div className="flex gap-4 mb-4 flex-wrap">
        <input type="text" placeholder="搜索检查区域..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 flex-1 min-w-64" />
        <button onClick={exportToExcel} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">汇出Excel</button>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">+ 新增记录</button>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden"><div className="overflow-x-auto">
        <table className="w-full"><thead className="bg-gray-100"><tr>
          <th className="px-4 py-3 text-left">检查日期</th><th className="px-4 py-3 text-left">检查时间</th><th className="px-4 py-3 text-left">检查区域</th><th className="px-4 py-3 text-left">温度(℃)</th><th className="px-4 py-3 text-left">湿度(%)</th><th className="px-4 py-3 text-left">检查人员</th><th className="px-4 py-3 text-left">是否合格</th><th className="px-4 py-3 text-center">操作</th>
        </tr></thead><tbody>
          {filtered.map(record => (
            <tr key={record.id} className="border-b hover:bg-gray-50">
              <td className="px-4 py-3">{record.check_date}</td><td className="px-4 py-3">{record.check_time}</td><td className="px-4 py-3">{record.check_area}</td>
              <td className="px-4 py-3">{record.temperature}</td><td className="px-4 py-3">{record.humidity}</td><td className="px-4 py-3">{record.inspector}</td>
              <td className="px-4 py-3"><span className={`px-2 py-1 rounded text-sm \${record.is_qualified ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{record.is_qualified ? '合格' : '不合格'}</span></td>
              <td className="px-4 py-3 text-center space-x-2">
                <button onClick={() => handleEdit(record)} className="text-blue-600 hover:underline">编辑</button>
                <button onClick={() => handleDelete(record.id!)} className="text-red-600 hover:underline">删除</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚无记录</td></tr>}
        </tbody></table>
      </div></div>
      <div className="mt-4 text-sm text-gray-500">共 {filtered.length} 笔记录</div>
    </div>
  );
}

// 虫鼠害防治记录
interface PestControlRecord {
  id?: string;
  control_date: string;
  control_area: string;
  control_method: string;
  pesticide_used: string;
  usage_amount: string;
  operator: string;
  inspection_result: string;
  notes: string;
}

export function PestControlRecordsPage() {
  const [records, setRecords] = useState<PestControlRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PestControlRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const emptyRecord: PestControlRecord = {
    control_date: new Date().toISOString().split('T')[0],
    control_area: '',
    control_method: '',
    pesticide_used: '',
    usage_amount: '',
    operator: '',
    inspection_result: '合格',
    notes: ''
  };

  const [form, setForm] = useState<PestControlRecord>(emptyRecord);

  useEffect(() => { loadRecords(); }, []);

  const loadRecords = async () => {
    const { data } = await supabase.from('pest_control_records').select('*').order('control_date', { ascending: false });
    setRecords(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) {
        await supabase.from('pest_control_records').update(form).eq('id', editing.id);
      } else {
        await supabase.from('pest_control_records').insert(form);
      }
      setShowForm(false); setForm(emptyRecord); setEditing(null); loadRecords();
    } finally { setLoading(false); }
  };

  const handleEdit = (record: PestControlRecord) => { setForm(record); setEditing(record); setShowForm(true); };
  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此记录吗？')) return;
    await supabase.from('pest_control_records').delete().eq('id', id);
    loadRecords();
  };

  const exportToExcel = () => {
    const data = filtered.map(d => ({ '防治日期': d.control_date, '防治区域': d.control_area, '防治方法': d.control_method, '使用药剂': d.pesticide_used, '使用量': d.usage_amount, '施工人员': d.operator, '检查结果': d.inspection_result, '备注': d.notes }));
    const ws = XLSX.utils.json_to_sheet(data); const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '虫鼠害防治记录');
    XLSX.writeFile(wb, `虫鼠害防治记录_\${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const filtered = records.filter(d => !search || d.control_area.includes(search) || d.control_method.includes(search));

  if (showForm) {
    return (
      <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold mb-6">{editing ? '编辑虫鼠害防治记录' : '新增虫鼠害防治记录'}</h2>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">防治日期 *</label>
            <input type="date" value={form.control_date} onChange={e => setForm({ ...form, control_date: e.target.value })} className="w-full border rounded px-3 py-2" required /></div>
          <div><label className="block text-sm font-medium mb-1">防治区域 *</label>
            <input type="text" value={form.control_area} onChange={e => setForm({ ...form, control_area: e.target.value })} className="w-full border rounded px-3 py-2" required /></div>
          <div className="col-span-2"><label className="block text-sm font-medium mb-1">防治方法 *</label>
            <input type="text" value={form.control_method} onChange={e => setForm({ ...form, control_method: e.target.value })} className="w-full border rounded px-3 py-2" placeholder="例如:粘鼠板、捕鼠笼、喷洒药剂等" required /></div>
          <div><label className="block text-sm font-medium mb-1">使用药剂</label>
            <input type="text" value={form.pesticide_used} onChange={e => setForm({ ...form, pesticide_used: e.target.value })} className="w-full border rounded px-3 py-2" placeholder="若无使用药剂可留空" /></div>
          <div><label className="block text-sm font-medium mb-1">使用量</label>
            <input type="text" value={form.usage_amount} onChange={e => setForm({ ...form, usage_amount: e.target.value })} className="w-full border rounded px-3 py-2" placeholder="例如:500ml" /></div>
          <div><label className="block text-sm font-medium mb-1">施工人员</label>
            <input type="text" value={form.operator} onChange={e => setForm({ ...form, operator: e.target.value })} className="w-full border rounded px-3 py-2" /></div>
          <div><label className="block text-sm font-medium mb-1">检查结果</label>
            <select value={form.inspection_result} onChange={e => setForm({ ...form, inspection_result: e.target.value })} className="w-full border rounded px-3 py-2">
              <option value="合格">合格</option><option value="不合格">不合格</option><option value="需改进">需改进</option></select></div>
          <div className="col-span-2"><label className="block text-sm font-medium mb-1">备注</label>
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="w-full border rounded px-3 py-2" rows={3} placeholder="记录防治效果、发现问题等" /></div>
        </div>
        <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
          <button onClick={() => { setShowForm(false); setForm(emptyRecord); setEditing(null); }} className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
          <button onClick={handleSubmit} disabled={loading || !form.control_date || !form.control_area || !form.control_method} className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">{loading ? '储存中...' : '储存'}</button>
        </div>
      </div></div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6"><h1 className="text-2xl font-bold">DO06-6 虫鼠害防治记录表</h1></div>
      <div className="flex gap-4 mb-4 flex-wrap">
        <input type="text" placeholder="搜索防治区域或方法..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 flex-1 min-w-64" />
        <button onClick={exportToExcel} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">汇出Excel</button>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">+ 新增记录</button>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden"><div className="overflow-x-auto">
        <table className="w-full"><thead className="bg-gray-100"><tr>
          <th className="px-4 py-3 text-left">防治日期</th><th className="px-4 py-3 text-left">防治区域</th><th className="px-4 py-3 text-left">防治方法</th><th className="px-4 py-3 text-left">使用药剂</th><th className="px-4 py-3 text-left">使用量</th><th className="px-4 py-3 text-left">施工人员</th><th className="px-4 py-3 text-left">检查结果</th><th className="px-4 py-3 text-center">操作</th>
        </tr></thead><tbody>
          {filtered.map(record => (
            <tr key={record.id} className="border-b hover:bg-gray-50">
              <td className="px-4 py-3">{record.control_date}</td><td className="px-4 py-3">{record.control_area}</td><td className="px-4 py-3">{record.control_method}</td>
              <td className="px-4 py-3">{record.pesticide_used || '-'}</td><td className="px-4 py-3">{record.usage_amount || '-'}</td><td className="px-4 py-3">{record.operator}</td>
              <td className="px-4 py-3"><span className={`px-2 py-1 rounded text-sm \${record.inspection_result === '合格' ? 'bg-green-100 text-green-800' : record.inspection_result === '不合格' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>{record.inspection_result}</span></td>
              <td className="px-4 py-3 text-center space-x-2">
                <button onClick={() => handleEdit(record)} className="text-blue-600 hover:underline">编辑</button>
                <button onClick={() => handleDelete(record.id!)} className="text-red-600 hover:underline">删除</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚无记录</td></tr>}
        </tbody></table>
      </div></div>
      <div className="mt-4 text-sm text-gray-500">共 {filtered.length} 笔记录</div>
    </div>
  );
}
