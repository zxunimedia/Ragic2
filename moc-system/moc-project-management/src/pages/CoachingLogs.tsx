import { useEffect, useState } from 'react';
import { supabase, Project, CoachingLog } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

const VISIT_METHODS = ['現地', '電話', '視訊', '其他'];

export default function CoachingLogs() {
  const { profile } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [logs, setLogs] = useState<CoachingLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [editingLog, setEditingLog] = useState<CoachingLog | null>(null);
  const [formData, setFormData] = useState<Partial<CoachingLog>>({});
  const [uploading, setUploading] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string>('');

  useEffect(() => {
    loadData();
  }, [profile]);

  useEffect(() => {
    if (selectedProject) {
      loadLogs();
    }
  }, [selectedProject]);

  async function loadData() {
    let projectQuery = supabase.from('projects').select('*');
    if (profile?.role === 'external') {
      projectQuery = projectQuery.eq('assigned_user_id', profile.user_id);
    }
    const { data: projectsData } = await projectQuery;
    setProjects(projectsData || []);

    if (projectsData && projectsData.length > 0 && !selectedProject) {
      setSelectedProject(projectsData[0].id);
    }
    setLoading(false);
  }

  async function loadLogs() {
    const { data } = await supabase
      .from('coaching_logs')
      .select('*')
      .eq('project_id', selectedProject)
      .order('seq_no');
    setLogs(data || []);
  }

  async function handlePhotoUpload(file: File) {
    if (!file) return;
    
    setUploading(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `${selectedProject}/${fileName}`;

    const { error } = await supabase.storage
      .from('coaching-photos')
      .upload(filePath, file);

    if (error) {
      alert('上傳失敗：' + error.message);
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage
      .from('coaching-photos')
      .getPublicUrl(filePath);

    setFormData({ ...formData, photos_url: urlData.publicUrl });
    setPhotoPreview(urlData.publicUrl);
    setUploading(false);
  }

  async function handleSave() {
    const nextSeqNo = logs.length > 0 ? Math.max(...logs.map(l => l.seq_no || 0)) + 1 : 1;
    const now = new Date().toISOString();
    
    const saveData = {
      ...formData,
      modified_by: profile?.user_id,
      modified_by_name: profile?.name || profile?.email,
      modified_at: now,
    };
    
    if (editingLog) {
      await supabase.from('coaching_logs').update(saveData).eq('id', editingLog.id);
    } else {
      await supabase.from('coaching_logs').insert({
        ...saveData,
        project_id: selectedProject,
        seq_no: nextSeqNo
      });
    }
    setShowForm(false);
    setEditingLog(null);
    setFormData({});
    setPhotoPreview('');
    loadLogs();
  }

  async function handleDelete(id: string) {
    if (confirm('確定刪除此輔導紀錄？')) {
      await supabase.from('coaching_logs').delete().eq('id', id);
      loadLogs();
    }
  }

  function formatAttendees(log: CoachingLog) {
    const attendees: string[] = [];
    if (log.attendee_advisor) attendees.push('輔導委員');
    if (log.attendee_manager) attendees.push('主責人員');
    if (log.attendee_representative) attendees.push('計畫代表人');
    if (log.attendee_other && log.attendee_other_desc) attendees.push(log.attendee_other_desc);
    else if (log.attendee_other) attendees.push('其他人員');
    return attendees.join('、');
  }

  function formatVisitMethod(log: CoachingLog) {
    if (log.visit_method === '其他' && log.visit_method_other) {
      return `其他(${log.visit_method_other})`;
    }
    return log.visit_method;
  }

  function formatDateTime(dateStr: string) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  }

  if (loading) return <div className="p-6">載入中...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">輔導紀錄表</h1>
        {profile?.role !== 'external' && selectedProject && (
          <button
            onClick={() => {
              setEditingLog(null);
              setFormData({});
              setPhotoPreview('');
              setShowForm(true);
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            新增紀錄
          </button>
        )}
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

      {/* 輔導紀錄表 */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-3 py-2 text-left font-semibold" colSpan={7}>輔導紀錄</th>
            </tr>
            <tr className="bg-gray-50">
              <th className="px-3 py-2 text-center w-16">序號</th>
              <th className="px-3 py-2 text-left w-24">訪視方式</th>
              <th className="px-3 py-2 text-center w-28">日期</th>
              <th className="px-3 py-2 text-left">出席人員</th>
              <th className="px-3 py-2 text-left">訪視重點</th>
              <th className="px-3 py-2 text-center w-32">最後修改</th>
              <th className="px-3 py-2 text-center w-20">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {logs.map((log, index) => (
              <tr key={log.id} className="hover:bg-gray-50">
                <td className="px-3 py-2 text-center">{index + 1}</td>
                <td className="px-3 py-2">{formatVisitMethod(log)}</td>
                <td className="px-3 py-2 text-center">{log.visit_date}</td>
                <td className="px-3 py-2">{formatAttendees(log)}</td>
                <td className="px-3 py-2 max-w-xs truncate">{log.focus_points}</td>
                <td className="px-3 py-2 text-center text-xs text-gray-500">
                  {log.modified_by_name && (
                    <div>
                      <div>{log.modified_by_name}</div>
                      <div>{formatDateTime(log.modified_at)}</div>
                    </div>
                  )}
                </td>
                <td className="px-3 py-2 text-center">
                  {profile?.role !== 'external' && (
                    <div className="space-x-1">
                      <button
                        onClick={() => {
                          setEditingLog(log);
                          setFormData(log);
                          setPhotoPreview(log.photos_url || '');
                          setShowForm(true);
                        }}
                        className="text-blue-600 hover:underline"
                      >
                        編輯
                      </button>
                      <button
                        onClick={() => handleDelete(log.id)}
                        className="text-red-600 hover:underline"
                      >
                        刪除
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-gray-500">
                  尚無輔導紀錄
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 表單 Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{editingLog ? '編輯輔導紀錄' : '新增輔導紀錄'}</h2>
            <div className="space-y-4">
              {/* 訪視方式 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">訪視方式</label>
                <div className="flex flex-wrap gap-3">
                  {VISIT_METHODS.map(method => (
                    <label key={method} className="flex items-center">
                      <input
                        type="radio"
                        name="visit_method"
                        checked={formData.visit_method === method}
                        onChange={() => setFormData({ ...formData, visit_method: method })}
                        className="mr-1"
                      />
                      {method}
                    </label>
                  ))}
                </div>
                {formData.visit_method === '其他' && (
                  <input
                    type="text"
                    placeholder="請說明"
                    value={formData.visit_method_other || ''}
                    onChange={e => setFormData({ ...formData, visit_method_other: e.target.value })}
                    className="mt-2 w-full px-3 py-2 border border-gray-300 rounded"
                  />
                )}
              </div>

              {/* 日期 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">日期</label>
                <input
                  type="date"
                  value={formData.visit_date || ''}
                  onChange={e => setFormData({ ...formData, visit_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                />
              </div>

              {/* 出席人員 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">出席人員（可複選）</label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.attendee_advisor || false}
                      onChange={e => setFormData({ ...formData, attendee_advisor: e.target.checked })}
                      className="mr-2"
                    />
                    輔導委員
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.attendee_manager || false}
                      onChange={e => setFormData({ ...formData, attendee_manager: e.target.checked })}
                      className="mr-2"
                    />
                    主責人員
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.attendee_representative || false}
                      onChange={e => setFormData({ ...formData, attendee_representative: e.target.checked })}
                      className="mr-2"
                    />
                    計畫代表人
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.attendee_other || false}
                      onChange={e => setFormData({ ...formData, attendee_other: e.target.checked })}
                      className="mr-2"
                    />
                    其他人員
                  </label>
                  {formData.attendee_other && (
                    <input
                      type="text"
                      placeholder="請填寫其他人員姓名"
                      value={formData.attendee_other_desc || ''}
                      onChange={e => setFormData({ ...formData, attendee_other_desc: e.target.value })}
                      className="ml-6 w-64 px-3 py-2 border border-gray-300 rounded"
                    />
                  )}
                </div>
              </div>

              {/* 訪視重點 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">訪視重點</label>
                <textarea
                  value={formData.focus_points || ''}
                  onChange={e => setFormData({ ...formData, focus_points: e.target.value })}
                  placeholder="請輸入訪視重點內容"
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  rows={4}
                />
              </div>

              {/* 訪視照片上傳 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">訪視照片</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                  {photoPreview ? (
                    <div className="relative">
                      <img 
                        src={photoPreview} 
                        alt="訪視照片" 
                        className="max-h-48 mx-auto rounded"
                      />
                      <button
                        onClick={() => {
                          setPhotoPreview('');
                          setFormData({ ...formData, photos_url: '' });
                        }}
                        className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <div className="text-center">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) handlePhotoUpload(file);
                        }}
                        className="hidden"
                        id="photo-upload"
                      />
                      <label
                        htmlFor="photo-upload"
                        className="cursor-pointer inline-flex items-center px-4 py-2 bg-gray-100 border border-gray-300 rounded hover:bg-gray-200"
                      >
                        {uploading ? '上傳中...' : '選擇圖片'}
                      </label>
                      <p className="text-sm text-gray-500 mt-2">支援 JPG、PNG 格式，最大 10MB</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-2 mt-6">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 border rounded hover:bg-gray-50">取消</button>
              <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">儲存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
