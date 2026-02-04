import { useEffect, useState } from 'react';
import { supabase, Project, ProjectPayment } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

const PAYMENT_PHASES = ['第一期', '第二期', '第三期', '第四期'];

const STATUS_OPTIONS = [
  { value: '', label: '—' },
  { value: '已收件', label: '已收件' },
  { value: '審核中', label: '審核中' },
  { value: '已退回', label: '已退回' },
  { value: '待補件', label: '待補件' },
  { value: '已完成', label: '已完成' },
];

const PHASE_DOCS: Record<string, { key: string; label: string }[]> = {
  '第一期': [
    { key: 'doc_contract_confirmed', label: '補助契約書' },
    { key: 'doc_pledge_confirmed', label: '切結書' },
    { key: 'doc_receipt_confirmed', label: '第一期款收據' },
  ],
  '第二期': [
    { key: 'doc_revision_table', label: '修正對照表' },
    { key: 'doc_revised_plan', label: '修正計畫書' },
    { key: 'doc_self_check', label: '自行檢核表' },
    { key: 'doc_receipt_2', label: '第二期款收據' },
  ],
  '第三期': [
    { key: 'doc_midterm_report', label: '期中成果報告書' },
    { key: 'doc_expense_1_2', label: '第一期與第二期款經費明細表' },
    { key: 'doc_receipt_3', label: '第三期款收據' },
  ],
  '第四期': [
    { key: 'doc_final_report', label: '全案期末成果報告書' },
    { key: 'doc_total_expense', label: '全案執行經費明細表' },
    { key: 'doc_expense_3_4', label: '第三期與第四期款經費明細表' },
    { key: 'doc_receipt_4', label: '第四期款收據' },
  ],
};

