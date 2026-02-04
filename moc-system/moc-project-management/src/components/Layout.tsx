import { Link, useLocation, Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export default function Layout() {
  const { user, profile, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>載入中...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const navItems = [
    { path: '/', label: '儀表板' },
    { path: '/projects', label: '計畫資料' },
    { path: '/monthly-reports', label: '月報填報' },
    { path: '/payments', label: '撥付進度' },
    { path: '/coaching-logs', label: '輔導紀錄' },
    { path: '/budget', label: '預算表格' },
    { path: '/budget-report', label: '執行報表' },
    { path: '/summary', label: '彙總報表' },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <h1 className="text-lg font-bold text-gray-800">文化部計畫專案管理系統</h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">
              {profile?.name || user.email}
              <span className="ml-2 px-2 py-0.5 bg-gray-200 rounded text-xs">
                {profile?.role === 'admin' ? '管理員' : profile?.role === 'manager' ? '管理者' : '外部用戶'}
              </span>
            </span>
            <button
              onClick={signOut}
              className="text-sm text-gray-600 hover:text-gray-800"
            >
              登出
            </button>
          </div>
        </div>
        <nav className="max-w-7xl mx-auto px-4 py-2 flex space-x-4 border-t">
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`px-3 py-1 rounded text-sm ${
                location.pathname === item.path
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="max-w-7xl mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
