import { useState, useEffect } from 'react';
import { supabase, uploadFile } from '../lib/supabase';
import * as XLSX from 'xlsx';

interface PesticideRecord {
  date: string;
  pesticide_name: string;
  dosage: string;
  method: string;
  target_pest: string;
}

interface FertilizerRecord {
  date: string;
  fertilizer_name: string;
  dosage: string;
  method: string;
}

interface IrrigationRecord {
  date: string;
  irrigation_type: string;
  duration: string;
  water_source: string;
}

interface FieldVisit {
  id?: string;
  visit_number: string;
  visit_date: string;
  visitor_name: string;
  farmer_name: string;
  farmer_phone: string;
  farm_address: string;
  farm_area: number;
  field_code: string;
  field_name: string;
  crop_type: string;
  crop_variety: string;
  planting_date: string;
  expected_harvest_date: string;
  growth_stage: string;
  plant_height: number;
  pest_status: string;
  disease_status: string;
  pesticide_records: PesticideRecord[];
  fertilizer_records: FertilizerRecord[];
  irrigation_records: IrrigationRecord[];
  inspection_result: string;
  suggestions: string;
  photos: string[];
  signature: string;
  status: string;
}

const GROWTH_STAGES = ['发芽期', '幼苗期', '生长期', '开花期', '结果期', '成熟期', '收获期'];
const INSPECTION_RESULTS = ['合格', '待改善', '不合格'];
const IRRIGATION_TYPES = ['滴灌', '喷灌', '漫灌', '沟灌', '其他'];