export default function Payments() {
  const { profile } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [payments, setPayments] = useState<Record<string, ProjectPayment[]>>({});
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<string>('');

  useEffect(() => {
    loadData();
  }, [profile]);

  async function loadData() {
    let projectQuery = supabase.from('projects').select('*');
    if (profile?.role === 'external') {
      projectQuery = projectQuery.eq('assigned_user_id', profile.user_id);
    }
    const { data: projectsData } = await projectQuery;
    setProjects(projectsData || []);

    const paymentMap: Record<string, ProjectPayment[]> = {};
    for (const p of projectsData || []) {
      const { data: pData } = await supabase
        .from('project_payments')
        .select('*')
        .eq('project_id', p.id)
        .order('payment_phase');
      paymentMap[p.id] = pData || [];
    }
    setPayments(paymentMap);

    if (projectsData && projectsData.length > 0 && !selectedProject) {
      setSelectedProject(projectsData[0].id);
    }
    setLoading(false);
  }

  async function handleSavePayment(phase: string, field: string, value: any) {
    const existing = payments[selectedProject]?.find(p => p.payment_phase === phase);
    
    setPayments(prev => {
      const updated = { ...prev };
      const phasePayments = [...(updated[selectedProject] || [])];
      const existingIndex = phasePayments.findIndex(p => p.payment_phase === phase);
      
      if (existingIndex >= 0) {
        phasePayments[existingIndex] = { ...phasePayments[existingIndex], [field]: value };
      } else {
        phasePayments.push({
          id: '',
          project_id: selectedProject,
          payment_phase: phase,
          [field]: value,
          created_at: ''
        } as ProjectPayment);
      }
      updated[selectedProject] = phasePayments;
      return updated;
    });

    if (existing && existing.id) {
      await supabase
        .from('project_payments')
        .update({ [field]: value })
        .eq('id', existing.id);
    } else {
      const { data } = await supabase
        .from('project_payments')
        .insert({
          project_id: selectedProject,
          payment_phase: phase,
          [field]: value
        })
        .select()
        .single();
      
      if (data) {
        setPayments(prev => {
          const updated = { ...prev };
          const phasePayments = [...(updated[selectedProject] || [])];
          const idx = phasePayments.findIndex(p => p.payment_phase === phase);
          if (idx >= 0) {
            phasePayments[idx] = data;
          }
          updated[selectedProject] = phasePayments;
          return updated;
        });
      }
    }
  }

  const currentProject = projects.find(p => p.id === selectedProject);
  const currentPayments = payments[selectedProject] || [];

  function getPaymentData(phase: string): ProjectPayment {
    return currentPayments.find(p => p.payment_phase === phase) || {
      id: '',
      project_id: '',
      payment_phase: phase,
      doc_contract_confirmed: false,
      doc_pledge_confirmed: false,
      doc_receipt_confirmed: false,
      doc_revision_table: false,
      doc_revised_plan: false,
      doc_self_check: false,
      doc_receipt_2: false,
      doc_midterm_report: false,
      doc_expense_1_2: false,
      doc_receipt_3: false,
      doc_final_report: false,
      doc_total_expense: false,
      doc_expense_3_4: false,
      doc_receipt_4: false,
      document_sent_date: '',
      received_date: '',
      status: '',
      notes: '',
      created_at: ''
    };
  }

  if (loading) return <div className="p-6">載入中...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">補助款撥付進度</h1>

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

      {currentProject && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-yellow-100">
              <tr>
                <th className="px-4 py-3 text-left font-semibold" colSpan={6}>補助款撥付進度</th>
              </tr>
              <tr className="bg-gray-50">
                <th className="px-4 py-2 text-left w-24">撥款期數</th>
                <th className="px-4 py-2 text-left">檢核文件確認</th>
                <th className="px-4 py-2 text-left w-32">狀態</th>
                <th className="px-4 py-2 text-left w-40">公文寄出日期</th>
                <th className="px-4 py-2 text-left w-40">入帳日期</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {PAYMENT_PHASES.map(phase => {
                const data = getPaymentData(phase);
                const docs = PHASE_DOCS[phase] || [];
                const showNotes = data.status === '已退回' || data.status === '待補件';
                
                return (
                  <tr key={phase} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium align-top">{phase}</td>
                    <td className="px-4 py-3">
                      <div className="space-y-2">
                        {docs.map(doc => (
                          <div key={doc.key} className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={!!(data as any)[doc.key]}
                              onChange={e => handleSavePayment(phase, doc.key, e.target.checked)}
                              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                            />
                            <span className="text-sm flex-1">{doc.label}</span>
                            <select
                              value={(data as any)[`${doc.key}_status`] || ''}
                              onChange={e => handleSavePayment(phase, `${doc.key}_status`, e.target.value)}
                              className="px-2 py-0.5 border border-gray-300 rounded text-xs w-20"
                            >
                              {STATUS_OPTIONS.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="space-y-2">
                        <select
                          value={data.status || ''}
                          onChange={e => handleSavePayment(phase, 'status', e.target.value)}
                          className={`w-full px-2 py-1 border border-gray-300 rounded text-sm ${
                            data.status === '已退回' ? 'bg-red-50 text-red-700' :
                            data.status === '待補件' ? 'bg-yellow-50 text-yellow-700' :
                            data.status === '已完成' ? 'bg-green-50 text-green-700' : ''
                          }`}
                        >
                          {STATUS_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                        {showNotes && (
                          <textarea
                            value={data.notes || ''}
                            onChange={e => handleSavePayment(phase, 'notes', e.target.value)}
                            placeholder={data.status === '已退回' ? '退件原因...' : '需補件項目...'}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                            rows={2}
                          />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <input
                        type="date"
                        value={data.document_sent_date || ''}
                        onChange={e => handleSavePayment(phase, 'document_sent_date', e.target.value || null)}
                        className="px-2 py-1 border border-gray-300 rounded"
                      />
                    </td>
                    <td className="px-4 py-3 align-top">
                      <input
                        type="date"
                        value={data.received_date || ''}
                        onChange={e => handleSavePayment(phase, 'received_date', e.target.value || null)}
                        className="px-2 py-1 border border-gray-300 rounded"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
