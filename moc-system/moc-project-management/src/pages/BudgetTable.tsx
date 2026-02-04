import React, { useEffect, useState } from 'react';
import { supabase, Project } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import * as XLSX from 'xlsx';

interface BudgetItem {
  id: string;
  project_id: string;
  category: '人事費' | '業務費' | '雜支';
  item_name: string;
  quantity: number;
  unit: string;
  unit_price: number;
  total_price: number;
  spent_amount: number;
  description: string;
}

const CATEGORIES = ['人事費', '業務費', '雜支'] as const;

export default function BudgetTable() {
  const { profile } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<BudgetItem | null>(null);
  const [formData, setFormData] = useState({
    category: '人事費' as BudgetItem['category'],
    item_name: '',
    quantity: 1,
    unit: '',
    unit_price: 0,
    description: ''
  });

  useEffect(() => {
    loadProjects();
  }, [profile]);

  useEffect(() => {
    if (selectedProject) {
      loadBudgetItems();
    }
  }, [selectedProject]);

  async function loadProjects() {
    let query = supabase.from('projects').select('*');
    if (profile?.role === 'external') {
      query = query.eq('assigned_user_id', profile.user_id);
    }
    const { data } = await query;
    setProjects(data || []);
    if (data && data.length > 0) {
      setSelectedProject(data[0].id);
    }
    setLoading(false);
  }

  async function loadBudgetItems() {
    const { data } = await supabase
      .from('budget_items')
      .select('*')
      .eq('project_id', selectedProject)
      .order('category')
      .order('created_at');
    setBudgetItems(data || []);
  }

  async function handleSave() {
    if (editingItem) {
      await supabase
        .from('budget_items')
        .update({
          category: formData.category,
          item_name: formData.item_name,
          quantity: formData.quantity,
          unit: formData.unit,
          unit_price: formData.unit_price,
          description: formData.description
        })
        .eq('id', editingItem.id);
    } else {
      await supabase.from('budget_items').insert({
        project_id: selectedProject,
        ...formData
      });
    }
    resetForm();
    loadBudgetItems();
  }

  async function handleDelete(id: string) {
    if (confirm('確定要刪除此預算項目嗎？')) {
      await supabase.from('budget_items').delete().eq('id', id);
      loadBudgetItems();
    }
  }

  function resetForm() {
    setFormData({
      category: '人事費',
      item_name: '',
      quantity: 1,
      unit: '',
      unit_price: 0,
      description: ''
    });
    setShowAddForm(false);
    setEditingItem(null);
  }

  function handleEdit(item: BudgetItem) {
    setFormData({
      category: item.category,
      item_name: item.item_name,
      quantity: item.quantity,
      unit: item.unit,
      unit_price: item.unit_price,
      description: item.description
    });
    setEditingItem(item);
    setShowAddForm(true);
  }

  function handleExport() {
    const project = projects.find(p => p.id === selectedProject);
    const exportData: any[] = [];
    
    CATEGORIES.forEach(cat => {
      const items = budgetItems.filter(i => i.category === cat);
      items.forEach(item => {
        exportData.push({
          '分類': item.category,
          '工作事項': item.item_name,
          '數量': item.quantity,
          '單位': item.unit,
          '單價': item.unit_price,
          '總價': item.total_price,
          '說明': item.description
        });
      });
      if (items.length > 0) {
        const subtotal = items.reduce((sum, i) => sum + i.total_price, 0);
        exportData.push({
          '分類': `${cat} 小計`,
          '工作事項': '',
          '數量': '',
          '單位': '',
          '單價': '',
          '總價': subtotal,
          '說明': ''
        });
      }
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '預算表');
    XLSX.writeFile(wb, `${project?.project_name || '計畫'}_預算表.xlsx`);
  }

  const getSubtotal = (category: string) => 
    budgetItems.filter(i => i.category === category).reduce((sum, i) => sum + i.total_price, 0);
  
  const grandTotal = budgetItems.reduce((sum, i) => sum + i.total_price, 0);
  const currentProject = projects.find(p => p.id === selectedProject);

  if (loading) return <div className="p-6">載入中...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">預算表格</h1>
        <div className="space-x-2">
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            匯出 Excel
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            新增項目
          </button>
        </div>
      </div>

      {/* 計畫選擇 */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">選擇計畫</label>
        <select
          value={selectedProject}
          onChange={e => setSelectedProject(e.target.value)}
          className="w-full max-w-md px-3 py-2 border border-gray-300 rounded"
        >
          {projects.map(p => (
            <option key={p.id} value={p.id}>{p.project_name}</option>
          ))}
        </select>
      </div>

      {/* 新增/編輯表單 */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">{editingItem ? '編輯' : '新增'}預算項目</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">分類</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value as BudgetItem['category']})}
                  className="w-full px-3 py-2 border rounded"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">工作事項/項目名稱</label>
                <input
                  type="text"
                  value={formData.item_name}
                  onChange={e => setFormData({...formData, item_name: e.target.value})}
                  className="w-full px-3 py-2 border rounded"
                  placeholder="例：講師鐘點費"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">數量</label>
                  <input
                    type="number"
                    value={formData.quantity}
                    onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                    className="w-full px-3 py-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">單位</label>
                  <input
                    type="text"
                    value={formData.unit}
                    onChange={e => setFormData({...formData, unit: e.target.value})}
                    className="w-full px-3 py-2 border rounded"
                    placeholder="例：小時"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">單價</label>
                  <input
                    type="number"
                    value={formData.unit_price}
                    onChange={e => setFormData({...formData, unit_price: parseInt(e.target.value) || 0})}
                    className="w-full px-3 py-2 border rounded"
                  />
                </div>
              </div>
              <div className="text-right text-lg font-semibold text-blue-600">
                總價：{(formData.quantity * formData.unit_price).toLocaleString()} 元
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">計算方式及說明</label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full px-3 py-2 border rounded"
                  rows={2}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={resetForm} className="px-4 py-2 border rounded hover:bg-gray-50">取消</button>
              <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">儲存</button>
            </div>
          </div>
        </div>
      )}

      {currentProject && (
        <>
          {/* 計畫摘要 */}
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div><span className="text-gray-600">計畫：</span><span className="font-medium">{currentProject.project_name}</span></div>
              <div><span className="text-gray-600">核定金額：</span><span className="font-medium text-blue-600">{currentProject.approved_amount?.toLocaleString()} 元</span></div>
              <div><span className="text-gray-600">預算合計：</span><span className="font-medium text-green-600">{grandTotal.toLocaleString()} 元</span></div>
              <div><span className="text-gray-600">餘額：</span><span className={`font-medium ${(currentProject.approved_amount || 0) - grandTotal >= 0 ? 'text-green-600' : 'text-red-600'}`}>{((currentProject.approved_amount || 0) - grandTotal).toLocaleString()} 元</span></div>
            </div>
          </div>

          {/* 預算表格 - Excel 風格 */}
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full border-collapse" style={{ minWidth: '800px' }}>
              <thead>
                <tr className="bg-gray-100 border-b-2 border-gray-300">
                  <th className="border border-gray-300 px-3 py-2 text-left w-24">分類</th>
                  <th className="border border-gray-300 px-3 py-2 text-left">工作事項</th>
                  <th className="border border-gray-300 px-3 py-2 text-center w-16">數量</th>
                  <th className="border border-gray-300 px-3 py-2 text-center w-16">單位</th>
                  <th className="border border-gray-300 px-3 py-2 text-right w-24">單價</th>
                  <th className="border border-gray-300 px-3 py-2 text-right w-28">預算金額</th>
                  <th className="border border-gray-300 px-3 py-2 text-right w-28">已執行</th>
                  <th className="border border-gray-300 px-3 py-2 text-center w-24">執行率</th>
                  <th className="border border-gray-300 px-3 py-2 text-left">說明</th>
                  <th className="border border-gray-300 px-3 py-2 text-center w-20">操作</th>
                </tr>
              </thead>
              <tbody>
                {CATEGORIES.map(category => {
                  const items = budgetItems.filter(i => i.category === category);
                  const subtotal = getSubtotal(category);
                  
                  return (
                    <React.Fragment key={category}>
                      {items.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-gray-50">
                          {idx === 0 && (
                            <td className="border border-gray-300 px-3 py-2 bg-gray-50 font-medium" rowSpan={items.length || 1}>
                              {category}
                            </td>
                          )}
                          <td className="border border-gray-300 px-3 py-2">{item.item_name}</td>
                          <td className="border border-gray-300 px-3 py-2 text-center">{item.quantity}</td>
                          <td className="border border-gray-300 px-3 py-2 text-center">{item.unit}</td>
                          <td className="border border-gray-300 px-3 py-2 text-right">{item.unit_price.toLocaleString()}</td>
                          <td className="border border-gray-300 px-3 py-2 text-right font-medium">{item.total_price.toLocaleString()}</td>
                          <td className="border border-gray-300 px-3 py-2 text-right text-blue-600">{(item.spent_amount || 0).toLocaleString()}</td>
                          <td className="border border-gray-300 px-3 py-2 text-center">
                            {(() => {
                              const rate = item.total_price > 0 ? Math.round((item.spent_amount || 0) / item.total_price * 100) : 0;
                              return (
                                <div className="flex items-center gap-1">
                                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                                    <div className={`h-2 rounded-full ${rate > 100 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${Math.min(rate, 100)}%` }} />
                                  </div>
                                  <span className={`text-xs font-medium ${rate > 100 ? 'text-red-600' : 'text-green-600'}`}>{rate}%</span>
                                </div>
                              );
                            })()}
                          </td>
                          <td className="border border-gray-300 px-3 py-2 text-gray-600 text-sm">{item.description}</td>
                          <td className="border border-gray-300 px-3 py-2 text-center">
                            <button onClick={() => handleEdit(item)} className="text-blue-600 hover:underline mr-2">編輯</button>
                            <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:underline">刪除</button>
                          </td>
                        </tr>
                      ))}
                      {items.length === 0 && (
                        <tr>
                          <td className="border border-gray-300 px-3 py-2 bg-gray-50 font-medium">{category}</td>
                          <td className="border border-gray-300 px-3 py-2 text-gray-400 italic" colSpan={9}>尚無項目</td>
                        </tr>
                      )}
                      {/* 小計 */}
                      <tr className="bg-yellow-50">
                        <td className="border border-gray-300 px-3 py-2 text-right font-medium" colSpan={5}>{category} 小計</td>
                        <td className="border border-gray-300 px-3 py-2 text-right font-bold text-blue-600">{subtotal.toLocaleString()}</td>
                        <td className="border border-gray-300 px-3 py-2 text-right font-bold text-blue-600">{items.reduce((s, i) => s + (i.spent_amount || 0), 0).toLocaleString()}</td>
                        <td className="border border-gray-300 px-3 py-2" colSpan={3}></td>
                      </tr>
                    </React.Fragment>
                  );
                })}
                {/* 總計 */}
                <tr className="bg-blue-100 font-bold">
                  <td className="border border-gray-300 px-3 py-2 text-right" colSpan={5}>總 計</td>
                  <td className="border border-gray-300 px-3 py-2 text-right text-lg text-blue-700">{grandTotal.toLocaleString()}</td>
                  <td className="border border-gray-300 px-3 py-2 text-right text-lg text-blue-700">{budgetItems.reduce((s, i) => s + (i.spent_amount || 0), 0).toLocaleString()}</td>
                  <td className="border border-gray-300 px-3 py-2 text-center">
                    {(() => {
                      const totalSpent = budgetItems.reduce((s, i) => s + (i.spent_amount || 0), 0);
                      const rate = grandTotal > 0 ? Math.round(totalSpent / grandTotal * 100) : 0;
                      return <span className={`${rate > 100 ? 'text-red-600' : 'text-green-600'}`}>{rate}%</span>;
                    })()}
                  </td>
                  <td className="border border-gray-300 px-3 py-2" colSpan={2}></td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
