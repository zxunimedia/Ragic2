import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Projects from '@/pages/Projects';
import MonthlyReports from '@/pages/MonthlyReports';
import Payments from '@/pages/Payments';
import CoachingLogs from '@/pages/CoachingLogs';
import Summary from '@/pages/Summary';
import BudgetTable from '@/pages/BudgetTable';
import BudgetReport from '@/pages/BudgetReport';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="projects" element={<Projects />} />
            <Route path="monthly-reports" element={<MonthlyReports />} />
            <Route path="payments" element={<Payments />} />
            <Route path="coaching-logs" element={<CoachingLogs />} />
            <Route path="summary" element={<Summary />} />
            <Route path="budget" element={<BudgetTable />} />
            <Route path="budget-report" element={<BudgetReport />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