// 田间访视表单页面
export function FieldVisitFormPage() {
  const [visits, setVisits] = useState<FieldVisit[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<FieldVisit | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [currentStep, setCurrentStep] = useState(1);

  const emptyVisit: FieldVisit = {
    visit_number: '',
    visit_date: new Date().toISOString().split('T')[0],
    visitor_name: '',
    farmer_name: '',
    farmer_phone: '',
    farm_address: '',
    farm_area: 0,
    field_code: '',
    field_name: '',
    crop_type: '',
    crop_variety: '',
    planting_date: '',
    expected_harvest_date: '',
    growth_stage: '',
    plant_height: 0,
    pest_status: '',
    disease_status: '',
    pesticide_records: [],
    fertilizer_records: [],
    irrigation_records: [],
    inspection_result: '',
    suggestions: '',
    photos: [],
    signature: '',
    status: '草稿'
  };

  const [form, setForm] = useState<FieldVisit>(emptyVisit);

  useEffect(() => { loadVisits(); }, []);

  const loadVisits = async () => {
    const { data } = await supabase.from('field_visits').select('*').order('created_at', { ascending: false });
    setVisits(data || []);
  };

  const generateVisitNumber = () => {
    const date = new Date();
    return `FV${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
  };

  const handleSubmit = async (asDraft = false) => {
    setLoading(true);
    try {
      const finalForm = {
        ...form,
        visit_number: form.visit_number || generateVisitNumber(),
        status: asDraft ? '草稿' : '已提交'
      };
      if (editing?.id) {
        await supabase.from('field_visits').update(finalForm).eq('id', editing.id);
      } else {
        await supabase.from('field_visits').insert(finalForm);
      }
      setShowForm(false);
      setForm(emptyVisit);
      setEditing(null);
      setCurrentStep(1);
      loadVisits();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (visit: FieldVisit) => {
    setForm(visit);
    setEditing(visit);
    setCurrentStep(1);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此访视记录吗？')) return;
    await supabase.from('field_visits').delete().eq('id', id);
    loadVisits();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      const path = `field-visits/${Date.now()}_${file.name}`;
      const url = await uploadFile(file, path);
      if (url) urls.push(url);
    }
    setForm({ ...form, photos: [...form.photos, ...urls] });
  };

  const removePhoto = (index: number) => {
    setForm({ ...form, photos: form.photos.filter((_, i) => i !== index) });
  };

  // 用药记录操作
  const addPesticideRecord = () => {
    setForm({ ...form, pesticide_records: [...form.pesticide_records, { date: '', pesticide_name: '', dosage: '', method: '', target_pest: '' }] });
  };
  const updatePesticideRecord = (index: number, field: keyof PesticideRecord, value: string) => {
    const newRecords = [...form.pesticide_records];
    newRecords[index] = { ...newRecords[index], [field]: value };
    setForm({ ...form, pesticide_records: newRecords });
  };
  const removePesticideRecord = (index: number) => {
    setForm({ ...form, pesticide_records: form.pesticide_records.filter((_, i) => i !== index) });
  };

  // 施肥记录操作
  const addFertilizerRecord = () => {
    setForm({ ...form, fertilizer_records: [...form.fertilizer_records, { date: '', fertilizer_name: '', dosage: '', method: '' }] });
  };
  const updateFertilizerRecord = (index: number, field: keyof FertilizerRecord, value: string) => {
    const newRecords = [...form.fertilizer_records];
    newRecords[index] = { ...newRecords[index], [field]: value };
    setForm({ ...form, fertilizer_records: newRecords });
  };
  const removeFertilizerRecord = (index: number) => {
    setForm({ ...form, fertilizer_records: form.fertilizer_records.filter((_, i) => i !== index) });
  };

  // 灌溉记录操作
  const addIrrigationRecord = () => {
    setForm({ ...form, irrigation_records: [...form.irrigation_records, { date: '', irrigation_type: '', duration: '', water_source: '' }] });
  };
  const updateIrrigationRecord = (index: number, field: keyof IrrigationRecord, value: string) => {
    const newRecords = [...form.irrigation_records];
    newRecords[index] = { ...newRecords[index], [field]: value };
    setForm({ ...form, irrigation_records: newRecords });
  };
  const removeIrrigationRecord = (index: number) => {
    setForm({ ...form, irrigation_records: form.irrigation_records.filter((_, i) => i !== index) });
  };

  const exportToExcel = () => {
    const data = filtered.map(v => ({
      '访视编号': v.visit_number,
      '访视日期': v.visit_date,
      '访视人员': v.visitor_name,
      '农户姓名': v.farmer_name,
      '田区代码': v.field_code,
      '作物类型': v.crop_type,
      '生长阶段': v.growth_stage,
      '检查结果': v.inspection_result,
      '状态': v.status
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '田间访视');
    XLSX.writeFile(wb, `田间访视记录_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const filtered = visits.filter(v =>
    !search || v.visit_number.includes(search) || v.farmer_name?.includes(search) || v.field_code?.includes(search)
  );

  const steps = [
    { num: 1, title: '基本资料' },
    { num: 2, title: '田区信息' },
    { num: 3, title: '作物状况' },
    { num: 4, title: '用药记录' },
    { num: 5, title: '施肥记录' },
    { num: 6, title: '灌溉记录' },
    { num: 7, title: '检查结果' }
  ];

  if (showForm) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-6">{editing ? '编辑田间访视' : '新增田间访视'}</h2>
          
          {/* 步骤指示器 */}
          <div className="flex items-center justify-between mb-8">
            {steps.map((step, i) => (
              <div key={step.num} className="flex items-center">
                <div 
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium cursor-pointer
                    ${currentStep === step.num ? 'bg-emerald-600 text-white' : 
                      currentStep > step.num ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-500'}`}
                  onClick={() => setCurrentStep(step.num)}
                >
                  {step.num}
                </div>
                <span className={`ml-2 text-xs hidden lg:inline ${currentStep === step.num ? 'text-emerald-600 font-medium' : 'text-gray-500'}`}>
                  {step.title}
                </span>
                {i < steps.length - 1 && <div className="w-8 lg:w-12 h-0.5 bg-gray-200 mx-2"></div>}
              </div>
            ))}
          </div>

          {/* 步骤1: 基本资料 */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h3 className="font-medium text-lg mb-4">步骤1: 基本资料</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">访视编号</label>
                  <input type="text" value={form.visit_number} onChange={e => setForm({ ...form, visit_number: e.target.value })}
                    placeholder="自动生成" className="w-full border rounded px-3 py-2 bg-gray-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">访视日期 *</label>
                  <input type="date" value={form.visit_date} onChange={e => setForm({ ...form, visit_date: e.target.value })}
                    className="w-full border rounded px-3 py-2" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">访视人员 *</label>
                  <input type="text" value={form.visitor_name} onChange={e => setForm({ ...form, visitor_name: e.target.value })}
                    className="w-full border rounded px-3 py-2" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">农户姓名 *</label>
                  <input type="text" value={form.farmer_name} onChange={e => setForm({ ...form, farmer_name: e.target.value })}
                    className="w-full border rounded px-3 py-2" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">农户电话</label>
                  <input type="text" value={form.farmer_phone} onChange={e => setForm({ ...form, farmer_phone: e.target.value })}
                    className="w-full border rounded px-3 py-2" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">农场地址</label>
                  <input type="text" value={form.farm_address} onChange={e => setForm({ ...form, farm_address: e.target.value })}
                    className="w-full border rounded px-3 py-2" />
                </div>
              </div>
            </div>
          )}

          {/* 步骤2: 田区信息 */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h3 className="font-medium text-lg mb-4">步骤2: 田区信息</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">田区代码</label>
                  <input type="text" value={form.field_code} onChange={e => setForm({ ...form, field_code: e.target.value })}
                    className="w-full border rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">田区名称</label>
                  <input type="text" value={form.field_name} onChange={e => setForm({ ...form, field_name: e.target.value })}
                    className="w-full border rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">田区面积 (公顷)</label>
                  <input type="number" step="0.01" value={form.farm_area} onChange={e => setForm({ ...form, farm_area: parseFloat(e.target.value) || 0 })}
                    className="w-full border rounded px-3 py-2" />
                </div>
              </div>
            </div>
          )}

          {/* 步骤3: 作物状况 */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h3 className="font-medium text-lg mb-4">步骤3: 作物状况</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">作物类型</label>
                  <input type="text" value={form.crop_type} onChange={e => setForm({ ...form, crop_type: e.target.value })}
                    className="w-full border rounded px-3 py-2" placeholder="如: 水稻、蔬菜" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">作物品种</label>
                  <input type="text" value={form.crop_variety} onChange={e => setForm({ ...form, crop_variety: e.target.value })}
                    className="w-full border rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">种植日期</label>
                  <input type="date" value={form.planting_date} onChange={e => setForm({ ...form, planting_date: e.target.value })}
                    className="w-full border rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">预计采收日期</label>
                  <input type="date" value={form.expected_harvest_date} onChange={e => setForm({ ...form, expected_harvest_date: e.target.value })}
                    className="w-full border rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">生长阶段</label>
                  <select value={form.growth_stage} onChange={e => setForm({ ...form, growth_stage: e.target.value })}
                    className="w-full border rounded px-3 py-2">
                    <option value="">请选择</option>
                    {GROWTH_STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">株高 (cm)</label>
                  <input type="number" step="0.1" value={form.plant_height} onChange={e => setForm({ ...form, plant_height: parseFloat(e.target.value) || 0 })}
                    className="w-full border rounded px-3 py-2" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">病虫害状况</label>
                  <textarea value={form.pest_status} onChange={e => setForm({ ...form, pest_status: e.target.value })}
                    className="w-full border rounded px-3 py-2" rows={2} placeholder="描述病虫害情况" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">病害状况</label>
                  <textarea value={form.disease_status} onChange={e => setForm({ ...form, disease_status: e.target.value })}
                    className="w-full border rounded px-3 py-2" rows={2} placeholder="描述病害情况" />
                </div>
              </div>
            </div>
          )}

          {/* 步骤4: 用药记录 */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-lg">步骤4: 用药记录</h3>
                <button onClick={addPesticideRecord} className="text-sm bg-emerald-100 text-emerald-700 px-3 py-1 rounded hover:bg-emerald-200">
                  + 新增记录
                </button>
              </div>
              <div className="border rounded overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left">日期</th>
                      <th className="px-3 py-2 text-left">农药名称</th>
                      <th className="px-3 py-2 text-left">用量</th>
                      <th className="px-3 py-2 text-left">施药方法</th>
                      <th className="px-3 py-2 text-left">防治对象</th>
                      <th className="px-3 py-2 text-center">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {form.pesticide_records.map((rec, i) => (
                      <tr key={i} className="border-t">
                        <td className="px-3 py-2">
                          <input type="date" value={rec.date} onChange={e => updatePesticideRecord(i, 'date', e.target.value)}
                            className="border rounded px-2 py-1 w-full" />
                        </td>
                        <td className="px-3 py-2">
                          <input type="text" value={rec.pesticide_name} onChange={e => updatePesticideRecord(i, 'pesticide_name', e.target.value)}
                            className="border rounded px-2 py-1 w-full" />
                        </td>
                        <td className="px-3 py-2">
                          <input type="text" value={rec.dosage} onChange={e => updatePesticideRecord(i, 'dosage', e.target.value)}
                            className="border rounded px-2 py-1 w-full" />
                        </td>
                        <td className="px-3 py-2">
                          <input type="text" value={rec.method} onChange={e => updatePesticideRecord(i, 'method', e.target.value)}
                            className="border rounded px-2 py-1 w-full" />
                        </td>
                        <td className="px-3 py-2">
                          <input type="text" value={rec.target_pest} onChange={e => updatePesticideRecord(i, 'target_pest', e.target.value)}
                            className="border rounded px-2 py-1 w-full" />
                        </td>
                        <td className="px-3 py-2 text-center">
                          <button onClick={() => removePesticideRecord(i)} className="text-red-600 hover:underline text-sm">删除</button>
                        </td>
                      </tr>
                    ))}
                    {form.pesticide_records.length === 0 && (
                      <tr><td colSpan={6} className="px-3 py-4 text-center text-gray-500">暂无用药记录</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 步骤5: 施肥记录 */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-lg">步骤5: 施肥记录</h3>
                <button onClick={addFertilizerRecord} className="text-sm bg-emerald-100 text-emerald-700 px-3 py-1 rounded hover:bg-emerald-200">
                  + 新增记录
                </button>
              </div>
              <div className="border rounded overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left">日期</th>
                      <th className="px-3 py-2 text-left">肥料名称</th>
                      <th className="px-3 py-2 text-left">用量</th>
                      <th className="px-3 py-2 text-left">施肥方法</th>
                      <th className="px-3 py-2 text-center">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {form.fertilizer_records.map((rec, i) => (
                      <tr key={i} className="border-t">
                        <td className="px-3 py-2">
                          <input type="date" value={rec.date} onChange={e => updateFertilizerRecord(i, 'date', e.target.value)}
                            className="border rounded px-2 py-1 w-full" />
                        </td>
                        <td className="px-3 py-2">
                          <input type="text" value={rec.fertilizer_name} onChange={e => updateFertilizerRecord(i, 'fertilizer_name', e.target.value)}
                            className="border rounded px-2 py-1 w-full" />
                        </td>
                        <td className="px-3 py-2">
                          <input type="text" value={rec.dosage} onChange={e => updateFertilizerRecord(i, 'dosage', e.target.value)}
                            className="border rounded px-2 py-1 w-full" />
                        </td>
                        <td className="px-3 py-2">
                          <input type="text" value={rec.method} onChange={e => updateFertilizerRecord(i, 'method', e.target.value)}
                            className="border rounded px-2 py-1 w-full" />
                        </td>
                        <td className="px-3 py-2 text-center">
                          <button onClick={() => removeFertilizerRecord(i)} className="text-red-600 hover:underline text-sm">删除</button>
                        </td>
                      </tr>
                    ))}
                    {form.fertilizer_records.length === 0 && (
                      <tr><td colSpan={5} className="px-3 py-4 text-center text-gray-500">暂无施肥记录</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 步骤6: 灌溉记录 */}
          {currentStep === 6 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-lg">步骤6: 灌溉记录</h3>
                <button onClick={addIrrigationRecord} className="text-sm bg-emerald-100 text-emerald-700 px-3 py-1 rounded hover:bg-emerald-200">
                  + 新增记录
                </button>
              </div>
              <div className="border rounded overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left">日期</th>
                      <th className="px-3 py-2 text-left">灌溉方式</th>
                      <th className="px-3 py-2 text-left">灌溉时长</th>
                      <th className="px-3 py-2 text-left">水源</th>
                      <th className="px-3 py-2 text-center">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {form.irrigation_records.map((rec, i) => (
                      <tr key={i} className="border-t">
                        <td className="px-3 py-2">
                          <input type="date" value={rec.date} onChange={e => updateIrrigationRecord(i, 'date', e.target.value)}
                            className="border rounded px-2 py-1 w-full" />
                        </td>
                        <td className="px-3 py-2">
                          <select value={rec.irrigation_type} onChange={e => updateIrrigationRecord(i, 'irrigation_type', e.target.value)}
                            className="border rounded px-2 py-1 w-full">
                            <option value="">请选择</option>
                            {IRRIGATION_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <input type="text" value={rec.duration} onChange={e => updateIrrigationRecord(i, 'duration', e.target.value)}
                            className="border rounded px-2 py-1 w-full" placeholder="如: 2小时" />
                        </td>
                        <td className="px-3 py-2">
                          <input type="text" value={rec.water_source} onChange={e => updateIrrigationRecord(i, 'water_source', e.target.value)}
                            className="border rounded px-2 py-1 w-full" />
                        </td>
                        <td className="px-3 py-2 text-center">
                          <button onClick={() => removeIrrigationRecord(i)} className="text-red-600 hover:underline text-sm">删除</button>
                        </td>
                      </tr>
                    ))}
                    {form.irrigation_records.length === 0 && (
                      <tr><td colSpan={5} className="px-3 py-4 text-center text-gray-500">暂无灌溉记录</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 步骤7: 检查结果与建议 */}
          {currentStep === 7 && (
            <div className="space-y-4">
              <h3 className="font-medium text-lg mb-4">步骤7: 检查结果与建议</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">检查结果 *</label>
                  <select value={form.inspection_result} onChange={e => setForm({ ...form, inspection_result: e.target.value })}
                    className="w-full border rounded px-3 py-2" required>
                    <option value="">请选择</option>
                    {INSPECTION_RESULTS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">改善建议</label>
                  <textarea value={form.suggestions} onChange={e => setForm({ ...form, suggestions: e.target.value })}
                    className="w-full border rounded px-3 py-2" rows={4} placeholder="填写改善建议或备注" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">现场照片</label>
                  <input type="file" multiple accept="image/*" onChange={handleFileUpload} className="mb-2" />
                  <div className="flex flex-wrap gap-2">
                    {form.photos.map((url, i) => (
                      <div key={i} className="relative">
                        <img src={url} alt="" className="w-20 h-20 object-cover rounded" />
                        <button onClick={() => removePhoto(i)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs">X</button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 导航按钮 */}
          <div className="flex justify-between mt-8 pt-4 border-t">
            <div>
              {currentStep > 1 && (
                <button onClick={() => setCurrentStep(currentStep - 1)}
                  className="bg-gray-300 px-6 py-2 rounded hover:bg-gray-400">上一步</button>
              )}
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setShowForm(false); setForm(emptyVisit); setEditing(null); setCurrentStep(1); }}
                className="bg-gray-300 px-6 py-2 rounded hover:bg-gray-400">取消</button>
              <button onClick={() => handleSubmit(true)} disabled={loading}
                className="bg-yellow-500 text-white px-6 py-2 rounded hover:bg-yellow-600 disabled:opacity-50">
                保存草稿
              </button>
              {currentStep < 7 ? (
                <button onClick={() => setCurrentStep(currentStep + 1)}
                  className="bg-emerald-600 text-white px-6 py-2 rounded hover:bg-emerald-700">下一步</button>
              ) : (
                <button onClick={() => handleSubmit(false)} disabled={loading}
                  className="bg-emerald-600 text-white px-6 py-2 rounded hover:bg-emerald-700 disabled:opacity-50">
                  {loading ? '提交中...' : '提交'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">田间访视记录</h1>
        <div className="flex gap-2">
          <button onClick={exportToExcel} className="bg-blue-100 text-blue-700 px-4 py-2 rounded hover:bg-blue-200">
            导出Excel
          </button>
          <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700">
            + 新增访视
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow mb-6 p-4">
        <input type="text" placeholder="搜索访视编号、农户、田区代码..." value={search} onChange={e => setSearch(e.target.value)}
          className="border rounded px-3 py-2 w-64" />
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">访视编号</th>
              <th className="px-4 py-3 text-left">访视日期</th>
              <th className="px-4 py-3 text-left">访视人员</th>
              <th className="px-4 py-3 text-left">农户</th>
              <th className="px-4 py-3 text-left">田区</th>
              <th className="px-4 py-3 text-left">作物</th>
              <th className="px-4 py-3 text-left">检查结果</th>
              <th className="px-4 py-3 text-left">状态</th>
              <th className="px-4 py-3 text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(visit => (
              <tr key={visit.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{visit.visit_number}</td>
                <td className="px-4 py-3">{visit.visit_date}</td>
                <td className="px-4 py-3">{visit.visitor_name}</td>
                <td className="px-4 py-3">{visit.farmer_name}</td>
                <td className="px-4 py-3">{visit.field_code}</td>
                <td className="px-4 py-3">{visit.crop_type}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded text-xs ${
                    visit.inspection_result === '合格' ? 'bg-green-100 text-green-700' :
                    visit.inspection_result === '待改善' ? 'bg-yellow-100 text-yellow-700' :
                    visit.inspection_result === '不合格' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                  }`}>{visit.inspection_result || '-'}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded text-xs ${visit.status === '已提交' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>
                    {visit.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => handleEdit(visit)} className="text-blue-600 hover:underline mr-2">编辑</button>
                  <button onClick={() => handleDelete(visit.id!)} className="text-red-600 hover:underline">删除</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">暂无数据</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default FieldVisitFormPage;
