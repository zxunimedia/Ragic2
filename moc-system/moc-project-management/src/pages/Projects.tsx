import { useEffect, useState } from 'react';
import { supabase, Project, ProjectPayment, ImplementationLocation, Objective, KeyResult } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import * as XLSX from 'xlsx';

interface ObjectiveWithKRs extends Objective {
  keyResults: KeyResult[];
}

// 西元年轉民國年格式
function toROCDate(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const rocYear = date.getFullYear() - 1911;
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${rocYear}年${month}月${day}日`;
}

// 格式化期程顯示
function formatPeriod(startDate: string, endDate: string): string {
  if (!startDate || !endDate) return '';
  return `${toROCDate(startDate)}至${toROCDate(endDate)}`;
}

export default function Projects() {
  const { profile } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [payments, setPayments] = useState<Record<string, ProjectPayment[]>>({});
  const [projectLocations, setProjectLocations] = useState<Record<string, ImplementationLocation[]>>({});
  const [projectObjectives, setProjectObjectives] = useState<Record<string, ObjectiveWithKRs[]>>({});
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Partial<Project>>({});
  const [locations, setLocations] = useState<ImplementationLocation[]>([]);
  const [objectives, setObjectives] = useState<ObjectiveWithKRs[]>([]);

  useEffect(() => {
    loadProjects();
  }, [profile]);

  async function loadProjects() {
    let query = supabase.from('projects').select('*').order('created_at', { ascending: false });
    
    if (profile?.role === 'external') {
      query = query.eq('assigned_user_id', profile.user_id);
    }

    const { data } = await query;
    setProjects(data || []);

    if (data) {
      const paymentMap: Record<string, ProjectPayment[]> = {};
      const locationMap: Record<string, ImplementationLocation[]> = {};
      const objectiveMap: Record<string, ObjectiveWithKRs[]> = {};
      
      for (const p of data) {
        const { data: pData } = await supabase
          .from('project_payments')
          .select('*')
          .eq('project_id', p.id)
          .order('payment_phase');
        paymentMap[p.id] = pData || [];

        const { data: lData } = await supabase
          .from('project_implementation_locations')
          .select('*')
          .eq('project_id', p.id)
          .order('sort_order');
        locationMap[p.id] = lData || [];

        // 載入目標與關鍵結果
        const { data: objData } = await supabase
          .from('objectives')
          .select('*')
          .eq('project_id', p.id)
          .order('sort_order');
        
        const objectivesWithKRs: ObjectiveWithKRs[] = [];
        for (const obj of objData || []) {
          const { data: krData } = await supabase
            .from('key_results')
            .select('*')
            .eq('objective_id', obj.id)
            .order('created_at');
          objectivesWithKRs.push({ ...obj, keyResults: krData || [] });
        }
        objectiveMap[p.id] = objectivesWithKRs;
      }
      setPayments(paymentMap);
      setProjectLocations(locationMap);
      setProjectObjectives(objectiveMap);
    }

    setLoading(false);
  }

  async function handleSave() {
    let projectId = selectedProject?.id;
    
    if (selectedProject) {
      await supabase.from('projects').update(formData).eq('id', selectedProject.id);
    } else {
      const { data } = await supabase.from('projects').insert(formData).select().single();
      projectId = data?.id;
    }

    if (projectId) {
      // 儲存實施地點
      await supabase.from('project_implementation_locations').delete().eq('project_id', projectId);
      if (locations.length > 0) {
        const locationsToInsert = locations.map((loc, idx) => ({
          project_id: projectId,
          location_type: loc.location_type,
          location_text: loc.location_text,
          sort_order: idx
        }));
        await supabase.from('project_implementation_locations').insert(locationsToInsert);
      }

      // 儲存目標與關鍵結果
      // 先取得現有目標 ID
      const { data: existingObjs } = await supabase
        .from('objectives')
        .select('id')
        .eq('project_id', projectId);
      const existingObjIds = (existingObjs || []).map(o => o.id);

      // 刪除被移除的目標
      const keepObjIds = objectives.filter(o => o.id).map(o => o.id);
      for (const oldId of existingObjIds) {
        if (!keepObjIds.includes(oldId)) {
          await supabase.from('key_results').delete().eq('objective_id', oldId);
          await supabase.from('objectives').delete().eq('id', oldId);
        }
      }

      // 更新或新增目標
      for (let i = 0; i < objectives.length; i++) {
        const obj = objectives[i];
        let objId = obj.id;

        if (objId && existingObjIds.includes(objId)) {
          // 更新
          await supabase.from('objectives').update({
            objective_name: obj.objective_name,
            weight_percentage: obj.weight_percentage,
            vision: formData.vision || '',
            sort_order: i
          }).eq('id', objId);
        } else {
          // 新增
          const { data: newObj } = await supabase.from('objectives').insert({
            project_id: projectId,
            objective_name: obj.objective_name,
            weight_percentage: obj.weight_percentage,
            vision: formData.vision || '',
            sort_order: i
          }).select().single();
          objId = newObj?.id;
        }

        if (objId) {
          // 處理關鍵結果
          const { data: existingKRs } = await supabase
            .from('key_results')
            .select('id')
            .eq('objective_id', objId);
          const existingKRIds = (existingKRs || []).map(k => k.id);
          const keepKRIds = obj.keyResults.filter(k => k.id).map(k => k.id);

          // 刪除被移除的關鍵結果
          for (const oldKrId of existingKRIds) {
            if (!keepKRIds.includes(oldKrId)) {
              await supabase.from('key_results').delete().eq('id', oldKrId);
            }
          }

          // 更新或新增關鍵結果
          for (const kr of obj.keyResults) {
            if (kr.id && existingKRIds.includes(kr.id)) {
              await supabase.from('key_results').update({
                key_result_desc: kr.key_result_desc,
                deadline: kr.deadline || null,
                budget_amount: kr.budget_amount || 0
              }).eq('id', kr.id);
            } else {
              await supabase.from('key_results').insert({
                project_id: projectId,
                objective_id: objId,
                objective: obj.objective_name,
                key_result_desc: kr.key_result_desc,
                deadline: kr.deadline || null,
                budget_amount: kr.budget_amount || 0
              });
            }
          }
        }
      }
    }

    setShowForm(false);
    setSelectedProject(null);
    setFormData({});
    setLocations([]);
    setObjectives([]);
    loadProjects();
  }

  function handleEdit(project: Project) {
    setSelectedProject(project);
    setFormData(project);
    setLocations(projectLocations[project.id] || []);
    setObjectives(projectObjectives[project.id] || []);
    setShowForm(true);
  }

  function handleAddLocation() {
    setLocations([...locations, { location_type: '', location_text: '' }]);
  }

  function handleRemoveLocation(index: number) {
    setLocations(locations.filter((_, i) => i !== index));
  }

  function handleLocationChange(index: number, field: 'location_type' | 'location_text', value: string) {
    const updated = [...locations];
    updated[index] = { ...updated[index], [field]: value };
    setLocations(updated);
  }

  // 目標操作
  function handleAddObjective() {
    setObjectives([...objectives, {
      id: '',
      project_id: '',
      vision: '',
      objective_name: '',
      weight_percentage: 0,
      sort_order: objectives.length,
      created_at: '',
      keyResults: []
    }]);
  }

  function handleRemoveObjective(index: number) {
    setObjectives(objectives.filter((_, i) => i !== index));
  }

  function handleObjectiveChange(index: number, field: string, value: any) {
    const updated = [...objectives];
    (updated[index] as any)[field] = value;
    setObjectives(updated);
  }

  // 關鍵結果操作
  function handleAddKeyResult(objIndex: number) {
    const updated = [...objectives];
    updated[objIndex].keyResults.push({
      id: '',
      project_id: '',
      objective_id: '',
      objective: '',
      key_result_code: '',
      key_result_desc: '',
      deadline: '',
      status: '',
      execution_notes: '',
      budget_amount: 0,
      actual_amount: 0,
      report_month: '',
      created_at: ''
    });
    setObjectives(updated);
  }

  function handleRemoveKeyResult(objIndex: number, krIndex: number) {
    const updated = [...objectives];
    updated[objIndex].keyResults = updated[objIndex].keyResults.filter((_, i) => i !== krIndex);
    setObjectives(updated);
  }

  function handleKeyResultChange(objIndex: number, krIndex: number, field: string, value: any) {
    const updated = [...objectives];
    (updated[objIndex].keyResults[krIndex] as any)[field] = value;
    setObjectives(updated);
  }

  function formatLocationsDisplay(locs: ImplementationLocation[]): string {
    if (!locs || locs.length === 0) return '';
    return locs.map(l => `${l.location_type}：${l.location_text}`).join('、');
  }

  function handleExport() {
    const exportData = projects.map(p => ({
      '計畫編號': p.project_code,
      '計畫名稱': p.project_name,
      '執行單位': p.organization,
      '年度': p.execution_year,
      '期程': formatPeriod(p.start_date, p.end_date),
      '類別': p.category,
      '代表人姓名': p.representative_name,
      '代表人職稱': p.representative_title,
      '代表人電話': p.representative_phone,
      '代表人Email': p.representative_email,
      '聯絡人姓名': p.contact_name,
      '聯絡人職稱': p.contact_title,
      '聯絡人電話': p.contact_phone,
      '聯絡人Email': p.contact_email,
      '登記地址': p.registered_address,
      '聯絡地址': p.contact_address,
      '實施地點': formatLocationsDisplay(projectLocations[p.id] || []),
      '申請金額': p.requested_amount,
      '核定金額': p.approved_amount,
      '輔導委員姓名': p.advisor_name,
      '輔導委員職稱': p.advisor_title,
      '輔導委員電話': p.advisor_phone,
      '輔導委員手機': p.advisor_mobile,
      '輔導委員Email': p.advisor_email,
      '主責人員姓名': p.manager_name,
      '主責人員職稱': p.manager_title,
      '主責人員電話': p.manager_phone,
      '主責人員手機': p.manager_mobile,
      '主責人員Email': p.manager_email,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '計畫資料');
    XLSX.writeFile(wb, '計畫資料.xlsx');
  }

  if (loading) return <div className="p-6">載入中...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">計畫基本資料</h1>
        <div className="space-x-2">
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            匯出 Excel
          </button>
          {profile?.role !== 'external' && (
            <button
              onClick={() => { setShowForm(true); setSelectedProject(null); setFormData({}); setLocations([]); setObjectives([]); }}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              新增計畫
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-5xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{selectedProject ? '編輯計畫' : '新增計畫'}</h2>
            
            {/* 基本資訊 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-700 border-b pb-2">基本資訊</h3>
              <div className="grid grid-cols-2 gap-4">
                <Input label="計畫編號" value={formData.project_code || ''} onChange={v => setFormData({...formData, project_code: v})} />
                <Input label="計畫名稱" value={formData.project_name || ''} onChange={v => setFormData({...formData, project_name: v})} required />
                <Input label="執行單位" value={formData.organization || ''} onChange={v => setFormData({...formData, organization: v})} required />
                <Input label="年度" value={formData.execution_year || ''} onChange={v => setFormData({...formData, execution_year: v})} />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">類別</label>
                  <select
                    value={formData.category || ''}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded"
                  >
                    <option value="">請選擇</option>
                    <option value="原鄉">原鄉</option>
                    <option value="都市">都市</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 計畫期程 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-700 border-b pb-2">計畫期程</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">開始日期</label>
                  <input
                    type="date"
                    value={formData.start_date || ''}
                    onChange={e => setFormData({...formData, start_date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">結束日期</label>
                  <input
                    type="date"
                    value={formData.end_date || ''}
                    onChange={e => setFormData({...formData, end_date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* 代表人資訊 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-700 border-b pb-2">代表人資訊</h3>
              <div className="grid grid-cols-2 gap-4">
                <Input label="代表人姓名" value={formData.representative_name || ''} onChange={v => setFormData({...formData, representative_name: v})} />
                <Input label="代表人職稱" value={formData.representative_title || ''} onChange={v => setFormData({...formData, representative_title: v})} />
                <Input label="代表人電話" value={formData.representative_phone || ''} onChange={v => setFormData({...formData, representative_phone: v})} />
                <Input label="代表人Email" value={formData.representative_email || ''} onChange={v => setFormData({...formData, representative_email: v})} />
              </div>
            </div>

            {/* 聯絡人資訊 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-700 border-b pb-2">聯絡人資訊</h3>
              <div className="grid grid-cols-2 gap-4">
                <Input label="聯絡人姓名" value={formData.contact_name || ''} onChange={v => setFormData({...formData, contact_name: v})} />
                <Input label="聯絡人職稱" value={formData.contact_title || ''} onChange={v => setFormData({...formData, contact_title: v})} />
                <Input label="聯絡人電話" value={formData.contact_phone || ''} onChange={v => setFormData({...formData, contact_phone: v})} />
                <Input label="聯絡人Email" value={formData.contact_email || ''} onChange={v => setFormData({...formData, contact_email: v})} />
              </div>
            </div>

            {/* 地址資訊 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-700 border-b pb-2">地址資訊</h3>
              <div className="grid grid-cols-2 gap-4">
                <Input label="立案地址" value={formData.registered_address || ''} onChange={v => setFormData({...formData, registered_address: v})} />
                <Input label="聯絡地址" value={formData.contact_address || ''} onChange={v => setFormData({...formData, contact_address: v})} />
              </div>
            </div>

            {/* 實施地點（多筆） */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-700 border-b pb-2">實施地點</h3>
              {locations.map((loc, idx) => (
                <div key={idx} className="flex items-center gap-3 mb-3">
                  <select
                    value={loc.location_type}
                    onChange={e => handleLocationChange(idx, 'location_type', e.target.value)}
                    className="w-32 px-3 py-2 border border-gray-300 rounded"
                  >
                    <option value="">類型</option>
                    <option value="原鄉">原鄉</option>
                    <option value="都市">都市</option>
                  </select>
                  <input
                    type="text"
                    value={loc.location_text}
                    onChange={e => handleLocationChange(idx, 'location_text', e.target.value)}
                    placeholder="請輸入地點"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded"
                  />
                  <button onClick={() => handleRemoveLocation(idx)} className="px-3 py-2 text-red-600 hover:bg-red-50 rounded">刪除</button>
                </div>
              ))}
              <button onClick={handleAddLocation} className="px-4 py-2 text-blue-600 border border-blue-600 rounded hover:bg-blue-50">+ 新增地點</button>
            </div>

            {/* 金額資訊 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-700 border-b pb-2">金額資訊</h3>
              <div className="grid grid-cols-2 gap-4">
                <Input label="申請金額" type="number" value={formData.requested_amount?.toString() || ''} onChange={v => setFormData({...formData, requested_amount: parseInt(v) || 0})} />
                <Input label="核定金額" type="number" value={formData.approved_amount?.toString() || ''} onChange={v => setFormData({...formData, approved_amount: parseInt(v) || 0})} />
              </div>
            </div>

            {/* 輔導委員 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-700 border-b pb-2">輔導委員</h3>
              <div className="grid grid-cols-2 gap-4">
                <Input label="姓名" value={formData.advisor_name || ''} onChange={v => setFormData({...formData, advisor_name: v})} required />
                <Input label="職稱" value={formData.advisor_title || ''} onChange={v => setFormData({...formData, advisor_title: v})} required />
                <Input label="電話" value={formData.advisor_phone || ''} onChange={v => setFormData({...formData, advisor_phone: v})} />
                <Input label="手機" value={formData.advisor_mobile || ''} onChange={v => setFormData({...formData, advisor_mobile: v})} />
                <Input label="Email" value={formData.advisor_email || ''} onChange={v => setFormData({...formData, advisor_email: v})} required />
              </div>
            </div>

            {/* 主責人員 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-700 border-b pb-2">主責人員</h3>
              <div className="grid grid-cols-2 gap-4">
                <Input label="姓名" value={formData.manager_name || ''} onChange={v => setFormData({...formData, manager_name: v})} required />
                <Input label="職稱" value={formData.manager_title || ''} onChange={v => setFormData({...formData, manager_title: v})} required />
                <Input label="電話" value={formData.manager_phone || ''} onChange={v => setFormData({...formData, manager_phone: v})} />
                <Input label="手機" value={formData.manager_mobile || ''} onChange={v => setFormData({...formData, manager_mobile: v})} />
                <Input label="Email" value={formData.manager_email || ''} onChange={v => setFormData({...formData, manager_email: v})} required />
              </div>
            </div>

            {/* 願景 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-700 border-b pb-2">願景</h3>
              <textarea
                value={formData.vision || ''}
                onChange={e => setFormData({...formData, vision: e.target.value})}
                placeholder="請輸入計畫願景"
                className="w-full px-3 py-2 border border-gray-300 rounded"
                rows={3}
              />
            </div>

            {/* 目標與關鍵結果 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-700 border-b pb-2">目標與關鍵結果</h3>
              
              {objectives.map((obj, objIdx) => (
                <div key={objIdx} className="mb-4 border rounded-lg overflow-hidden">
                  <div className="bg-gray-100 p-3 flex items-center gap-3">
                    <span className="font-medium">目標 {objIdx + 1}</span>
                    <input
                      type="text"
                      value={obj.objective_name}
                      onChange={e => handleObjectiveChange(objIdx, 'objective_name', e.target.value)}
                      placeholder="目標名稱"
                      className="flex-1 px-3 py-1 border border-gray-300 rounded"
                    />
                    <div className="flex items-center gap-1">
                      <span className="text-sm">權重</span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={obj.weight_percentage || 0}
                        onChange={e => handleObjectiveChange(objIdx, 'weight_percentage', parseInt(e.target.value) || 0)}
                        className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
                      />
                      <span className="text-sm">%</span>
                    </div>
                    <button onClick={() => handleRemoveObjective(objIdx)} className="text-red-600 hover:underline text-sm">刪除目標</button>
                  </div>
                  
                  <div className="p-3">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-2 py-1 text-left">關鍵結果描述</th>
                          <th className="px-2 py-1 text-center w-32">預計完成日期</th>
                          <th className="px-2 py-1 w-16"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {obj.keyResults.map((kr, krIdx) => (
                          <tr key={krIdx}>
                            <td className="px-2 py-1">
                              <input
                                type="text"
                                value={kr.key_result_desc}
                                onChange={e => handleKeyResultChange(objIdx, krIdx, 'key_result_desc', e.target.value)}
                                placeholder="關鍵結果描述"
                                className="w-full px-2 py-1 border border-gray-300 rounded"
                              />
                            </td>
                            <td className="px-2 py-1">
                              <input
                                type="date"
                                value={kr.deadline || ''}
                                onChange={e => handleKeyResultChange(objIdx, krIdx, 'deadline', e.target.value)}
                                className="w-full px-2 py-1 border border-gray-300 rounded"
                              />
                            </td>
                            <td className="px-2 py-1 text-center">
                              <button onClick={() => handleRemoveKeyResult(objIdx, krIdx)} className="text-red-500 hover:underline text-xs">刪除</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <button
                      onClick={() => handleAddKeyResult(objIdx)}
                      className="mt-2 text-blue-600 hover:underline text-sm"
                    >
                      + 新增關鍵結果
                    </button>
                  </div>
                </div>
              ))}
              
              <button
                onClick={handleAddObjective}
                className="px-4 py-2 text-blue-600 border border-blue-600 rounded hover:bg-blue-50"
              >
                + 新增目標
              </button>
            </div>

            <div className="flex justify-end space-x-2 mt-6">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 border rounded hover:bg-gray-50">取消</button>
              <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">儲存</button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-3 py-2 text-left">計畫編號</th>
              <th className="px-3 py-2 text-left">計畫名稱</th>
              <th className="px-3 py-2 text-left">執行單位</th>
              <th className="px-3 py-2 text-center">年度</th>
              <th className="px-3 py-2 text-center">類別</th>
              <th className="px-3 py-2 text-center">目標數</th>
              <th className="px-3 py-2 text-right">核定金額</th>
              <th className="px-3 py-2 text-center">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {projects.map(project => (
              <tr key={project.id} className="hover:bg-gray-50">
                <td className="px-3 py-2">{project.project_code}</td>
                <td className="px-3 py-2">{project.project_name}</td>
                <td className="px-3 py-2">{project.organization}</td>
                <td className="px-3 py-2 text-center">{project.execution_year}</td>
                <td className="px-3 py-2 text-center">{project.category}</td>
                <td className="px-3 py-2 text-center">{projectObjectives[project.id]?.length || 0}</td>
                <td className="px-3 py-2 text-right">{project.approved_amount?.toLocaleString()}</td>
                <td className="px-3 py-2 text-center">
                  <button onClick={() => handleEdit(project)} className="text-blue-600 hover:underline">編輯</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Input({ label, value, onChange, type = 'text', required = false }: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );
}
