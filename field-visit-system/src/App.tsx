import { useState, useEffect, useRef } from 'react';
import { supabase, uploadFile } from './lib/supabase';
import type { Employee, FieldVisitRecord, InspectionDetail, StaffMember, Warehouse } from './types';
import { WarehousesPage, AllocationsPage, StockTakesPage, AdjustmentsPage, WarehouseSelect, PurchaseOrdersPage, SalesOrdersPage, ReturnOrdersPage, ProductsPage, InventoryPage, BOMPage, LabelsPage, LabelImportsPage, PackagingRecordsPage, LabelTemplatesPage, AccountsReceivablePage, AccountsPayablePage, AccountingSubjectsPage, PaymentMethodsPage, PaymentMethodSelect, MembersPage, CurrenciesPage, AdjustmentReasonsPage, InvoiceSettingsPage, InvoicesPage, IncomeExpensePage, QuotationsPage } from './components/InventoryModule';
import { EventsPage, RegistrationsPage, ReceiptsPage, ReceiptSettingsPage, RegistrantPage } from './components/RegistrationModule';
import { EquipmentPage, DocumentsPage, VehicleMaintenanceRecordsPage, EquipmentMaintenanceRecordsPage } from './components/GeneralAffairsPages';
import { OrganicLabelImportsPage, OrganicLabelUsagePage, OrganicLabelInventoryPage, OrganicLabelScrapPage } from './components/OrganicLabelModule';
import { DocumentManagementPage } from './components/DocumentManagementModule';
import { ComplaintRecordsPage, RecallRecordsPage, CorrectiveActionRecordsPage } from './components/QualityManagementModule';
import { PersonnelHygieneRecordsPage, TempHumidityRecordsPage, PestControlRecordsPage } from './components/HygieneManagementModule';
import { ExpenseApplicationPage, ExpenseReviewPage, ExpenseCategoriesPage } from './components/ExpenseManagementModule';
import { FarmersPage, LandsOBBOPage } from './components/FriendlyFarmingModule';
import { FinancialDashboard, AccountingVouchersPage, JournalBooksPage } from './components/AccountingModule';
import { BOMMasterPage, BOMCalculatorPage, BOMProcessingPage } from './components/BOMModule';
import { WorkOrderPage, ProductLabelPage } from './components/WorkOrderModule';
import { FieldVisitFormPage } from './components/FieldVisitModule';
import type { User } from '@supabase/supabase-js';
import * as XLSX from 'xlsx';
import { loadChineseFont, createPDFWithChinese, createLandscapePDFWithChinese } from './lib/pdfHelper';

const CERTIFICATE_TYPES = ['友善耕作', '有機轉型', '有機'];
const VISIT_PURPOSES = ['初次訪視', '定期追查', '不定期抽查', '有機首次驗證', '有機重評'];
const MOTIVATIONS = ['補助', '環境永續', '收入改善', '其他'];
const INSPECTION_CATEGORIES = ['環境', '資材', '機具', '單據', '檢測', '其他'];
const RESULTS = ['合格', '待改善', '不合格'];

interface ProductCategory {
  id?: string;
  code: string;
  name: string;
  notes: string;
  employee_discount: number;
  tax_exempt: boolean;
  market_price_input: boolean;
  store_cost_percent: number;
  level: number;
  sort_order: number;
}

interface Customer {
  id?: string;
  customer_id: string;
  short_name: string;
  full_name: string;
  owner: string;
  invoice_title: string;
  contact_person: string;
  title: string;
  tax_id: string;
  postal_code: string;
  company_address: string;
  shipping_address: string;
  invoice_address: string;
  phone: string;
  phone2: string;
  fax: string;
  mobile: string;
  email: string;
  website: string;
  notes: string;
  last_transaction_date: string;
  accounts_receivable: number;
  closing_date: string;
  price_level: string;
  sales_rep: string;
  tax_type: string;
  payment_method: string;
  customer_type: string;
  credit_limit: number;
  status: string;
  region: string;
}

interface Supplier {
  id?: string;
  code: string;
  short_name: string;
  full_name: string;
  owner: string;
  contact_person: string;
  title: string;
  tax_id: string;
  postal_code: string;
  invoice_title: string;
  address: string;
  factory_address1: string;
  factory_address2: string;
  phone: string;
  phone2: string;
  fax: string;
  mobile: string;
  email: string;
  website: string;
  notes: string;
  sales_rep: string;
  tax_type: string;
  payment_method: string;
  supplier_type: string;
  accounts_payable: number;
  prepaid_amount: number;
  closing_date: string;
  status: string;
}

// Login Component
function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setError('Registration successful! Please check your email.');
        setIsSignUp(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onLogin();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <img src="/logo.png" alt="Logo" className="h-20 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-gray-800">社團法人台灣原住民族學院促進會</h1>
          <h2 className="text-emerald-700 mt-2">田間訪視紀錄管理系統</h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">電子郵件</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              className="w-full border rounded-lg px-4 py-3" required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">密碼</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              className="w-full border rounded-lg px-4 py-3" required minLength={6} />
          </div>
          {error && <p className={`text-sm ${error.includes('successful') ? 'text-green-600' : 'text-red-600'}`}>{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 disabled:opacity-50">
            {loading ? '處理中...' : isSignUp ? '註冊' : '登入'}
          </button>
          <p className="text-center text-sm text-gray-600">
            {isSignUp ? '已有帳號？' : '還沒有帳號？'}
            <button type="button" onClick={() => setIsSignUp(!isSignUp)} className="text-emerald-600 ml-1 hover:underline">
              {isSignUp ? '登入' : '註冊'}
            </button>
          </p>
          <div className="mt-4 pt-4 border-t text-center">
            <a href="?registrant=1" className="text-blue-600 hover:underline text-sm">
              我是報名者，點此登入查詢報名資料
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}

// Sidebar Component
function Sidebar({ currentPage, setCurrentPage }: { currentPage: string; setCurrentPage: (p: string) => void }) {
  const [inventoryOpen, setInventoryOpen] = useState(true);
  const [tradingOpen, setTradingOpen] = useState(true);
  const [basicOpen, setBasicOpen] = useState(true);
  
  const mainMenuItems = [
    { id: 'visits', label: '田間訪視', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
    { id: 'lands', label: '土地管理', icon: 'M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7' },
    { id: 'contacts', label: '聯絡人', icon: 'M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z' },

    { id: 'categories', label: '產品類別', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
    { id: 'customers', label: '客戶主檔', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },
    { id: 'suppliers', label: '供應商主檔', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
    { id: 'employees', label: '員工主檔', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
  ];

  const inventoryItems = [
    { id: 'warehouses', label: '倉庫主檔' },
    { id: 'inventory', label: '庫存查詢' },
    { id: 'allocations', label: '調撥作業' },
    { id: 'stocktakes', label: '盤點作業' },
    { id: 'adjustments', label: '調整作業' },
    { id: 'adjustment-reasons', label: '調整原因表' },
  ];

  const tradingItems = [
    { id: 'quotations', label: '報價單' },
    { id: 'purchases', label: '進貨單' },
    { id: 'sales', label: '銷貨單' },
    { id: 'returns', label: '退貨單' },
  ];

  const basicItems = [
    { id: 'products', label: '產品主檔' },
    { id: 'members', label: '會員主檔' },
  ];

  const labelingItems = [
    { id: 'packaging-records', label: '分裝紀錄表' },
    { id: 'labels', label: '標籤管理' },
    { id: 'label-imports', label: '標籤匯入' },
    { id: 'label-templates', label: '標籤樣式' },
  ];

  const financeItems = [
    { id: 'income-expense', label: '收支登錄' },
    { id: 'accounts-receivable', label: '應收帳款表' },
    { id: 'accounts-payable', label: '應付帳款表' },
    { id: 'accounting-subjects', label: '會計科目表' },
    { id: 'payment-methods', label: '收付款方式表' },
    { id: 'currencies', label: '幣別匯率表' },
    { id: 'invoice-settings', label: '電子發票設定' },
    { id: 'invoices', label: '發票記錄' },
  ];

  const registrationItems = [
    { id: 'events', label: '活動管理' },
    { id: 'registrations', label: '報名名單' },
  ];

  const receiptItems = [
    { id: 'receipts', label: '開立收據' },
    { id: 'receipt-settings', label: '收據設定' },
  ];

  const generalAffairsItems = [
    { id: 'vehicles', label: '車輛管理' },
    { id: 'vehicle-maintenance', label: '車輛維護記錄' },
    { id: 'equipment', label: '設備物品與文件管理' },
    { id: 'equipment-maintenance', label: '設備維護記錄' },
  ];

  const organicLabelItems = [
    { id: 'organic-label-imports', label: '標章進貨管理' },
    { id: 'organic-label-inventory', label: '標章庫存調撥' },
    { id: 'organic-label-usage', label: '標章使用記錄' },
    { id: 'organic-label-scrap', label: '標章報廢記錄' },
  ];

  const documentItems = [
    { id: 'document-management', label: '收發文登記' },
  ];

  const qualityItems = [
    { id: 'customer-complaints', label: '客訴抱怨處理' },
    { id: 'product-recalls', label: '產品召回處理' },
    { id: 'corrective-actions', label: '矯正措施處理' },
  ];

  const hygieneItems = [
    { id: 'personnel-hygiene', label: '人員衛生記錄' },
    { id: 'temp-humidity', label: '溫濕度檢查記錄' },
    { id: 'pest-control', label: '虫鼠害防治記錄' },
  ];

  const expenseItems = [
    { id: 'expense-application', label: '費用申請' },
    { id: 'expense-review', label: '費用審核' },
    { id: 'expense-categories', label: '類別管理' },
  ];

  const friendlyFarmingItems = [
    { id: 'farmers', label: '土地耕作者' },
    { id: 'lands-obbo', label: '土地管理' },
  ];

  const financialItems = [
    { id: 'financial-dashboard', label: '财务仪表板' },
    { id: 'accounting-vouchers', label: '会计凭证' },
    { id: 'journal-books', label: '日记账' },
  ];

  const bomItems = [
    { id: 'bom-master', label: 'BOM主档' },
    { id: 'bom-calculator', label: 'BOM展开' },
    { id: 'bom-processing', label: '加工中单据' },
  ];

  const workOrderItems = [
    { id: 'work-orders', label: '工单管理' },
    { id: 'product-labels', label: '产品标签列印' },
  ];

  const fieldVisitFormItems = [
    { id: 'field-visit-form', label: '田间访视表单' },
  ];

  const isInventoryPage = inventoryItems.some(i => i.id === currentPage);
  const isTradingPage = tradingItems.some(i => i.id === currentPage);
  const isBasicPage = basicItems.some(i => i.id === currentPage);
  const isLabelingPage = labelingItems.some(i => i.id === currentPage);
  const isFinancePage = financeItems.some(i => i.id === currentPage);
  const isRegistrationPage = registrationItems.some(i => i.id === currentPage);
  const isReceiptPage = receiptItems.some(i => i.id === currentPage);
  const isGeneralAffairsPage = generalAffairsItems.some(i => i.id === currentPage);
  const isOrganicLabelPage = organicLabelItems.some(i => i.id === currentPage);
  const isDocumentPage = documentItems.some(i => i.id === currentPage);
  const isQualityPage = qualityItems.some(i => i.id === currentPage);
  const isHygienePage = hygieneItems.some(i => i.id === currentPage);
  const isExpensePage = expenseItems.some(i => i.id === currentPage);
  const isFriendlyFarmingPage = friendlyFarmingItems.some(i => i.id === currentPage);
  const isFinancialPage = financialItems.some(i => i.id === currentPage);
  const isBomPage = bomItems.some(i => i.id === currentPage);
  const isWorkOrderPage = workOrderItems.some(i => i.id === currentPage);
  const isFieldVisitFormPage = fieldVisitFormItems.some(i => i.id === currentPage);
  const [financeOpen, setFinanceOpen] = useState(true);
  const [generalAffairsOpen, setGeneralAffairsOpen] = useState(true);
  const [labelingOpen, setLabelingOpen] = useState(true);
  const [registrationOpen, setRegistrationOpen] = useState(true);
  const [receiptOpen, setReceiptOpen] = useState(true);
  const [organicLabelOpen, setOrganicLabelOpen] = useState(true);
  const [documentOpen, setDocumentOpen] = useState(true);
  const [qualityOpen, setQualityOpen] = useState(true);
  const [hygieneOpen, setHygieneOpen] = useState(true);
  const [expenseOpen, setExpenseOpen] = useState(true);
  const [friendlyFarmingOpen, setFriendlyFarmingOpen] = useState(true);
  const [financialOpen, setFinancialOpen] = useState(true);
  const [bomOpen, setBomOpen] = useState(true);
  const [workOrderOpen, setWorkOrderOpen] = useState(true);
  const [fieldVisitFormOpen, setFieldVisitFormOpen] = useState(true);
  const [labelWorkOrder, setLabelWorkOrder] = useState<any>(null);

  return (
    <div className="w-64 bg-emerald-800 text-white min-h-screen p-4">
      <div className="flex items-center gap-3 mb-8 pb-4 border-b border-emerald-700">
        <img src="/logo.png" alt="Logo" className="h-10" />
        <div className="text-sm"><div className="font-bold">管理系統</div></div>
      </div>
      <nav className="space-y-1">
        {mainMenuItems.map(item => (
          <button key={item.id} onClick={() => setCurrentPage(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} /></svg>
            {item.label}
          </button>
        ))}
        {/* Inventory submenu */}
        <div>
          <button onClick={() => setInventoryOpen(!inventoryOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isInventoryPage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
              庫存管理
            </div>
            <svg className={`w-4 h-4 transition-transform ${inventoryOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {inventoryOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {inventoryItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Trading submenu */}
        <div>
          <button onClick={() => setTradingOpen(!tradingOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isTradingPage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              進銷存管理
            </div>
            <svg className={`w-4 h-4 transition-transform ${tradingOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {tradingOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {tradingItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Basic data submenu */}
        <div>
          <button onClick={() => setBasicOpen(!basicOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isBasicPage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2 1 3 3 3h10c2 0 3-1 3-3V7c0-2-1-3-3-3H7C5 4 4 5 4 7z M9 4v16 M4 9h16" /></svg>
              基本資料
            </div>
            <svg className={`w-4 h-4 transition-transform ${basicOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {basicOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {basicItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Labeling submenu */}
        <div>
          <button onClick={() => setLabelingOpen(!labelingOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isLabelingPage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
              標籤與分裝
            </div>
            <svg className={`w-4 h-4 transition-transform ${labelingOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {labelingOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {labelingItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Registration submenu */}
        <div>
          <button onClick={() => setRegistrationOpen(!registrationOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isRegistrationPage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
              報名管理
            </div>
            <svg className={`w-4 h-4 transition-transform ${registrationOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {registrationOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {registrationItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Receipt submenu */}
        <div>
          <button onClick={() => setReceiptOpen(!receiptOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isReceiptPage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              收據管理
            </div>
            <svg className={`w-4 h-4 transition-transform ${receiptOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {receiptOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {receiptItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Finance submenu */}
        <div>
          <button onClick={() => setFinanceOpen(!financeOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isFinancePage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              財務與報表
            </div>
            <svg className={`w-4 h-4 transition-transform ${financeOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {financeOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {financeItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* General Affairs submenu */}
        <div>
          <button onClick={() => setGeneralAffairsOpen(!generalAffairsOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isGeneralAffairsPage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
              總務與庶務
            </div>
            <svg className={`w-4 h-4 transition-transform ${generalAffairsOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {generalAffairsOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {generalAffairsItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Document Management submenu */}
        <div>
          <button onClick={() => setDocumentOpen(!documentOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isDocumentPage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              收發文管理
            </div>
            <svg className={`w-4 h-4 transition-transform ${documentOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {documentOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {documentItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Quality Management submenu */}
        <div>
          <button onClick={() => setQualityOpen(!qualityOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isQualityPage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              品質管理
            </div>
            <svg className={`w-4 h-4 transition-transform ${qualityOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {qualityOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {qualityItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Hygiene Management submenu */}
        <div>
          <button onClick={() => setHygieneOpen(!hygieneOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isHygienePage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
              衛生管理
            </div>
            <svg className={`w-4 h-4 transition-transform ${hygieneOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {hygieneOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {hygieneItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Organic Label submenu */}
        <div>
          <button onClick={() => setOrganicLabelOpen(!organicLabelOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isOrganicLabelPage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>
              有機標章管理
            </div>
            <svg className={`w-4 h-4 transition-transform ${organicLabelOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {organicLabelOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {organicLabelItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Expense Management submenu */}
        <div>
          <button onClick={() => setExpenseOpen(!expenseOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isExpensePage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              員工報賬
            </div>
            <svg className={`w-4 h-4 transition-transform ${expenseOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {expenseOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {expenseItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Friendly Farming submenu */}
        <div>
          <button onClick={() => setFriendlyFarmingOpen(!friendlyFarmingOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isFriendlyFarmingPage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              友善耕作
            </div>
            <svg className={`w-4 h-4 transition-transform ${friendlyFarmingOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {friendlyFarmingOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {friendlyFarmingItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Financial Management submenu */}
        <div>
          <button onClick={() => setFinancialOpen(!financialOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isFinancialPage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              财务管理
            </div>
            <svg className={`w-4 h-4 transition-transform ${financialOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {financialOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {financialItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* BOM管理 */}
        <div>
          <button onClick={() => setBomOpen(!bomOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isBomPage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
              BOM管理
            </div>
            <svg className={`w-4 h-4 transition-transform ${bomOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {bomOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {bomItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* 工单管理 */}
        <div>
          <button onClick={() => setWorkOrderOpen(!workOrderOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isWorkOrderPage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              工单管理
            </div>
            <svg className={`w-4 h-4 transition-transform ${workOrderOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {workOrderOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {workOrderItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* 田间访视表单 */}
        <div>
          <button onClick={() => setFieldVisitFormOpen(!fieldVisitFormOpen)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition ${isFieldVisitFormPage ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
              田间访视表单
            </div>
            <svg className={`w-4 h-4 transition-transform ${fieldVisitFormOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          {fieldVisitFormOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {fieldVisitFormItems.map(item => (
                <button key={item.id} onClick={() => setCurrentPage(item.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${currentPage === item.id ? 'bg-emerald-700' : 'hover:bg-emerald-700/50'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}

// DB field definitions for mapping
const DB_FIELDS = [
  { key: 'code', label: '編號', required: true },
  { key: 'name', label: '類別名稱', required: true },
  { key: 'notes', label: '備註', required: false },
  { key: 'employee_discount', label: '員工折扣%', required: false },
  { key: 'tax_exempt', label: '免稅', required: false },
  { key: 'market_price_input', label: '時價輸入', required: false },
  { key: 'store_cost_percent', label: '門市進價%', required: false },
  { key: 'level', label: '階層', required: false },
  { key: 'sort_order', label: '排序', required: false },
];

// Product Categories Page
function CategoriesPage() {
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ProductCategory | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Import states
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [excelColumns, setExcelColumns] = useState<string[]>([]);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const emptyCategory: ProductCategory = {
    code: '', name: '', notes: '', employee_discount: 0, tax_exempt: false,
    market_price_input: false, store_cost_percent: 0, level: 0, sort_order: 0
  };
  const [form, setForm] = useState<ProductCategory>(emptyCategory);

  useEffect(() => { loadCategories(); }, []);

  const loadCategories = async () => {
    const { data } = await supabase.from('product_categories').select('*').order('code');
    setCategories(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) {
        await supabase.from('product_categories').update(form).eq('id', editing.id);
      } else {
        await supabase.from('product_categories').insert(form);
      }
      setShowForm(false);
      setForm(emptyCategory);
      setEditing(null);
      loadCategories();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (cat: ProductCategory) => {
    setForm(cat);
    setEditing(cat);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此類別嗎？')) return;
    await supabase.from('product_categories').delete().eq('id', id);
    loadCategories();
  };

  // Excel file upload handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target?.result;
      const workbook = XLSX.read(data, { type: 'binary' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(sheet) as Record<string, unknown>[];
      
      if (jsonData.length > 0) {
        const cols = Object.keys(jsonData[0]);
        setExcelColumns(cols);
        setExcelData(jsonData);
        
        // Auto-match columns
        const autoMapping: Record<string, string> = {};
        DB_FIELDS.forEach(field => {
          const match = cols.find(col => 
            col === field.label || col.includes(field.label) || field.label.includes(col)
          );
          if (match) autoMapping[field.key] = match;
        });
        setFieldMapping(autoMapping);
        setImportStep('mapping');
      }
    };
    reader.readAsBinaryString(file);
  };

  // Convert Excel row to DB record
  const mapRowToRecord = (row: Record<string, unknown>): Partial<ProductCategory> => {
    const record: Record<string, unknown> = {};
    DB_FIELDS.forEach(field => {
      const excelCol = fieldMapping[field.key];
      if (excelCol && row[excelCol] !== undefined) {
        let value = row[excelCol];
        // Type conversions
        if (field.key === 'employee_discount' || field.key === 'store_cost_percent') {
          value = parseFloat(String(value)) || 0;
        } else if (field.key === 'tax_exempt' || field.key === 'market_price_input') {
          value = Boolean(value);
        } else if (field.key === 'level' || field.key === 'sort_order') {
          value = parseInt(String(value)) || 0;
        } else {
          value = String(value).trim();
        }
        record[field.key] = value;
      }
    });
    return record as Partial<ProductCategory>;
  };

  // Execute import
  const executeImport = async () => {
    if (!fieldMapping.code || !fieldMapping.name) {
      alert('請至少對應「編號」和「類別名稱」欄位');
      return;
    }

    setImporting(true);
    try {
      let successCount = 0;
      for (const row of excelData) {
        const record = mapRowToRecord(row);
        if (record.code && record.name) {
          await supabase.from('product_categories').upsert(record, { onConflict: 'code' });
          successCount++;
        }
      }
      alert(`成功匯入 ${successCount} 筆類別資料`);
      resetImport();
      loadCategories();
    } catch (err) {
      alert('匯入失敗: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setImporting(false);
    }
  };

  const resetImport = () => {
    setShowImport(false);
    setImportStep('upload');
    setExcelData([]);
    setExcelColumns([]);
    setFieldMapping({});
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const previewData = excelData.slice(0, 10).map(row => mapRowToRecord(row));

  const filtered = categories.filter(c => 
    c.name.includes(search) || c.code.includes(search)
  );

  // Import Dialog
  if (showImport) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">從 Excel 匯入產品類別</h2>
            <button onClick={resetImport} className="text-gray-500 hover:text-gray-700">X</button>
          </div>

          {/* Step indicators */}
          <div className="flex items-center mb-8">
            {['upload', 'mapping', 'preview'].map((step, i) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  importStep === step ? 'bg-emerald-600 text-white' : 
                  ['upload', 'mapping', 'preview'].indexOf(importStep) > i ? 'bg-emerald-200 text-emerald-800' : 'bg-gray-200'
                }`}>{i + 1}</div>
                <span className="ml-2 mr-4 text-sm">{step === 'upload' ? '上傳檔案' : step === 'mapping' ? '欄位對應' : '預覽確認'}</span>
                {i < 2 && <div className="w-12 h-0.5 bg-gray-300 mr-4" />}
              </div>
            ))}
          </div>

          {/* Step 1: Upload */}
          {importStep === 'upload' && (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
              <input ref={fileInputRef} type="file" accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" />
              <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="text-gray-600 mb-4">選擇 Excel 檔案 (.xlsx, .xls)</p>
              <button onClick={() => fileInputRef.current?.click()}
                className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700">
                選擇檔案
              </button>
            </div>
          )}

          {/* Step 2: Mapping */}
          {importStep === 'mapping' && (
            <div>
              <p className="text-gray-600 mb-4">請將 Excel 欄位對應到資料庫欄位：</p>
              <div className="grid grid-cols-2 gap-4 mb-6">
                {DB_FIELDS.map(field => (
                  <div key={field.key} className="flex items-center gap-4">
                    <label className="w-32 text-sm font-medium">
                      {field.label} {field.required && <span className="text-red-500">*</span>}
                    </label>
                    <select value={fieldMapping[field.key] || ''} 
                      onChange={e => setFieldMapping({...fieldMapping, [field.key]: e.target.value})}
                      className="flex-1 border rounded px-3 py-2">
                      <option value="">-- 不匯入 --</option>
                      {excelColumns.map(col => <option key={col} value={col}>{col}</option>)}
                    </select>
                  </div>
                ))}
              </div>
              <div className="flex justify-between">
                <button onClick={() => setImportStep('upload')} className="px-6 py-2 border rounded hover:bg-gray-100">上一步</button>
                <button onClick={() => setImportStep('preview')} 
                  disabled={!fieldMapping.code || !fieldMapping.name}
                  className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">
                  下一步
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Preview */}
          {importStep === 'preview' && (
            <div>
              <p className="text-gray-600 mb-4">預覽資料（前10筆）：共 {excelData.length} 筆待匯入</p>
              <div className="overflow-x-auto mb-6">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      {DB_FIELDS.filter(f => fieldMapping[f.key]).map(f => (
                        <th key={f.key} className="px-3 py-2 text-left">{f.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((row, i) => (
                      <tr key={i} className="border-b">
                        {DB_FIELDS.filter(f => fieldMapping[f.key]).map(f => (
                          <td key={f.key} className="px-3 py-2">{String(row[f.key as keyof ProductCategory] ?? '')}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-between">
                <button onClick={() => setImportStep('mapping')} className="px-6 py-2 border rounded hover:bg-gray-100">上一步</button>
                <button onClick={executeImport} disabled={importing}
                  className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">
                  {importing ? '匯入中...' : `確認匯入 ${excelData.length} 筆`}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (showForm) {
    return (
      <div className="p-6">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-6">{editing ? '編輯產品類別' : '新增產品類別'}</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">編號 *</label>
              <input type="text" value={form.code} onChange={e => setForm({...form, code: e.target.value})}
                className="w-full border rounded px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">類別名稱 *</label>
              <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                className="w-full border rounded px-3 py-2" required />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">備註</label>
              <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}
                className="w-full border rounded px-3 py-2" rows={2} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">員工折扣%</label>
              <input type="number" value={form.employee_discount} onChange={e => setForm({...form, employee_discount: parseFloat(e.target.value) || 0})}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">門市進價%</label>
              <input type="number" value={form.store_cost_percent} onChange={e => setForm({...form, store_cost_percent: parseFloat(e.target.value) || 0})}
                className="w-full border rounded px-3 py-2" />
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.tax_exempt} onChange={e => setForm({...form, tax_exempt: e.target.checked})} />
                免稅
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.market_price_input} onChange={e => setForm({...form, market_price_input: e.target.checked})} />
                時價輸入
              </label>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">排序</label>
              <input type="number" value={form.sort_order} onChange={e => setForm({...form, sort_order: parseInt(e.target.value) || 0})}
                className="w-full border rounded px-3 py-2" />
            </div>
          </div>
          <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
            <button onClick={() => { setShowForm(false); setForm(emptyCategory); setEditing(null); }}
              className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
            <button onClick={handleSubmit} disabled={loading || !form.code || !form.name}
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
        <h1 className="text-2xl font-bold">產品類別管理</h1>
        <div className="flex gap-3">
          <button onClick={() => setShowImport(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            從Excel匯入
          </button>
          <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">
            + 新增類別
          </button>
        </div>
      </div>

      <div className="mb-4">
        <input type="text" placeholder="搜尋類別..." value={search} onChange={e => setSearch(e.target.value)}
          className="border rounded-lg px-4 py-2 w-64" />
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">編號</th>
              <th className="px-4 py-3 text-left">類別名稱</th>
              <th className="px-4 py-3 text-left">員工折扣%</th>
              <th className="px-4 py-3 text-left">門市進價%</th>
              <th className="px-4 py-3 text-left">免稅</th>
              <th className="px-4 py-3 text-left">時價輸入</th>
              <th className="px-4 py-3 text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(cat => (
              <tr key={cat.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">{cat.code}</td>
                <td className="px-4 py-3">{cat.name}</td>
                <td className="px-4 py-3">{cat.employee_discount}</td>
                <td className="px-4 py-3">{cat.store_cost_percent}</td>
                <td className="px-4 py-3">{cat.tax_exempt ? 'Yes' : 'No'}</td>
                <td className="px-4 py-3">{cat.market_price_input ? 'Yes' : 'No'}</td>
                <td className="px-4 py-3 text-center space-x-2">
                  <button onClick={() => handleEdit(cat)} className="text-blue-600 hover:underline">編輯</button>
                  <button onClick={() => handleDelete(cat.id!)} className="text-red-600 hover:underline">刪除</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">尚無類別資料</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Customer DB fields for mapping
const CUSTOMER_DB_FIELDS = [
  { key: 'customer_id', label: '客戶編號', required: true },
  { key: 'short_name', label: '客戶簡稱', required: false },
  { key: 'full_name', label: '客戶全稱', required: false },
  { key: 'owner', label: '負責人', required: false },
  { key: 'invoice_title', label: '發票抬頭', required: false },
  { key: 'contact_person', label: '連絡人', required: false },
  { key: 'title', label: '職稱', required: false },
  { key: 'tax_id', label: '統一編號', required: false },
  { key: 'postal_code', label: '郵遞區號', required: false },
  { key: 'company_address', label: '公司地址', required: false },
  { key: 'shipping_address', label: '送貨地址', required: false },
  { key: 'invoice_address', label: '發票地址', required: false },
  { key: 'phone', label: '電話', required: false },
  { key: 'phone2', label: '電話2', required: false },
  { key: 'fax', label: '傳真', required: false },
  { key: 'mobile', label: '行動電話', required: false },
  { key: 'email', label: 'E-Mail', required: false },
  { key: 'website', label: '網址', required: false },
  { key: 'notes', label: '備註', required: false },
  { key: 'accounts_receivable', label: '應收帳款', required: false },
  { key: 'closing_date', label: '結帳日', required: false },
  { key: 'price_level', label: '價格等級', required: false },
  { key: 'sales_rep', label: '負責業務', required: false },
  { key: 'tax_type', label: '稅別', required: false },
  { key: 'payment_method', label: '付款方式', required: false },
  { key: 'customer_type', label: '客戶類別', required: false },
  { key: 'credit_limit', label: '信用額度', required: false },
  { key: 'status', label: '暫停往來', required: false },
  { key: 'region', label: '區域', required: false },
];

// Customers Page
function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [excelColumns, setExcelColumns] = useState<string[]>([]);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const emptyCustomer: Customer = {
    customer_id: '', short_name: '', full_name: '', owner: '', invoice_title: '',
    contact_person: '', title: '', tax_id: '', postal_code: '', company_address: '',
    shipping_address: '', invoice_address: '', phone: '', phone2: '', fax: '',
    mobile: '', email: '', website: '', notes: '', last_transaction_date: '',
    accounts_receivable: 0, closing_date: '', price_level: '', sales_rep: '',
    tax_type: '', payment_method: '', customer_type: '', credit_limit: 0,
    status: 'active', region: ''
  };
  const [form, setForm] = useState<Customer>(emptyCustomer);

  useEffect(() => { loadCustomers(); }, []);

  const loadCustomers = async () => {
    const { data } = await supabase.from('customers').select('*').order('customer_id');
    setCustomers(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) {
        await supabase.from('customers').update(form).eq('id', editing.id);
      } else {
        await supabase.from('customers').insert(form);
      }
      setShowForm(false);
      setForm(emptyCustomer);
      setEditing(null);
      loadCustomers();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (cust: Customer) => {
    setForm(cust);
    setEditing(cust);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此客戶嗎？')) return;
    await supabase.from('customers').delete().eq('id', id);
    loadCustomers();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target?.result;
      const workbook = XLSX.read(data, { type: 'binary' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet) as Record<string, unknown>[];
      if (jsonData.length > 0) {
        const cols = Object.keys(jsonData[0]);
        setExcelColumns(cols);
        setExcelData(jsonData);
        const autoMapping: Record<string, string> = {};
        CUSTOMER_DB_FIELDS.forEach(field => {
          const match = cols.find(col => col === field.label || col.includes(field.label));
          if (match) autoMapping[field.key] = match;
        });
        setFieldMapping(autoMapping);
        setImportStep('mapping');
      }
    };
    reader.readAsBinaryString(file);
  };

  const mapRowToRecord = (row: Record<string, unknown>): Partial<Customer> => {
    const record: Record<string, unknown> = {};
    CUSTOMER_DB_FIELDS.forEach(field => {
      const excelCol = fieldMapping[field.key];
      if (excelCol && row[excelCol] !== undefined) {
        let value = row[excelCol];
        if (field.key === 'accounts_receivable' || field.key === 'credit_limit') {
          value = parseFloat(String(value)) || 0;
        } else {
          value = String(value || '').trim();
        }
        record[field.key] = value;
      }
    });
    return record as Partial<Customer>;
  };

  const executeImport = async () => {
    if (!fieldMapping.customer_id) {
      alert('請至少對應「客戶編號」欄位');
      return;
    }
    setImporting(true);
    try {
      let successCount = 0;
      for (const row of excelData) {
        const record = mapRowToRecord(row);
        if (record.customer_id) {
          await supabase.from('customers').upsert(record, { onConflict: 'customer_id' });
          successCount++;
        }
      }
      alert(`成功匯入 ${successCount} 筆客戶資料`);
      resetImport();
      loadCustomers();
    } catch (err) {
      alert('匯入失敗: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setImporting(false);
    }
  };

  const resetImport = () => {
    setShowImport(false);
    setImportStep('upload');
    setExcelData([]);
    setExcelColumns([]);
    setFieldMapping({});
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const previewData = excelData.slice(0, 10).map(row => mapRowToRecord(row));
  const filtered = customers.filter(c => 
    (c.short_name || '').includes(search) || (c.customer_id || '').includes(search) || (c.full_name || '').includes(search)
  );

  if (showImport) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">從 Excel 匯入客戶資料</h2>
            <button onClick={resetImport} className="text-gray-500 hover:text-gray-700">X</button>
          </div>
          <div className="flex items-center mb-8">
            {['upload', 'mapping', 'preview'].map((step, i) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  importStep === step ? 'bg-emerald-600 text-white' : 
                  ['upload', 'mapping', 'preview'].indexOf(importStep) > i ? 'bg-emerald-200 text-emerald-800' : 'bg-gray-200'
                }`}>{i + 1}</div>
                <span className="ml-2 mr-4 text-sm">{step === 'upload' ? '上傳檔案' : step === 'mapping' ? '欄位對應' : '預覽確認'}</span>
                {i < 2 && <div className="w-12 h-0.5 bg-gray-300 mr-4" />}
              </div>
            ))}
          </div>
          {importStep === 'upload' && (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
              <input ref={fileInputRef} type="file" accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" />
              <p className="text-gray-600 mb-4">選擇 Excel 檔案 (.xlsx, .xls)</p>
              <button onClick={() => fileInputRef.current?.click()}
                className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700">選擇檔案</button>
            </div>
          )}
          {importStep === 'mapping' && (
            <div>
              <p className="text-gray-600 mb-4">請將 Excel 欄位對應到資料庫欄位：</p>
              <div className="grid grid-cols-2 gap-3 mb-6 max-h-96 overflow-y-auto">
                {CUSTOMER_DB_FIELDS.map(field => (
                  <div key={field.key} className="flex items-center gap-2">
                    <label className="w-24 text-sm">{field.label} {field.required && <span className="text-red-500">*</span>}</label>
                    <select value={fieldMapping[field.key] || ''} 
                      onChange={e => setFieldMapping({...fieldMapping, [field.key]: e.target.value})}
                      className="flex-1 border rounded px-2 py-1 text-sm">
                      <option value="">-- 不匯入 --</option>
                      {excelColumns.map(col => <option key={col} value={col}>{col}</option>)}
                    </select>
                  </div>
                ))}
              </div>
              <div className="flex justify-between">
                <button onClick={() => setImportStep('upload')} className="px-6 py-2 border rounded hover:bg-gray-100">上一步</button>
                <button onClick={() => setImportStep('preview')} disabled={!fieldMapping.customer_id}
                  className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">下一步</button>
              </div>
            </div>
          )}
          {importStep === 'preview' && (
            <div>
              <p className="text-gray-600 mb-4">預覽資料（前10筆）：共 {excelData.length} 筆待匯入</p>
              <div className="overflow-x-auto mb-6">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-2 py-2 text-left">客戶編號</th>
                      <th className="px-2 py-2 text-left">客戶簡稱</th>
                      <th className="px-2 py-2 text-left">客戶全稱</th>
                      <th className="px-2 py-2 text-left">電話</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((row, i) => (
                      <tr key={i} className="border-b">
                        <td className="px-2 py-2">{row.customer_id}</td>
                        <td className="px-2 py-2">{row.short_name}</td>
                        <td className="px-2 py-2">{row.full_name}</td>
                        <td className="px-2 py-2">{row.phone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-between">
                <button onClick={() => setImportStep('mapping')} className="px-6 py-2 border rounded hover:bg-gray-100">上一步</button>
                <button onClick={executeImport} disabled={importing}
                  className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">
                  {importing ? '匯入中...' : `確認匯入 ${excelData.length} 筆`}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (showForm) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-6">{editing ? '編輯客戶' : '新增客戶'}</h2>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm font-medium mb-1">客戶編號 *</label>
              <input type="text" value={form.customer_id} onChange={e => setForm({...form, customer_id: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div><label className="block text-sm font-medium mb-1">客戶簡稱</label>
              <input type="text" value={form.short_name} onChange={e => setForm({...form, short_name: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div><label className="block text-sm font-medium mb-1">客戶全稱</label>
              <input type="text" value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div><label className="block text-sm font-medium mb-1">負責人</label>
              <input type="text" value={form.owner} onChange={e => setForm({...form, owner: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div><label className="block text-sm font-medium mb-1">連絡人</label>
              <input type="text" value={form.contact_person} onChange={e => setForm({...form, contact_person: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div><label className="block text-sm font-medium mb-1">統一編號</label>
              <input type="text" value={form.tax_id} onChange={e => setForm({...form, tax_id: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div className="col-span-2"><label className="block text-sm font-medium mb-1">公司地址</label>
              <input type="text" value={form.company_address} onChange={e => setForm({...form, company_address: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div><label className="block text-sm font-medium mb-1">郵遞區號</label>
              <input type="text" value={form.postal_code} onChange={e => setForm({...form, postal_code: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div><label className="block text-sm font-medium mb-1">電話</label>
              <input type="text" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div><label className="block text-sm font-medium mb-1">行動電話</label>
              <input type="text" value={form.mobile} onChange={e => setForm({...form, mobile: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div><label className="block text-sm font-medium mb-1">E-Mail</label>
              <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div><label className="block text-sm font-medium mb-1">客戶類別</label>
              <input type="text" value={form.customer_type} onChange={e => setForm({...form, customer_type: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div><label className="block text-sm font-medium mb-1">區域</label>
              <input type="text" value={form.region} onChange={e => setForm({...form, region: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div><label className="block text-sm font-medium mb-1">付款方式</label>
              <input type="text" value={form.payment_method} onChange={e => setForm({...form, payment_method: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
            <div className="col-span-3"><label className="block text-sm font-medium mb-1">備註</label>
              <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} /></div>
          </div>
          <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
            <button onClick={() => { setShowForm(false); setForm(emptyCustomer); setEditing(null); }} className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
            <button onClick={handleSubmit} disabled={loading || !form.customer_id} className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">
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
        <h1 className="text-2xl font-bold">客戶主檔管理</h1>
        <div className="flex gap-3">
          <button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">從Excel匯入</button>
          <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">+ 新增客戶</button>
        </div>
      </div>
      <div className="mb-4">
        <input type="text" placeholder="搜尋客戶..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">客戶編號</th>
              <th className="px-4 py-3 text-left">客戶簡稱</th>
              <th className="px-4 py-3 text-left">負責人</th>
              <th className="px-4 py-3 text-left">電話</th>
              <th className="px-4 py-3 text-left">客戶類別</th>
              <th className="px-4 py-3 text-left">區域</th>
              <th className="px-4 py-3 text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, 100).map(cust => (
              <tr key={cust.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">{cust.customer_id}</td>
                <td className="px-4 py-3">{cust.short_name}</td>
                <td className="px-4 py-3">{cust.owner}</td>
                <td className="px-4 py-3">{cust.phone}</td>
                <td className="px-4 py-3">{cust.customer_type}</td>
                <td className="px-4 py-3">{cust.region}</td>
                <td className="px-4 py-3 text-center space-x-2">
                  <button onClick={() => handleEdit(cust)} className="text-blue-600 hover:underline">編輯</button>
                  <button onClick={() => handleDelete(cust.id!)} className="text-red-600 hover:underline">刪除</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">尚無客戶資料</td></tr>
            )}
          </tbody>
        </table>
        {filtered.length > 100 && <div className="p-4 text-center text-gray-500">顯示前 100 筆，共 {filtered.length} 筆</div>}
      </div>
    </div>
  );
}

// Supplier DB fields for mapping
const SUPPLIER_DB_FIELDS = [
  { key: 'code', label: '廠商編號', required: true },
  { key: 'short_name', label: '廠商簡稱', required: false },
  { key: 'full_name', label: '廠商全稱', required: false },
  { key: 'owner', label: '負責人', required: false },
  { key: 'contact_person', label: '連絡人', required: false },
  { key: 'title', label: '職稱', required: false },
  { key: 'tax_id', label: '統一編號', required: false },
  { key: 'postal_code', label: '郵遞區號', required: false },
  { key: 'invoice_title', label: '發票抬頭', required: false },
  { key: 'address', label: '公司地址', required: false },
  { key: 'factory_address1', label: '工廠地址1', required: false },
  { key: 'factory_address2', label: '工廠地址2', required: false },
  { key: 'phone', label: '電話1', required: false },
  { key: 'phone2', label: '電話2', required: false },
  { key: 'fax', label: '傳真', required: false },
  { key: 'mobile', label: '行動電話', required: false },
  { key: 'email', label: 'E-Mail', required: false },
  { key: 'website', label: '網址', required: false },
  { key: 'notes', label: '備註', required: false },
  { key: 'sales_rep', label: '負責業務', required: false },
  { key: 'tax_type', label: '稅別', required: false },
  { key: 'payment_method', label: '付款方式', required: false },
  { key: 'supplier_type', label: '廠商類別', required: false },
  { key: 'accounts_payable', label: '應付帳款', required: false },
  { key: 'prepaid_amount', label: '預付金額', required: false },
  { key: 'closing_date', label: '結帳日', required: false },
  { key: 'status', label: '暫停往來', required: false },
];

function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [excelColumns, setExcelColumns] = useState<string[]>([]);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const emptySupplier: Supplier = {
    code: '', short_name: '', full_name: '', owner: '', contact_person: '', title: '',
    tax_id: '', postal_code: '', invoice_title: '', address: '', factory_address1: '',
    factory_address2: '', phone: '', phone2: '', fax: '', mobile: '', email: '', website: '',
    notes: '', sales_rep: '', tax_type: '', payment_method: '', supplier_type: '',
    accounts_payable: 0, prepaid_amount: 0, closing_date: '', status: ''
  };
  const [form, setForm] = useState<Supplier>(emptySupplier);

  useEffect(() => { loadSuppliers(); }, []);
  const loadSuppliers = async () => {
    const { data } = await supabase.from('suppliers').select('*').order('code');
    setSuppliers(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) await supabase.from('suppliers').update(form).eq('id', editing.id);
      else await supabase.from('suppliers').insert(form);
      setShowForm(false); setForm(emptySupplier); setEditing(null); loadSuppliers();
    } finally { setLoading(false); }
  };

  const handleEdit = (s: Supplier) => { setForm(s); setEditing(s); setShowForm(true); };
  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此供應商嗎？')) return;
    await supabase.from('suppliers').delete().eq('id', id); loadSuppliers();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target?.result;
      const workbook = XLSX.read(data, { type: 'binary' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet) as Record<string, unknown>[];
      if (jsonData.length > 0) {
        const cols = Object.keys(jsonData[0]);
        setExcelColumns(cols); setExcelData(jsonData);
        const autoMapping: Record<string, string> = {};
        SUPPLIER_DB_FIELDS.forEach(f => {
          const match = cols.find(c => c === f.label || c.includes(f.label));
          if (match) autoMapping[f.key] = match;
        });
        setFieldMapping(autoMapping); setImportStep('mapping');
      }
    };
    reader.readAsBinaryString(file);
  };

  const mapRowToRecord = (row: Record<string, unknown>): Partial<Supplier> => {
    const record: Record<string, unknown> = {};
    SUPPLIER_DB_FIELDS.forEach(f => {
      const col = fieldMapping[f.key];
      if (col && row[col] !== undefined) {
        let v = row[col];
        if (['accounts_payable', 'prepaid_amount'].includes(f.key)) v = parseFloat(String(v)) || 0;
        else v = String(v || '').trim();
        record[f.key] = v;
      }
    });
    return record as Partial<Supplier>;
  };

  const executeImport = async () => {
    if (!fieldMapping.code) { alert('請至少對應「廠商編號」欄位'); return; }
    setImporting(true);
    try {
      let cnt = 0;
      for (const row of excelData) {
        const rec = mapRowToRecord(row);
        if (rec.code) { await supabase.from('suppliers').upsert(rec, { onConflict: 'code' }); cnt++; }
      }
      alert(`成功匯入 ${cnt} 筆供應商資料`); resetImport(); loadSuppliers();
    } catch (err) { alert('匯入失敗: ' + (err instanceof Error ? err.message : 'Unknown error')); }
    finally { setImporting(false); }
  };

  const resetImport = () => {
    setShowImport(false); setImportStep('upload'); setExcelData([]); setExcelColumns([]);
    setFieldMapping({}); if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const previewData = excelData.slice(0, 10).map(row => mapRowToRecord(row));
  const filtered = suppliers.filter(s => (s.short_name||'').includes(search) || (s.code||'').includes(search));

  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">從 Excel 匯入供應商資料</h2>
        <button onClick={resetImport} className="text-gray-500 hover:text-gray-700">X</button>
      </div>
      <div className="flex items-center mb-8">
        {['upload', 'mapping', 'preview'].map((step, i) => (
          <div key={step} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${importStep === step ? 'bg-emerald-600 text-white' : ['upload', 'mapping', 'preview'].indexOf(importStep) > i ? 'bg-emerald-200 text-emerald-800' : 'bg-gray-200'}`}>{i + 1}</div>
            <span className="ml-2 mr-4 text-sm">{step === 'upload' ? '上傳檔案' : step === 'mapping' ? '欄位對應' : '預覽確認'}</span>
            {i < 2 && <div className="w-12 h-0.5 bg-gray-300 mr-4" />}
          </div>
        ))}
      </div>
      {importStep === 'upload' && (
        <div className="border-2 border-dashed rounded-lg p-12 text-center">
          <input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" />
          <button onClick={() => fileInputRef.current?.click()} className="bg-emerald-600 text-white px-6 py-3 rounded-lg">選擇 Excel 檔案</button>
          <p className="mt-4 text-gray-500">支援 .xlsx, .xls 格式</p>
        </div>
      )}
      {importStep === 'mapping' && (
        <div>
          <p className="text-gray-600 mb-4">請將 Excel 欄位對應到資料庫欄位：</p>
          <div className="grid grid-cols-2 gap-3 mb-6 max-h-96 overflow-y-auto">
            {SUPPLIER_DB_FIELDS.map(f => (
              <div key={f.key} className="flex items-center gap-2">
                <label className="w-24 text-sm">{f.label} {f.required && <span className="text-red-500">*</span>}</label>
                <select value={fieldMapping[f.key] || ''} onChange={e => setFieldMapping({...fieldMapping, [f.key]: e.target.value})} className="flex-1 border rounded px-2 py-1 text-sm">
                  <option value="">-- 不匯入 --</option>
                  {excelColumns.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            ))}
          </div>
          <div className="flex gap-4">
            <button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button>
            <button onClick={() => setImportStep('preview')} className="px-4 py-2 bg-emerald-600 text-white rounded">下一步</button>
          </div>
        </div>
      )}
      {importStep === 'preview' && (
        <div>
          <p className="text-gray-600 mb-4">預覽前 10 筆資料：</p>
          <div className="overflow-x-auto mb-6 max-h-80 border rounded">
            <table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0">
              <tr>{SUPPLIER_DB_FIELDS.filter(f => fieldMapping[f.key]).map(f => <th key={f.key} className="px-2 py-1 text-left">{f.label}</th>)}</tr>
            </thead><tbody>
              {previewData.map((row, i) => <tr key={i} className="border-t">{SUPPLIER_DB_FIELDS.filter(f => fieldMapping[f.key]).map(f => <td key={f.key} className="px-2 py-1">{String(row[f.key as keyof typeof row] || '')}</td>)}</tr>)}
            </tbody></table>
          </div>
          <p className="text-sm text-gray-500 mb-4">共 {excelData.length} 筆資料將被匯入</p>
          <div className="flex gap-4">
            <button onClick={() => setImportStep('mapping')} className="px-4 py-2 border rounded">上一步</button>
            <button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button>
          </div>
        </div>
      )}
    </div></div>
  );

  if (showForm) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯供應商' : '新增供應商'}</h2>
      <div className="grid grid-cols-4 gap-3 text-sm">
        <div><label className="block font-medium mb-1">廠商編號 *</label><input type="text" value={form.code} onChange={e => setForm({...form, code: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">廠商簡稱</label><input type="text" value={form.short_name} onChange={e => setForm({...form, short_name: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div className="col-span-2"><label className="block font-medium mb-1">廠商全稱</label><input type="text" value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">負責人</label><input type="text" value={form.owner} onChange={e => setForm({...form, owner: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">連絡人</label><input type="text" value={form.contact_person} onChange={e => setForm({...form, contact_person: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">職稱</label><input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">統一編號</label><input type="text" value={form.tax_id} onChange={e => setForm({...form, tax_id: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">郵遞區號</label><input type="text" value={form.postal_code} onChange={e => setForm({...form, postal_code: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div className="col-span-2"><label className="block font-medium mb-1">發票抬頭</label><input type="text" value={form.invoice_title} onChange={e => setForm({...form, invoice_title: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">電話1</label><input type="text" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">電話2</label><input type="text" value={form.phone2} onChange={e => setForm({...form, phone2: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">傳真</label><input type="text" value={form.fax} onChange={e => setForm({...form, fax: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">行動電話</label><input type="text" value={form.mobile} onChange={e => setForm({...form, mobile: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div className="col-span-2"><label className="block font-medium mb-1">E-Mail</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div className="col-span-2"><label className="block font-medium mb-1">網址</label><input type="text" value={form.website} onChange={e => setForm({...form, website: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div className="col-span-4"><label className="block font-medium mb-1">公司地址</label><input type="text" value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div className="col-span-2"><label className="block font-medium mb-1">工廠地址1</label><input type="text" value={form.factory_address1} onChange={e => setForm({...form, factory_address1: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div className="col-span-2"><label className="block font-medium mb-1">工廠地址2</label><input type="text" value={form.factory_address2} onChange={e => setForm({...form, factory_address2: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">負責業務</label><input type="text" value={form.sales_rep} onChange={e => setForm({...form, sales_rep: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">稅別</label><input type="text" value={form.tax_type} onChange={e => setForm({...form, tax_type: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">付款方式</label><input type="text" value={form.payment_method} onChange={e => setForm({...form, payment_method: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">廠商類別</label><input type="text" value={form.supplier_type} onChange={e => setForm({...form, supplier_type: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">應付帳款</label><input type="number" value={form.accounts_payable} onChange={e => setForm({...form, accounts_payable: parseFloat(e.target.value)||0})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">預付金額</label><input type="number" value={form.prepaid_amount} onChange={e => setForm({...form, prepaid_amount: parseFloat(e.target.value)||0})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">結帳日</label><input type="text" value={form.closing_date} onChange={e => setForm({...form, closing_date: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">暫停往來</label><input type="text" value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div className="col-span-4"><label className="block font-medium mb-1">備註</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-2 py-1.5" rows={2} /></div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptySupplier); setEditing(null); }} className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
        <button onClick={handleSubmit} disabled={loading || !form.code} className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">供應商主檔管理</h1>
        <div className="flex gap-3">
          <button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">從Excel匯入</button>
          <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">+ 新增供應商</button>
        </div>
      </div>
      <div className="mb-4"><input type="text" placeholder="搜尋供應商..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" /></div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className="bg-gray-100"><tr>
          <th className="px-4 py-3 text-left">廠商編號</th><th className="px-4 py-3 text-left">廠商簡稱</th><th className="px-4 py-3 text-left">負責人</th>
          <th className="px-4 py-3 text-left">電話</th><th className="px-4 py-3 text-left">廠商類別</th><th className="px-4 py-3 text-center">操作</th>
        </tr></thead><tbody>
          {filtered.slice(0, 100).map(s => (
            <tr key={s.id} className="border-t hover:bg-gray-50">
              <td className="px-4 py-3">{s.code}</td><td className="px-4 py-3">{s.short_name}</td><td className="px-4 py-3">{s.owner}</td>
              <td className="px-4 py-3">{s.phone}</td><td className="px-4 py-3">{s.supplier_type}</td>
              <td className="px-4 py-3 text-center space-x-2">
                <button onClick={() => handleEdit(s)} className="text-blue-600 hover:underline">編輯</button>
                <button onClick={() => handleDelete(s.id!)} className="text-red-600 hover:underline">刪除</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">尚無供應商資料</td></tr>}
        </tbody></table>
        {filtered.length > 100 && <div className="p-4 text-center text-gray-500">顯示前 100 筆，共 {filtered.length} 筆</div>}
      </div>
    </div>
  );
}

// Employee Select Component for other modules
export function EmployeeSelect({ 
  value, 
  onChange, 
  statusFilter = '在職',
  placeholder = '請選擇員工',
  className = ''
}: { 
  value: string; 
  onChange: (val: string) => void; 
  statusFilter?: '在職' | '離職' | 'all';
  placeholder?: string;
  className?: string;
}) {
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  useEffect(() => {
    const load = async () => {
      let query = supabase.from('staff_members').select('*').order('employee_id');
      if (statusFilter !== 'all') query = query.eq('status', statusFilter);
      const { data } = await query;
      setStaffList(data || []);
    };
    load();
  }, [statusFilter]);
  return (
    <select value={value} onChange={e => onChange(e.target.value)} className={`border rounded px-3 py-2 ${className}`}>
      <option value="">{placeholder}</option>
      {staffList.map(s => <option key={s.id} value={s.id}>{s.employee_id} - {s.name}</option>)}
    </select>
  );
}

// Staff DB fields for Excel import mapping
const STAFF_DB_FIELDS = [
  { key: 'employee_id', label: '編號', required: true },
  { key: 'name', label: '姓名', required: true },
  { key: 'english_name', label: '英文姓名', required: false },
  { key: 'id_number', label: '身份證號', required: false },
  { key: 'hire_date', label: '到職日期', required: false },
  { key: 'leave_date', label: '離職日期', required: false },
  { key: 'gender', label: '性別', required: false },
  { key: 'birth_date', label: '出生日期', required: false },
  { key: 'registered_address', label: '戶籍地址', required: false },
  { key: 'contact_address', label: '連絡地址', required: false },
  { key: 'phone', label: '連絡電話', required: false },
  { key: 'mobile', label: '行動電話', required: false },
  { key: 'email', label: 'E-Mail', required: false },
  { key: 'department', label: '部門', required: false },
  { key: 'title', label: '職稱', required: false },
  { key: 'bank_account', label: '銀行帳號', required: false },
  { key: 'notes', label: '備註', required: false },
  { key: 'status', label: '狀態', required: false },
];

// Employees (Staff) Page
function EmployeesPage() {
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | '在職' | '離職'>('在職');
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [excelColumns, setExcelColumns] = useState<string[]>([]);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const emptyStaff: StaffMember = {
    employee_id: '', name: '', english_name: '', id_number: '', hire_date: '', leave_date: '',
    gender: '', birth_date: '', registered_address: '', contact_address: '', phone: '', mobile: '',
    email: '', department: '', title: '', bank_account: '', notes: '', status: '在職'
  };
  const [form, setForm] = useState<StaffMember>(emptyStaff);

  useEffect(() => { loadStaff(); }, [statusFilter]);
  
  const loadStaff = async () => {
    let query = supabase.from('staff_members').select('*').order('employee_id');
    if (statusFilter !== 'all') query = query.eq('status', statusFilter);
    const { data } = await query;
    setStaffList(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) await supabase.from('staff_members').update(form).eq('id', editing.id);
      else await supabase.from('staff_members').insert(form);
      setShowForm(false); setForm(emptyStaff); setEditing(null); loadStaff();
    } finally { setLoading(false); }
  };

  const handleEdit = (s: StaffMember) => { setForm(s); setEditing(s); setShowForm(true); };
  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此員工嗎？')) return;
    await supabase.from('staff_members').delete().eq('id', id); loadStaff();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target?.result;
      const workbook = XLSX.read(data, { type: 'binary' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet) as Record<string, unknown>[];
      if (jsonData.length > 0) {
        const cols = Object.keys(jsonData[0]);
        setExcelColumns(cols); setExcelData(jsonData);
        const autoMapping: Record<string, string> = {};
        STAFF_DB_FIELDS.forEach(f => {
          const match = cols.find(c => c === f.label || c.includes(f.label));
          if (match) autoMapping[f.key] = match;
        });
        setFieldMapping(autoMapping); setImportStep('mapping');
      }
    };
    reader.readAsBinaryString(file);
  };

  const parseDate = (val: unknown): string => {
    if (!val) return '';
    if (typeof val === 'number') {
      const date = new Date((val - 25569) * 86400 * 1000);
      return date.toISOString().split('T')[0];
    }
    return String(val);
  };

  const mapRowToRecord = (row: Record<string, unknown>): Partial<StaffMember> => {
    const record: Record<string, unknown> = {};
    STAFF_DB_FIELDS.forEach(f => {
      const col = fieldMapping[f.key];
      if (col && row[col] !== undefined) {
        let v = row[col];
        if (['hire_date', 'leave_date', 'birth_date'].includes(f.key)) v = parseDate(v);
        else v = String(v || '').trim();
        record[f.key] = v;
      }
    });
    if (!record.status) record.status = '在職';
    return record as Partial<StaffMember>;
  };

  const executeImport = async () => {
    if (!fieldMapping.employee_id || !fieldMapping.name) { alert('請至少對應「編號」和「姓名」欄位'); return; }
    setImporting(true);
    try {
      let cnt = 0;
      for (const row of excelData) {
        const rec = mapRowToRecord(row);
        if (rec.employee_id && rec.name) {
          await supabase.from('staff_members').upsert(rec, { onConflict: 'employee_id' });
          cnt++;
        }
      }
      alert(`成功匯入 ${cnt} 筆員工資料`); resetImport(); loadStaff();
    } catch (err) { alert('匯入失敗: ' + (err instanceof Error ? err.message : 'Unknown error')); }
    finally { setImporting(false); }
  };

  const resetImport = () => {
    setShowImport(false); setImportStep('upload'); setExcelData([]); setExcelColumns([]);
    setFieldMapping({}); if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const previewData = excelData.slice(0, 10).map(row => mapRowToRecord(row));
  const filtered = staffList.filter(s => 
    (s.name || '').includes(search) || (s.employee_id || '').includes(search) || (s.department || '').includes(search)
  );

  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">從 Excel 匯入員工資料</h2>
        <button onClick={resetImport} className="text-gray-500 hover:text-gray-700">X</button>
      </div>
      <div className="flex items-center mb-8">
        {['upload', 'mapping', 'preview'].map((step, i) => (
          <div key={step} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${importStep === step ? 'bg-emerald-600 text-white' : ['upload', 'mapping', 'preview'].indexOf(importStep) > i ? 'bg-emerald-200 text-emerald-800' : 'bg-gray-200'}`}>{i + 1}</div>
            <span className="ml-2 mr-4 text-sm">{step === 'upload' ? '上傳檔案' : step === 'mapping' ? '欄位對應' : '預覽確認'}</span>
            {i < 2 && <div className="w-12 h-0.5 bg-gray-300 mr-4" />}
          </div>
        ))}
      </div>
      {importStep === 'upload' && (
        <div className="border-2 border-dashed rounded-lg p-12 text-center">
          <input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" />
          <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <button onClick={() => fileInputRef.current?.click()} className="bg-emerald-600 text-white px-6 py-3 rounded-lg">選擇 Excel 檔案</button>
          <p className="mt-4 text-gray-500">支援 .xlsx, .xls 格式</p>
        </div>
      )}
      {importStep === 'mapping' && (
        <div>
          <p className="text-gray-600 mb-4">請將 Excel 欄位對應到資料庫欄位：</p>
          <div className="grid grid-cols-2 gap-3 mb-6 max-h-96 overflow-y-auto">
            {STAFF_DB_FIELDS.map(f => (
              <div key={f.key} className="flex items-center gap-2">
                <label className="w-24 text-sm">{f.label} {f.required && <span className="text-red-500">*</span>}</label>
                <select value={fieldMapping[f.key] || ''} onChange={e => setFieldMapping({...fieldMapping, [f.key]: e.target.value})} className="flex-1 border rounded px-2 py-1 text-sm">
                  <option value="">-- 不匯入 --</option>
                  {excelColumns.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            ))}
          </div>
          <div className="flex gap-4">
            <button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button>
            <button onClick={() => setImportStep('preview')} disabled={!fieldMapping.employee_id || !fieldMapping.name} className="px-4 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">下一步</button>
          </div>
        </div>
      )}
      {importStep === 'preview' && (
        <div>
          <p className="text-gray-600 mb-4">預覽前 10 筆資料：</p>
          <div className="overflow-x-auto mb-6 max-h-80 border rounded">
            <table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0">
              <tr>
                <th className="px-2 py-1 text-left">編號</th>
                <th className="px-2 py-1 text-left">姓名</th>
                <th className="px-2 py-1 text-left">部門</th>
                <th className="px-2 py-1 text-left">職稱</th>
                <th className="px-2 py-1 text-left">到職日期</th>
              </tr>
            </thead><tbody>
              {previewData.map((row, i) => <tr key={i} className="border-t">
                <td className="px-2 py-1">{row.employee_id}</td>
                <td className="px-2 py-1">{row.name}</td>
                <td className="px-2 py-1">{row.department}</td>
                <td className="px-2 py-1">{row.title}</td>
                <td className="px-2 py-1">{row.hire_date}</td>
              </tr>)}
            </tbody></table>
          </div>
          <p className="text-sm text-gray-500 mb-4">共 {excelData.length} 筆資料將被匯入</p>
          <div className="flex gap-4">
            <button onClick={() => setImportStep('mapping')} className="px-4 py-2 border rounded">上一步</button>
            <button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button>
          </div>
        </div>
      )}
    </div></div>
  );

  if (showForm) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯員工' : '新增員工'}</h2>
      <div className="grid grid-cols-4 gap-3 text-sm">
        <div><label className="block font-medium mb-1">編號 *</label><input type="text" value={form.employee_id} onChange={e => setForm({...form, employee_id: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">姓名 *</label><input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">英文姓名</label><input type="text" value={form.english_name} onChange={e => setForm({...form, english_name: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">身份證號</label><input type="text" value={form.id_number} onChange={e => setForm({...form, id_number: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">性別</label>
          <select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})} className="w-full border rounded px-2 py-1.5">
            <option value="">請選擇</option><option value="M">男</option><option value="F">女</option>
          </select>
        </div>
        <div><label className="block font-medium mb-1">出生日期</label><input type="date" value={form.birth_date} onChange={e => setForm({...form, birth_date: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">到職日期</label><input type="date" value={form.hire_date} onChange={e => setForm({...form, hire_date: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">離職日期</label><input type="date" value={form.leave_date} onChange={e => setForm({...form, leave_date: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">部門</label><input type="text" value={form.department} onChange={e => setForm({...form, department: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">職稱</label><input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">狀態</label>
          <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="w-full border rounded px-2 py-1.5">
            <option value="在職">在職</option><option value="離職">離職</option>
          </select>
        </div>
        <div><label className="block font-medium mb-1">連絡電話</label><input type="text" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">行動電話</label><input type="text" value={form.mobile} onChange={e => setForm({...form, mobile: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div className="col-span-2"><label className="block font-medium mb-1">E-Mail</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">銀行帳號</label><input type="text" value={form.bank_account} onChange={e => setForm({...form, bank_account: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div className="col-span-4"><label className="block font-medium mb-1">戶籍地址</label><input type="text" value={form.registered_address} onChange={e => setForm({...form, registered_address: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div className="col-span-4"><label className="block font-medium mb-1">連絡地址</label><input type="text" value={form.contact_address} onChange={e => setForm({...form, contact_address: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div className="col-span-4"><label className="block font-medium mb-1">備註</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-2 py-1.5" rows={2} /></div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyStaff); setEditing(null); }} className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
        <button onClick={handleSubmit} disabled={loading || !form.employee_id || !form.name} className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">員工主檔管理</h1>
        <div className="flex gap-3">
          <button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">從Excel匯入</button>
          <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">+ 新增員工</button>
        </div>
      </div>
      <div className="flex gap-4 mb-4">
        <input type="text" placeholder="搜尋員工..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as typeof statusFilter)} className="border rounded-lg px-4 py-2">
          <option value="在職">在職</option>
          <option value="離職">離職</option>
          <option value="all">全部</option>
        </select>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full"><thead className="bg-gray-100"><tr>
          <th className="px-4 py-3 text-left">編號</th><th className="px-4 py-3 text-left">姓名</th><th className="px-4 py-3 text-left">部門</th>
          <th className="px-4 py-3 text-left">職稱</th><th className="px-4 py-3 text-left">行動電話</th><th className="px-4 py-3 text-left">到職日期</th>
          <th className="px-4 py-3 text-left">狀態</th><th className="px-4 py-3 text-center">操作</th>
        </tr></thead><tbody>
          {filtered.slice(0, 100).map(s => (
            <tr key={s.id} className="border-t hover:bg-gray-50">
              <td className="px-4 py-3">{s.employee_id}</td><td className="px-4 py-3">{s.name}</td><td className="px-4 py-3">{s.department}</td>
              <td className="px-4 py-3">{s.title}</td><td className="px-4 py-3">{s.mobile}</td><td className="px-4 py-3">{s.hire_date}</td>
              <td className="px-4 py-3">
                <span className={`px-2 py-1 rounded text-xs ${s.status === '在職' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>{s.status}</span>
              </td>
              <td className="px-4 py-3 text-center space-x-2">
                <button onClick={() => handleEdit(s)} className="text-blue-600 hover:underline">編輯</button>
                <button onClick={() => handleDelete(s.id!)} className="text-red-600 hover:underline">刪除</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">尚無員工資料</td></tr>}
        </tbody></table>
        {filtered.length > 100 && <div className="p-4 text-center text-gray-500">顯示前 100 筆，共 {filtered.length} 筆</div>}
      </div>
    </div>
  );
}

// Land DB fields for Excel import mapping
const LAND_DB_FIELDS = [
  { key: 'land_number', label: '地號', required: true },
  { key: 'farmer_name', label: '農產品經營者', required: false },
  { key: 'phone', label: '電話', required: false },
  { key: 'area_hectare', label: '面積公頃', required: false },
  { key: 'first_register_date', label: '首次登錄日期', required: false },
  { key: 'county', label: '縣市', required: false },
  { key: 'district', label: '鄉鎮市區', required: false },
  { key: 'section', label: '地段', required: false },
  { key: 'subsection', label: '小段', required: false },
  { key: 'valid_until', label: '有效期限', required: false },
  { key: 'cancel_date', label: '取消日期', required: false },
  { key: 'billing_start_date', label: '本次請款起日', required: false },
  { key: 'billing_end_date', label: '本次請款迄日', required: false },
  { key: 'next_register_date', label: '下次登錄日期', required: false },
  { key: 'certification_type', label: '認證類型', required: false },
  { key: 'certification_unit', label: '有機驗證單位', required: false },
  { key: 'notes', label: '備註', required: false },
];

interface Land {
  id?: string;
  land_number: string;
  farmer_name: string;
  phone: string;
  area_hectare: number;
  first_register_date: string;
  county: string;
  district: string;
  section: string;
  subsection: string;
  valid_until: string;
  cancel_date: string;
  billing_start_date: string;
  billing_end_date: string;
  next_register_date: string;
  certification_type: string;
  certification_unit: string;
  notes: string;
}

const CERTIFICATION_TYPES_LAND = ['有機', '有機轉型', '友善耕作'];

// Lands Page
function LandsPage() {
  const [lands, setLands] = useState<Land[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Land | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [certTypeFilter, setCertTypeFilter] = useState('');
  const [countyFilter, setCountyFilter] = useState('');

  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [excelColumns, setExcelColumns] = useState<string[]>([]);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const emptyLand: Land = {
    land_number: '', farmer_name: '', phone: '', area_hectare: 0, first_register_date: '',
    county: '', district: '', section: '', subsection: '', valid_until: '', cancel_date: '',
    billing_start_date: '', billing_end_date: '', next_register_date: '', certification_type: '',
    certification_unit: '', notes: ''
  };
  const [form, setForm] = useState<Land>(emptyLand);

  useEffect(() => { loadLands(); }, []);

  const loadLands = async () => {
    const { data } = await supabase.from('lands').select('*').order('land_number');
    setLands(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) {
        await supabase.from('lands').update(form).eq('id', editing.id);
      } else {
        await supabase.from('lands').insert(form);
      }
      setShowForm(false);
      setForm(emptyLand);
      setEditing(null);
      loadLands();
    } finally { setLoading(false); }
  };

  const handleEdit = (land: Land) => { setForm(land); setEditing(land); setShowForm(true); };

  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此土地資料嗎？')) return;
    await supabase.from('lands').delete().eq('id', id);
    loadLands();
  };

  const parseDateLand = (val: unknown): string => {
    if (!val) return '';
    if (typeof val === 'number') {
      const date = new Date((val - 25569) * 86400 * 1000);
      return date.toISOString().split('T')[0];
    }
    return String(val);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target?.result;
      const workbook = XLSX.read(data, { type: 'binary' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet) as Record<string, unknown>[];
      if (jsonData.length > 0) {
        const cols = Object.keys(jsonData[0]);
        setExcelColumns(cols); setExcelData(jsonData);
        const autoMapping: Record<string, string> = {};
        LAND_DB_FIELDS.forEach(f => {
          const match = cols.find(c => c === f.label || c.includes(f.label) || f.label.includes(c));
          if (match) autoMapping[f.key] = match;
        });
        setFieldMapping(autoMapping); setImportStep('mapping');
      }
    };
    reader.readAsBinaryString(file);
  };

  const mapRowToRecord = (row: Record<string, unknown>): Partial<Land> => {
    const record: Record<string, unknown> = {};
    LAND_DB_FIELDS.forEach(f => {
      const col = fieldMapping[f.key];
      if (col && row[col] !== undefined) {
        let v = row[col];
        if (['first_register_date', 'valid_until', 'cancel_date', 'billing_start_date', 'billing_end_date', 'next_register_date'].includes(f.key)) {
          v = parseDateLand(v);
        } else if (f.key === 'area_hectare') {
          v = parseFloat(String(v)) || 0;
        } else {
          v = String(v || '').trim();
        }
        record[f.key] = v;
      }
    });
    return record as Partial<Land>;
  };

  const executeImport = async () => {
    if (!fieldMapping.land_number) { alert('請至少對應「地號」欄位'); return; }
    setImporting(true);
    try {
      let cnt = 0;
      for (const row of excelData) {
        const rec = mapRowToRecord(row);
        if (rec.land_number) {
          await supabase.from('lands').upsert(rec, { onConflict: 'land_number' });
          cnt++;
        }
      }
      alert(`成功匯入 ${cnt} 筆土地資料`); resetImport(); loadLands();
    } catch (err) { alert('匯入失敗: ' + (err instanceof Error ? err.message : 'Unknown error')); }
    finally { setImporting(false); }
  };

  const resetImport = () => {
    setShowImport(false); setImportStep('upload'); setExcelData([]); setExcelColumns([]);
    setFieldMapping({}); if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const previewData = excelData.slice(0, 10).map(row => mapRowToRecord(row));

  const counties = [...new Set(lands.map(l => l.county).filter(Boolean))];

  const filtered = lands.filter(l => {
    const matchSearch = (l.land_number || '').includes(search) || (l.farmer_name || '').includes(search) || (l.phone || '').includes(search);
    const matchCert = !certTypeFilter || l.certification_type === certTypeFilter;
    const matchCounty = !countyFilter || l.county === countyFilter;
    return matchSearch && matchCert && matchCounty;
  });

  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">從 Excel 匯入土地資料</h2>
        <button onClick={resetImport} className="text-gray-500 hover:text-gray-700">X</button>
      </div>
      <div className="flex items-center mb-8">
        {['upload', 'mapping', 'preview'].map((step, i) => (
          <div key={step} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${importStep === step ? 'bg-emerald-600 text-white' : ['upload', 'mapping', 'preview'].indexOf(importStep) > i ? 'bg-emerald-200 text-emerald-800' : 'bg-gray-200'}`}>{i + 1}</div>
            <span className="ml-2 mr-4 text-sm">{step === 'upload' ? '上傳檔案' : step === 'mapping' ? '欄位對應' : '預覽確認'}</span>
            {i < 2 && <div className="w-12 h-0.5 bg-gray-300 mr-4" />}
          </div>
        ))}
      </div>
      {importStep === 'upload' && (
        <div className="border-2 border-dashed rounded-lg p-12 text-center">
          <input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" />
          <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <button onClick={() => fileInputRef.current?.click()} className="bg-emerald-600 text-white px-6 py-3 rounded-lg">選擇 Excel 檔案</button>
          <p className="mt-4 text-gray-500">支援 .xlsx, .xls 格式</p>
        </div>
      )}
      {importStep === 'mapping' && (
        <div>
          <p className="text-gray-600 mb-4">請將 Excel 欄位對應到資料庫欄位：</p>
          <div className="grid grid-cols-2 gap-3 mb-6 max-h-96 overflow-y-auto">
            {LAND_DB_FIELDS.map(f => (
              <div key={f.key} className="flex items-center gap-2">
                <label className="w-28 text-sm">{f.label} {f.required && <span className="text-red-500">*</span>}</label>
                <select value={fieldMapping[f.key] || ''} onChange={e => setFieldMapping({...fieldMapping, [f.key]: e.target.value})} className="flex-1 border rounded px-2 py-1 text-sm">
                  <option value="">-- 不匯入 --</option>
                  {excelColumns.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            ))}
          </div>
          <div className="flex gap-4">
            <button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button>
            <button onClick={() => setImportStep('preview')} disabled={!fieldMapping.land_number} className="px-4 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">下一步</button>
          </div>
        </div>
      )}
      {importStep === 'preview' && (
        <div>
          <p className="text-gray-600 mb-4">預覽前 10 筆資料：</p>
          <div className="overflow-x-auto mb-6 max-h-80 border rounded">
            <table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0">
              <tr>
                <th className="px-2 py-1 text-left">地號</th>
                <th className="px-2 py-1 text-left">農產品經營者</th>
                <th className="px-2 py-1 text-left">電話</th>
                <th className="px-2 py-1 text-left">認證類型</th>
                <th className="px-2 py-1 text-left">有效期限</th>
              </tr>
            </thead><tbody>
              {previewData.map((row, i) => <tr key={i} className="border-t">
                <td className="px-2 py-1">{row.land_number}</td>
                <td className="px-2 py-1">{row.farmer_name}</td>
                <td className="px-2 py-1">{row.phone}</td>
                <td className="px-2 py-1">{row.certification_type}</td>
                <td className="px-2 py-1">{row.valid_until}</td>
              </tr>)}
            </tbody></table>
          </div>
          <p className="text-sm text-gray-500 mb-4">共 {excelData.length} 筆資料將被匯入</p>
          <div className="flex gap-4">
            <button onClick={() => setImportStep('mapping')} className="px-4 py-2 border rounded">上一步</button>
            <button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button>
          </div>
        </div>
      )}
    </div></div>
  );

  if (showForm) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯土地資料' : '新增土地資料'}</h2>
      <div className="grid grid-cols-4 gap-3 text-sm">
        <div><label className="block font-medium mb-1">地號 *</label><input type="text" value={form.land_number} onChange={e => setForm({...form, land_number: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">農產品經營者</label><input type="text" value={form.farmer_name} onChange={e => setForm({...form, farmer_name: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">電話</label><input type="text" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">面積公頃</label><input type="number" step="0.01" value={form.area_hectare} onChange={e => setForm({...form, area_hectare: parseFloat(e.target.value) || 0})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">縣市</label><input type="text" value={form.county} onChange={e => setForm({...form, county: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">鄉鎮市區</label><input type="text" value={form.district} onChange={e => setForm({...form, district: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">地段</label><input type="text" value={form.section} onChange={e => setForm({...form, section: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">小段</label><input type="text" value={form.subsection} onChange={e => setForm({...form, subsection: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">認證類型</label>
          <select value={form.certification_type} onChange={e => setForm({...form, certification_type: e.target.value})} className="w-full border rounded px-2 py-1.5">
            <option value="">請選擇</option>
            {CERTIFICATION_TYPES_LAND.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div><label className="block font-medium mb-1">有機驗證單位</label><input type="text" value={form.certification_unit} onChange={e => setForm({...form, certification_unit: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">首次登錄日期</label><input type="date" value={form.first_register_date} onChange={e => setForm({...form, first_register_date: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">有效期限</label><input type="date" value={form.valid_until} onChange={e => setForm({...form, valid_until: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">本次請款起日</label><input type="date" value={form.billing_start_date} onChange={e => setForm({...form, billing_start_date: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">本次請款迄日</label><input type="date" value={form.billing_end_date} onChange={e => setForm({...form, billing_end_date: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">下次登錄日期</label><input type="date" value={form.next_register_date} onChange={e => setForm({...form, next_register_date: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div><label className="block font-medium mb-1">取消日期</label><input type="date" value={form.cancel_date} onChange={e => setForm({...form, cancel_date: e.target.value})} className="w-full border rounded px-2 py-1.5" /></div>
        <div className="col-span-4"><label className="block font-medium mb-1">備註</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-2 py-1.5" rows={2} /></div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyLand); setEditing(null); }} className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
        <button onClick={handleSubmit} disabled={loading || !form.land_number} className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">土地管理</h1>
        <div className="flex gap-3">
          <button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">從Excel匯入</button>
          <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">+ 新增土地</button>
        </div>
      </div>
      <div className="flex gap-4 mb-4 flex-wrap">
        <input type="text" placeholder="搜尋地號/經營者/電話..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <select value={certTypeFilter} onChange={e => setCertTypeFilter(e.target.value)} className="border rounded-lg px-4 py-2">
          <option value="">全部認證類型</option>
          {CERTIFICATION_TYPES_LAND.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={countyFilter} onChange={e => setCountyFilter(e.target.value)} className="border rounded-lg px-4 py-2">
          <option value="">全部縣市</option>
          {counties.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full"><thead className="bg-gray-100"><tr>
            <th className="px-4 py-3 text-left whitespace-nowrap">地號</th>
            <th className="px-4 py-3 text-left whitespace-nowrap">農產品經營者</th>
            <th className="px-4 py-3 text-left whitespace-nowrap">電話</th>
            <th className="px-4 py-3 text-left whitespace-nowrap">本次請款起日</th>
            <th className="px-4 py-3 text-left whitespace-nowrap">本次請款迄日</th>
            <th className="px-4 py-3 text-left whitespace-nowrap">下次登錄日期</th>
            <th className="px-4 py-3 text-left whitespace-nowrap">有機驗證單位</th>
            <th className="px-4 py-3 text-left whitespace-nowrap">備註</th>
            <th className="px-4 py-3 text-center whitespace-nowrap">操作</th>
          </tr></thead><tbody>
            {filtered.slice(0, 100).map(l => (
              <tr key={l.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 whitespace-nowrap">{l.land_number}</td>
                <td className="px-4 py-3 whitespace-nowrap">{l.farmer_name}</td>
                <td className="px-4 py-3 whitespace-nowrap">{l.phone}</td>
                <td className="px-4 py-3 whitespace-nowrap">{l.billing_start_date}</td>
                <td className="px-4 py-3 whitespace-nowrap">{l.billing_end_date}</td>
                <td className="px-4 py-3 whitespace-nowrap">{l.next_register_date}</td>
                <td className="px-4 py-3 whitespace-nowrap">{l.certification_unit}</td>
                <td className="px-4 py-3 max-w-xs truncate">{l.notes}</td>
                <td className="px-4 py-3 text-center space-x-2 whitespace-nowrap">
                  <button onClick={() => handleEdit(l)} className="text-blue-600 hover:underline">編輯</button>
                  <button onClick={() => handleDelete(l.id!)} className="text-red-600 hover:underline">刪除</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">尚無土地資料</td></tr>}
          </tbody></table>
        </div>
        {filtered.length > 100 && <div className="p-4 text-center text-gray-500">顯示前 100 筆，共 {filtered.length} 筆</div>}
      </div>
    </div>
  );
}

// Vehicle types
interface Vehicle {
  id?: string;
  name: string;
  license_plate: string;
  driver_id: string;
  status: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  purchase_date: string;
  current_mileage: number;
  fuel_type: string;
  notes: string;
  insurance_expiry_date?: string;
  next_inspection_date?: string;
  unit?: string;
}

interface VehicleMaintenanceRecord {
  id?: string;
  vehicle_id: string;
  maintenance_date: string;
  mileage_at_service: number;
  cost: number;
  quote_file_url: string;
  garage_name: string;
  notes: string;
  created_at?: string;
}

interface VehicleUsageRecord {
  id?: string;
  vehicle_id: string;
  record_date: string;
  record_type: string;
  start_mileage: number;
  end_mileage: number;
  fuel_amount: number;
  fuel_cost: number;
  purpose: string;
  driver_name: string;
  notes: string;
}

interface Equipment {
  id?: string;
  name: string;
  code: string;
  category: string;
  status: string;
  location: string;
  purchase_date: string;
  purchase_cost: number;
  assigned_to: string;
  notes: string;
  storage_location?: string;
  custodian?: string;
  purchase_amount?: number;
  purchase_date_actual?: string;
  depreciation_years?: number;
  current_value?: number;
  can_dispose?: boolean;
}

interface EquipmentTransfer {
  id?: string;
  equipment_id: string;
  transfer_date: string;
  from_location: string;
  to_location: string;
  from_custodian: string;
  to_custodian: string;
  reason: string;
  handler: string;
  notes: string;
  created_at?: string;
}

interface EquipmentInventory {
  id?: string;
  equipment_id: string;
  inventory_date: string;
  status: string;
  handler: string;
  notes: string;
  created_at?: string;
}

// 計算現值 (直線折舊法)
const calculateCurrentValue = (purchaseAmount: number | undefined, purchaseDate: string | undefined, depreciationYears: number = 5, category: string): { value: number; canDispose: boolean } | null => {
  if (category === '文件') return null;
  if (!purchaseAmount || !purchaseDate) return null;
  const years = (new Date().getTime() - new Date(purchaseDate).getTime()) / (365.25 * 24 * 60 * 60 * 1000);
  const annualDepreciation = purchaseAmount / depreciationYears;
  const currentValue = Math.max(0, purchaseAmount - (annualDepreciation * years));
  return { value: Math.round(currentValue), canDispose: currentValue === 0 };
};

const VEHICLE_STATUSES = ['已註冊', '除役'];
const RECORD_TYPES = ['里程', '加油', '保養', '維修'];
const EQUIPMENT_STATUSES = ['使用中', '閒置', '報廢'];
const EQUIPMENT_CATEGORIES = ['設備', '物品', '文件'];
const INVENTORY_STATUSES = ['正常', '短缺', '損壞'];

// Vehicles Page with Kanban
function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [usageRecords, setUsageRecords] = useState<VehicleUsageRecord[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [activeTab, setActiveTab] = useState<'vehicles' | 'records' | 'maintenance'>('vehicles');
  const [maintenanceRecords, setMaintenanceRecords] = useState<VehicleMaintenanceRecord[]>([]);
  const [showMaintenanceForm, setShowMaintenanceForm] = useState(false);
  const [editingMaintenance, setEditingMaintenance] = useState<VehicleMaintenanceRecord | null>(null);
  const emptyMaintenance: VehicleMaintenanceRecord = { vehicle_id: '', maintenance_date: new Date().toISOString().split('T')[0], mileage_at_service: 0, cost: 0, quote_file_url: '', garage_name: '', notes: '' };
  const [maintenanceForm, setMaintenanceForm] = useState<VehicleMaintenanceRecord>(emptyMaintenance);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [draggedVehicle, setDraggedVehicle] = useState<Vehicle | null>(null);

  // Record form states
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState<VehicleUsageRecord | null>(null);
  const emptyRecord: VehicleUsageRecord = { vehicle_id: '', record_date: new Date().toISOString().split('T')[0], record_type: '里程', start_mileage: 0, end_mileage: 0, fuel_amount: 0, fuel_cost: 0, purpose: '', driver_name: '', notes: '' };
  const [recordForm, setRecordForm] = useState<VehicleUsageRecord>(emptyRecord);

  

  const emptyVehicle: Vehicle = { name: '', license_plate: '', driver_id: '', status: '已註冊', brand: '', model: '', year: new Date().getFullYear(), color: '', purchase_date: '', current_mileage: 0, fuel_type: '', notes: '', insurance_expiry_date: '', next_inspection_date: '', unit: '台' };
  const [form, setForm] = useState<Vehicle>(emptyVehicle);

  // Import states
  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [excelColumns, setExcelColumns] = useState<string[]>([]);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const VEHICLE_DB_FIELDS = [
    { key: 'name', label: '車輛名稱', required: false },
    { key: 'license_plate', label: '車牌號碼', required: true },
    { key: 'driver_id', label: '駕駛員', required: false },
    { key: 'status', label: '狀態', required: false },
    { key: 'brand', label: '品牌', required: false },
    { key: 'model', label: '型號', required: false },
    { key: 'year', label: '年份', required: false },
    { key: 'color', label: '顏色', required: false },
    { key: 'purchase_date', label: '購入日期', required: false },
    { key: 'current_mileage', label: '目前里程', required: false },
    { key: 'fuel_type', label: '燃料類型', required: false },
    { key: 'notes', label: '備註', required: false },
  ];

  useEffect(() => { loadVehicles(); loadRecords(); loadMaintenanceRecords(); }, []);

  const loadVehicles = async () => { const { data } = await supabase.from('vehicles').select('*').order('name'); setVehicles(data || []); };
  const loadRecords = async () => { const { data } = await supabase.from('vehicle_usage_records').select('*').order('record_date', { ascending: false }); setUsageRecords(data || []); };
  const loadMaintenanceRecords = async () => { const { data } = await supabase.from('vehicle_maintenance_records').select('*').order('maintenance_date', { ascending: false }); setMaintenanceRecords(data || []); };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) await supabase.from('vehicles').update(form).eq('id', editing.id);
      else await supabase.from('vehicles').insert(form);
      setShowForm(false); setForm(emptyVehicle); setEditing(null); loadVehicles();
    } finally { setLoading(false); }
  };

  const handleRecordSubmit = async () => {
    setLoading(true);
    try {
      if (editingRecord?.id) await supabase.from('vehicle_usage_records').update(recordForm).eq('id', editingRecord.id);
      else await supabase.from('vehicle_usage_records').insert(recordForm);
      // Update vehicle mileage
      if (recordForm.end_mileage > 0) {
        await supabase.from('vehicles').update({ current_mileage: recordForm.end_mileage }).eq('id', recordForm.vehicle_id);
      }
      setShowRecordForm(false); setRecordForm(emptyRecord); setEditingRecord(null); loadRecords(); loadVehicles();
    } finally { setLoading(false); }
  };

  const handleMaintenanceSubmit = async () => {
    setLoading(true);
    try {
      if (editingMaintenance?.id) await supabase.from('vehicle_maintenance_records').update(maintenanceForm).eq('id', editingMaintenance.id);
      else await supabase.from('vehicle_maintenance_records').insert(maintenanceForm);
      setShowMaintenanceForm(false); setMaintenanceForm(emptyMaintenance); setEditingMaintenance(null); loadMaintenanceRecords();
    } finally { setLoading(false); }
  };

  const handleDrop = async (status: string) => {
    if (draggedVehicle && draggedVehicle.status !== status) {
      await supabase.from('vehicles').update({ status }).eq('id', draggedVehicle.id);
      loadVehicles();
    }
    setDraggedVehicle(null);
  };

  const handleDelete = async (id: string) => { if (confirm('確定刪除？')) { await supabase.from('vehicles').delete().eq('id', id); setSelectedVehicle(null); loadVehicles(); } };
  const handleDeleteRecord = async (id: string) => { if (confirm('確定刪除？')) { await supabase.from('vehicle_usage_records').delete().eq('id', id); loadRecords(); } };
  const handleDeleteMaintenance = async (id: string) => { if (confirm('確定刪除？')) { await supabase.from('vehicle_maintenance_records').delete().eq('id', id); loadMaintenanceRecords(); } };

  const parseDateVehicle = (val: unknown): string => {
    if (!val) return '';
    if (typeof val === 'number') { const date = new Date((val - 25569) * 86400 * 1000); return date.toISOString().split('T')[0]; }
    return String(val);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target?.result;
      const workbook = XLSX.read(data, { type: 'binary' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet) as Record<string, unknown>[];
      if (jsonData.length > 0) {
        const cols = Object.keys(jsonData[0]);
        setExcelColumns(cols); setExcelData(jsonData);
        const autoMapping: Record<string, string> = {};
        VEHICLE_DB_FIELDS.forEach(f => {
          const match = cols.find(c => c === f.label || c.includes(f.label) || f.label.includes(c));
          if (match) autoMapping[f.key] = match;
        });
        setFieldMapping(autoMapping); setImportStep('mapping');
      }
    };
    reader.readAsBinaryString(file);
  };

  const mapRowToVehicle = (row: Record<string, unknown>): Partial<Vehicle> => {
    const record: Record<string, unknown> = {};
    VEHICLE_DB_FIELDS.forEach(f => {
      const col = fieldMapping[f.key];
      if (col && row[col] !== undefined) {
        let v = row[col];
        if (f.key === 'purchase_date') v = parseDateVehicle(v);
        else if (f.key === 'year' || f.key === 'current_mileage') v = parseFloat(String(v)) || 0;
        else v = String(v || '').trim();
        record[f.key] = v;
      }
    });
    return record as Partial<Vehicle>;
  };

  const executeImport = async () => {
    if (!fieldMapping.license_plate) { alert('請至少對應「車牌號碼」欄位'); return; }
    setImporting(true);
    try {
      let cnt = 0;
      for (const row of excelData) {
        const rec = mapRowToVehicle(row);
        if (rec.license_plate) {
          await supabase.from('vehicles').upsert(rec, { onConflict: 'license_plate' });
          cnt++;
        }
      }
      alert(`成功匯入 ${cnt} 筆車輛資料`); resetImport(); loadVehicles();
    } catch (err) { alert('匯入失敗: ' + (err instanceof Error ? err.message : 'Unknown error')); }
    finally { setImporting(false); }
  };

  const resetImport = () => {
    setShowImport(false); setImportStep('upload'); setExcelData([]); setExcelColumns([]);
    setFieldMapping({}); if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const previewVehicleData = excelData.slice(0, 10).map(row => mapRowToVehicle(row));

  const filteredVehicles = vehicles.filter(v => (v.name || '').includes(search) || (v.license_plate || '').includes(search));
  const vehicleRecords = selectedVehicle ? usageRecords.filter(r => r.vehicle_id === selectedVehicle.id) : [];

  // Vehicle Import
  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">從 Excel 匯入車輛資料</h2>
        <button onClick={resetImport} className="text-gray-500 hover:text-gray-700">X</button>
      </div>
      <div className="flex items-center mb-8">
        {['upload', 'mapping', 'preview'].map((step, i) => (
          <div key={step} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${importStep === step ? 'bg-emerald-600 text-white' : ['upload', 'mapping', 'preview'].indexOf(importStep) > i ? 'bg-emerald-200 text-emerald-800' : 'bg-gray-200'}`}>{i + 1}</div>
            <span className="ml-2 mr-4 text-sm">{step === 'upload' ? '上傳檔案' : step === 'mapping' ? '欄位對應' : '預覽確認'}</span>
            {i < 2 && <div className="w-12 h-0.5 bg-gray-300 mr-4" />}
          </div>
        ))}
      </div>
      {importStep === 'upload' && (
        <div className="border-2 border-dashed rounded-lg p-12 text-center">
          <input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" />
          <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
          <button onClick={() => fileInputRef.current?.click()} className="bg-emerald-600 text-white px-6 py-3 rounded-lg">選擇 Excel 檔案</button>
        </div>
      )}
      {importStep === 'mapping' && (
        <div>
          <p className="text-gray-600 mb-4">請將 Excel 欄位對應到資料庫欄位：</p>
          <div className="grid grid-cols-2 gap-3 mb-6 max-h-96 overflow-y-auto">
            {VEHICLE_DB_FIELDS.map(f => (
              <div key={f.key} className="flex items-center gap-2">
                <label className="w-24 text-sm">{f.label} {f.required && <span className="text-red-500">*</span>}</label>
                <select value={fieldMapping[f.key] || ''} onChange={e => setFieldMapping({...fieldMapping, [f.key]: e.target.value})} className="flex-1 border rounded px-2 py-1 text-sm">
                  <option value="">-- 不匯入 --</option>
                  {excelColumns.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            ))}
          </div>
          <div className="flex gap-4">
            <button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button>
            <button onClick={() => setImportStep('preview')} disabled={!fieldMapping.license_plate} className="px-4 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">下一步</button>
          </div>
        </div>
      )}
      {importStep === 'preview' && (
        <div>
          <p className="text-gray-600 mb-4">預覽前 10 筆資料，共 {excelData.length} 筆：</p>
          <div className="overflow-x-auto mb-6 max-h-80 border rounded">
            <table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0"><tr>
              <th className="px-2 py-1 text-left">車牌號碼</th><th className="px-2 py-1 text-left">名稱</th><th className="px-2 py-1 text-left">品牌</th><th className="px-2 py-1 text-left">駕駛員</th>
            </tr></thead><tbody>
              {previewVehicleData.map((row, i) => <tr key={i} className="border-t">
                <td className="px-2 py-1">{row.license_plate}</td><td className="px-2 py-1">{row.name}</td><td className="px-2 py-1">{row.brand}</td><td className="px-2 py-1">{row.driver_id}</td>
              </tr>)}
            </tbody></table>
          </div>
          <div className="flex gap-4">
            <button onClick={() => setImportStep('mapping')} className="px-4 py-2 border rounded">上一步</button>
            <button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button>
          </div>
        </div>
      )}
    </div></div>
  );

  // Vehicle Form
  if (showForm) return (
    <div className="p-6"><div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯車輛' : '新增車輛'}</h2>
      <div className="grid grid-cols-3 gap-4 text-sm">
        <div><label className="block font-medium mb-1">車輛名稱</label><input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">車牌號碼 *</label><input type="text" value={form.license_plate} onChange={e => setForm({...form, license_plate: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">駕駛員</label><input type="text" value={form.driver_id} onChange={e => setForm({...form, driver_id: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">狀態</label><select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="w-full border rounded px-3 py-2">{VEHICLE_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
        <div><label className="block font-medium mb-1">品牌</label><input type="text" value={form.brand} onChange={e => setForm({...form, brand: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">型號</label><input type="text" value={form.model} onChange={e => setForm({...form, model: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">年份</label><input type="number" value={form.year} onChange={e => setForm({...form, year: parseInt(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">顏色</label><input type="text" value={form.color} onChange={e => setForm({...form, color: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">燃料類型</label><input type="text" value={form.fuel_type} onChange={e => setForm({...form, fuel_type: e.target.value})} className="w-full border rounded px-3 py-2" placeholder="汽油/柴油/電動" /></div>
        <div><label className="block font-medium mb-1">單位</label><select value={form.unit || '台'} onChange={e => setForm({...form, unit: e.target.value})} className="w-full border rounded px-3 py-2"><option value="台">台</option><option value="輛">輛</option><option value="部">部</option></select></div>
        <div><label className="block font-medium mb-1">購入日期</label><input type="date" value={form.purchase_date} onChange={e => setForm({...form, purchase_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">目前里程</label><input type="number" value={form.current_mileage} onChange={e => setForm({...form, current_mileage: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">保險到期日</label><input type="date" value={form.insurance_expiry_date || ''} onChange={e => setForm({...form, insurance_expiry_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">下次驗車日期</label><input type="date" value={form.next_inspection_date || ''} onChange={e => setForm({...form, next_inspection_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div className="col-span-3"><label className="block font-medium mb-1">備註</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} /></div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyVehicle); setEditing(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleSubmit} disabled={loading || !form.license_plate} className="px-6 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  // Record Form
  if (showRecordForm) return (
    <div className="p-6"><div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editingRecord ? '編輯紀錄' : '新增使用紀錄'}</h2>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div><label className="block font-medium mb-1">車輛 *</label><select value={recordForm.vehicle_id} onChange={e => setRecordForm({...recordForm, vehicle_id: e.target.value})} className="w-full border rounded px-3 py-2"><option value="">請選擇</option>{vehicles.map(v => <option key={v.id} value={v.id}>{v.name} ({v.license_plate})</option>)}</select></div>
        <div><label className="block font-medium mb-1">紀錄類型</label><select value={recordForm.record_type} onChange={e => setRecordForm({...recordForm, record_type: e.target.value})} className="w-full border rounded px-3 py-2">{RECORD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
        <div><label className="block font-medium mb-1">紀錄日期</label><input type="date" value={recordForm.record_date} onChange={e => setRecordForm({...recordForm, record_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">駕駛人</label><input type="text" value={recordForm.driver_name} onChange={e => setRecordForm({...recordForm, driver_name: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">起始里程</label><input type="number" value={recordForm.start_mileage} onChange={e => setRecordForm({...recordForm, start_mileage: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">結束里程</label><input type="number" value={recordForm.end_mileage} onChange={e => setRecordForm({...recordForm, end_mileage: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">加油量(公升)</label><input type="number" value={recordForm.fuel_amount} onChange={e => setRecordForm({...recordForm, fuel_amount: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">加油金額</label><input type="number" value={recordForm.fuel_cost} onChange={e => setRecordForm({...recordForm, fuel_cost: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
        <div className="col-span-2"><label className="block font-medium mb-1">用途說明</label><input type="text" value={recordForm.purpose} onChange={e => setRecordForm({...recordForm, purpose: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div className="col-span-2"><label className="block font-medium mb-1">備註</label><textarea value={recordForm.notes} onChange={e => setRecordForm({...recordForm, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} /></div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowRecordForm(false); setRecordForm(emptyRecord); setEditingRecord(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleRecordSubmit} disabled={loading || !recordForm.vehicle_id} className="px-6 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  // Maintenance Form
  if (showMaintenanceForm) return (
    <div className="p-6"><div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editingMaintenance ? '編輯維修紀錄' : '新增維修紀錄'}</h2>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div><label className="block font-medium mb-1">車輛 *</label><select value={maintenanceForm.vehicle_id} onChange={e => setMaintenanceForm({...maintenanceForm, vehicle_id: e.target.value})} className="w-full border rounded px-3 py-2"><option value="">請選擇</option>{vehicles.map(v => <option key={v.id} value={v.id}>{v.name} ({v.license_plate})</option>)}</select></div>
        <div><label className="block font-medium mb-1">維修日期</label><input type="date" value={maintenanceForm.maintenance_date} onChange={e => setMaintenanceForm({...maintenanceForm, maintenance_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">進廠里程數</label><input type="number" value={maintenanceForm.mileage_at_service} onChange={e => setMaintenanceForm({...maintenanceForm, mileage_at_service: parseInt(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">維修金額</label><input type="number" value={maintenanceForm.cost} onChange={e => setMaintenanceForm({...maintenanceForm, cost: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">維修車廠</label><input type="text" value={maintenanceForm.garage_name} onChange={e => setMaintenanceForm({...maintenanceForm, garage_name: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">報價單路徑</label><input type="text" value={maintenanceForm.quote_file_url} onChange={e => setMaintenanceForm({...maintenanceForm, quote_file_url: e.target.value})} className="w-full border rounded px-3 py-2" placeholder="檔案路徑" /></div>
        <div className="col-span-2"><label className="block font-medium mb-1">備註</label><textarea value={maintenanceForm.notes} onChange={e => setMaintenanceForm({...maintenanceForm, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} /></div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowMaintenanceForm(false); setMaintenanceForm(emptyMaintenance); setEditingMaintenance(null); }} className="px-6 py-2 border rounded">取消</button>
        <button onClick={handleMaintenanceSubmit} disabled={loading || !maintenanceForm.vehicle_id} className="px-6 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  // Vehicle Detail
  if (selectedVehicle) return (
    <div className="p-6">
      <button onClick={() => setSelectedVehicle(null)} className="mb-4 text-gray-600 hover:text-gray-800 flex items-center gap-2">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>返回
      </button>
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-bold">{selectedVehicle.name || selectedVehicle.license_plate}</h2>
            <p className="text-gray-600">{selectedVehicle.brand} {selectedVehicle.model} ({selectedVehicle.year})</p>
            <span className={`inline-block mt-2 px-3 py-1 rounded text-sm ${selectedVehicle.status === '已註冊' ? 'bg-green-100 text-green-800' : selectedVehicle.status === '除役' ? 'bg-gray-100 text-gray-600' : 'bg-yellow-100 text-yellow-800'}`}>{selectedVehicle.status}</span>
          </div>
          <div className="flex gap-2">
            <button onClick={() => { setForm(selectedVehicle); setEditing(selectedVehicle); setShowForm(true); setSelectedVehicle(null); }} className="px-4 py-2 bg-blue-600 text-white rounded">編輯</button>
            <button onClick={() => handleDelete(selectedVehicle.id!)} className="px-4 py-2 bg-red-600 text-white rounded">刪除</button>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-4 text-sm border-t pt-4">
          <div><span className="text-gray-500">車牌：</span>{selectedVehicle.license_plate}</div>
          <div><span className="text-gray-500">駕駛員：</span>{selectedVehicle.driver_id || '-'}</div>
          <div><span className="text-gray-500">顏色：</span>{selectedVehicle.color || '-'}</div>
          <div><span className="text-gray-500">燃料：</span>{selectedVehicle.fuel_type || '-'}</div>
          <div><span className="text-gray-500">購入日期：</span>{selectedVehicle.purchase_date || '-'}</div>
          <div><span className="text-gray-500">目前里程：</span>{selectedVehicle.current_mileage?.toLocaleString() || 0} km</div>
          <div><span className="text-gray-500">保險到期日：</span>{selectedVehicle.insurance_expiry_date || '-'}</div>
          <div><span className="text-gray-500">下次驗車日期：</span>{selectedVehicle.next_inspection_date || '-'}</div>
        </div>
        <div className="mt-6 pt-4 border-t">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">使用紀錄</h3>
            <button onClick={() => { setRecordForm({...emptyRecord, vehicle_id: selectedVehicle.id!}); setShowRecordForm(true); }} className="px-4 py-2 bg-emerald-600 text-white rounded text-sm">+ 新增紀錄</button>
          </div>
          {vehicleRecords.length > 0 ? (
            <table className="w-full text-sm"><thead className="bg-gray-100"><tr>
              <th className="px-3 py-2 text-left">日期</th><th className="px-3 py-2 text-left">類型</th><th className="px-3 py-2 text-left">里程</th><th className="px-3 py-2 text-left">加油</th><th className="px-3 py-2 text-left">用途</th><th className="px-3 py-2">操作</th>
            </tr></thead><tbody>
              {vehicleRecords.map(r => (
                <tr key={r.id} className="border-t">
                  <td className="px-3 py-2">{r.record_date}</td>
                  <td className="px-3 py-2"><span className={`px-2 py-0.5 rounded text-xs ${r.record_type === '加油' ? 'bg-blue-100 text-blue-800' : r.record_type === '里程' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{r.record_type}</span></td>
                  <td className="px-3 py-2">{r.start_mileage} - {r.end_mileage}</td>
                  <td className="px-3 py-2">{r.fuel_amount ? `${r.fuel_amount}L / $${r.fuel_cost}` : '-'}</td>
                  <td className="px-3 py-2">{r.purpose}</td>
                  <td className="px-3 py-2 text-center"><button onClick={() => handleDeleteRecord(r.id!)} className="text-red-600 hover:underline">刪除</button></td>
                </tr>
              ))}
            </tbody></table>
          ) : <p className="text-gray-500">尚無使用紀錄</p>}
        </div>
        <div className="mt-6 pt-4 border-t">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">維修紀錄</h3>
            <button onClick={() => { setMaintenanceForm({...emptyMaintenance, vehicle_id: selectedVehicle.id!}); setShowMaintenanceForm(true); }} className="px-4 py-2 bg-orange-600 text-white rounded text-sm">+ 新增維修</button>
          </div>
          {maintenanceRecords.filter(m => m.vehicle_id === selectedVehicle.id).length > 0 ? (
            <table className="w-full text-sm"><thead className="bg-gray-100"><tr>
              <th className="px-3 py-2 text-left">日期</th><th className="px-3 py-2 text-left">進廠里程</th><th className="px-3 py-2 text-left">金額</th><th className="px-3 py-2 text-left">車廠</th><th className="px-3 py-2 text-left">報價單</th><th className="px-3 py-2">操作</th>
            </tr></thead><tbody>
              {maintenanceRecords.filter(m => m.vehicle_id === selectedVehicle.id).map(m => (
                <tr key={m.id} className="border-t">
                  <td className="px-3 py-2">{m.maintenance_date}</td>
                  <td className="px-3 py-2">{m.mileage_at_service?.toLocaleString() || 0} km</td>
                  <td className="px-3 py-2">${m.cost?.toLocaleString() || 0}</td>
                  <td className="px-3 py-2">{m.garage_name || '-'}</td>
                  <td className="px-3 py-2">{m.quote_file_url ? <a href={m.quote_file_url} target="_blank" className="text-blue-600 hover:underline">查看</a> : '-'}</td>
                  <td className="px-3 py-2 text-center space-x-2">
                    <button onClick={() => { setMaintenanceForm(m); setEditingMaintenance(m); setShowMaintenanceForm(true); }} className="text-blue-600 hover:underline">編輯</button>
                    <button onClick={() => handleDeleteMaintenance(m.id!)} className="text-red-600 hover:underline">刪除</button>
                  </td>
                </tr>
              ))}
            </tbody></table>
          ) : <p className="text-gray-500">尚無維修紀錄</p>}
        </div>
      </div>
    </div>
  );

  // Main View
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-4">
          <button onClick={() => setActiveTab('vehicles')} className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'vehicles' ? 'bg-emerald-600 text-white' : 'bg-gray-200'}`}>車輛列表</button>
          <button onClick={() => setActiveTab('records')} className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'records' ? 'bg-emerald-600 text-white' : 'bg-gray-200'}`}>使用紀錄</button>
          <button onClick={() => setActiveTab('maintenance')} className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'maintenance' ? 'bg-emerald-600 text-white' : 'bg-gray-200'}`}>維修紀錄</button>
        </div>
        <div className="flex gap-3">
          {activeTab === 'vehicles' && <><button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">從Excel匯入</button><button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg">+ 新增車輛</button></>}
          {activeTab === 'records' && <button onClick={() => setShowRecordForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg">+ 新增紀錄</button>}
          {activeTab === 'maintenance' && <button onClick={() => setShowMaintenanceForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg">+ 新增維修紀錄</button>}
        </div>
      </div>
      <div className="mb-4">
        <input type="text" placeholder="搜尋..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
      </div>

      {activeTab === 'vehicles' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full"><thead className="bg-gray-100"><tr>
            <th className="px-4 py-3 text-left">車輛名稱</th>
            <th className="px-4 py-3 text-left">車牌號碼</th>
            <th className="px-4 py-3 text-left">狀態</th>
            <th className="px-4 py-3 text-left">目前里程</th>
            <th className="px-4 py-3 text-left">保險到期日</th>
            <th className="px-4 py-3 text-left">下次驗車日期</th>
            <th className="px-4 py-3 text-center">操作</th>
          </tr></thead><tbody>
            {filteredVehicles.map(v => (
              <tr key={v.id} className="border-t hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedVehicle(v)}>
                <td className="px-4 py-3 font-medium">{v.name || v.license_plate}</td>
                <td className="px-4 py-3">{v.license_plate}</td>
                <td className="px-4 py-3"><span className={`px-2 py-1 rounded text-xs ${v.status === '已註冊' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>{v.status}</span></td>
                <td className="px-4 py-3">{v.current_mileage?.toLocaleString() || 0} km</td>
                <td className="px-4 py-3">{v.insurance_expiry_date || '-'}</td>
                <td className="px-4 py-3">{v.next_inspection_date || '-'}</td>
                <td className="px-4 py-3 text-center space-x-2">
                  <button onClick={(e) => { e.stopPropagation(); setForm(v); setEditing(v); setShowForm(true); }} className="text-blue-600 hover:underline">編輯</button>
                  <button onClick={(e) => { e.stopPropagation(); handleDelete(v.id!); }} className="text-red-600 hover:underline">刪除</button>
                </td>
              </tr>
            ))}
            {filteredVehicles.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">尚無車輛資料</td></tr>}
          </tbody></table>
        </div>
      )}

      {activeTab === 'records' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full"><thead className="bg-gray-100"><tr>
            <th className="px-4 py-3 text-left">日期</th><th className="px-4 py-3 text-left">車輛</th><th className="px-4 py-3 text-left">類型</th><th className="px-4 py-3 text-left">里程</th><th className="px-4 py-3 text-left">加油</th><th className="px-4 py-3 text-left">駕駛</th><th className="px-4 py-3">操作</th>
          </tr></thead><tbody>
            {usageRecords.map(r => {
              const v = vehicles.find(x => x.id === r.vehicle_id);
              return (
                <tr key={r.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3">{r.record_date}</td>
                  <td className="px-4 py-3">{v?.name || v?.license_plate || '-'}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs ${r.record_type === '加油' ? 'bg-blue-100 text-blue-800' : r.record_type === '里程' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{r.record_type}</span></td>
                  <td className="px-4 py-3">{r.start_mileage} - {r.end_mileage}</td>
                  <td className="px-4 py-3">{r.fuel_amount ? `${r.fuel_amount}L / $${r.fuel_cost}` : '-'}</td>
                  <td className="px-4 py-3">{r.driver_name}</td>
                  <td className="px-4 py-3 text-center"><button onClick={() => handleDeleteRecord(r.id!)} className="text-red-600 hover:underline">刪除</button></td>
                </tr>
              );
            })}
            {usageRecords.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">尚無紀錄</td></tr>}
          </tbody></table>
        </div>
      )}

      {activeTab === 'maintenance' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full"><thead className="bg-gray-100"><tr>
            <th className="px-4 py-3 text-left">維修日期</th><th className="px-4 py-3 text-left">車輛</th><th className="px-4 py-3 text-left">進廠里程</th><th className="px-4 py-3 text-left">維修金額</th><th className="px-4 py-3 text-left">維修車廠</th><th className="px-4 py-3 text-left">備註</th><th className="px-4 py-3">操作</th>
          </tr></thead><tbody>
            {maintenanceRecords.map(m => {
              const v = vehicles.find(x => x.id === m.vehicle_id);
              return (
                <tr key={m.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3">{m.maintenance_date}</td>
                  <td className="px-4 py-3">{v?.name || v?.license_plate || '-'}</td>
                  <td className="px-4 py-3">{m.mileage_at_service?.toLocaleString() || 0} km</td>
                  <td className="px-4 py-3">${m.cost?.toLocaleString() || 0}</td>
                  <td className="px-4 py-3">{m.garage_name || '-'}</td>
                  <td className="px-4 py-3">{m.notes || '-'}</td>
                  <td className="px-4 py-3 text-center space-x-2">
                    <button onClick={() => { setMaintenanceForm(m); setEditingMaintenance(m); setShowMaintenanceForm(true); }} className="text-blue-600 hover:underline">編輯</button>
                    <button onClick={() => handleDeleteMaintenance(m.id!)} className="text-red-600 hover:underline">刪除</button>
                  </td>
                </tr>
              );
            })}
            {maintenanceRecords.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">尚無維修紀錄</td></tr>}
          </tbody></table>
        </div>
      )}
    </div>
  );
}

// Contact DB fields for Excel import
const CONTACT_DB_FIELDS = [
  { key: 'name', label: '名稱', required: true },
  { key: 'phone', label: '電話', required: false },
  { key: 'email', label: 'Email', required: false },
  { key: 'address', label: '地址', required: false },
  { key: 'tags', label: '標籤', required: false },
  { key: 'billing_end_date', label: '本次請款迄日', required: false },
  { key: 'current_inspection_date', label: '本次查驗日期', required: false },
  { key: 'next_inspection_date', label: '下次查驗日期', required: false },
  { key: 'certification_unit', label: '有機驗證單位', required: false },
  { key: 'last_payment_date', label: '最近付款日期', required: false },
  { key: 'payment_method', label: '繳款方式', required: false },
  { key: 'outstanding_invoice_sum', label: '應收帳款總額', required: false },
  { key: 'first_organic_submission_date', label: '第一次有機驗證送件日', required: false },
  { key: 'contract_discount', label: '契作折扣', required: false },
  { key: 'friendly_cert_print_date', label: '友善證書列印日期', required: false },
  { key: 'friendly_farming_coop', label: '友善耕作合作與否', required: false },
  { key: 'contract_fee', label: '契作合約費用', required: false },
  { key: 'notes', label: '備註', required: false },
];

interface Contact {
  id?: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  tags: string;
  billing_end_date: string;
  current_inspection_date: string;
  next_inspection_date: string;
  certification_unit: string;
  last_payment_date: string;
  payment_method: string;
  outstanding_invoice_sum: number;
  first_organic_submission_date: string;
  contract_discount: string;
  friendly_cert_print_date: string;
  friendly_farming_coop: boolean;
  contract_fee: number;
  notes: string;
}

// Contacts Page
function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [relatedLands, setRelatedLands] = useState<Land[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  const [tagFilter, setTagFilter] = useState('');
  const [certUnitFilter, setCertUnitFilter] = useState('');

  const [showImport, setShowImport] = useState(false);
  const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const [excelData, setExcelData] = useState<Record<string, unknown>[]>([]);
  const [excelColumns, setExcelColumns] = useState<string[]>([]);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const emptyContact: Contact = {
    name: '', phone: '', email: '', address: '', tags: '', billing_end_date: '',
    current_inspection_date: '', next_inspection_date: '', certification_unit: '',
    last_payment_date: '', payment_method: '', outstanding_invoice_sum: 0,
    first_organic_submission_date: '', contract_discount: '', friendly_cert_print_date: '',
    friendly_farming_coop: false, contract_fee: 0, notes: ''
  };
  const [form, setForm] = useState<Contact>(emptyContact);

  useEffect(() => { loadContacts(); }, []);

  const loadContacts = async () => {
    const { data } = await supabase.from('contacts').select('*').order('name');
    setContacts(data || []);
  };

  const loadRelatedLands = async (contactName: string) => {
    const { data } = await supabase.from('lands').select('*').eq('farmer_name', contactName);
    setRelatedLands(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editing?.id) {
        await supabase.from('contacts').update(form).eq('id', editing.id);
      } else {
        await supabase.from('contacts').insert(form);
      }
      setShowForm(false);
      setForm(emptyContact);
      setEditing(null);
      loadContacts();
    } finally { setLoading(false); }
  };

  const handleEdit = (contact: Contact) => { setForm(contact); setEditing(contact); setShowForm(true); setSelectedContact(null); };

  const handleDelete = async (id: string) => {
    if (!confirm('確定要刪除此聯絡人嗎？')) return;
    await supabase.from('contacts').delete().eq('id', id);
    setSelectedContact(null);
    loadContacts();
  };

  const handleCardClick = async (contact: Contact) => {
    setSelectedContact(contact);
    await loadRelatedLands(contact.name);
  };

  const parseDateContact = (val: unknown): string => {
    if (!val) return '';
    if (typeof val === 'number') {
      const date = new Date((val - 25569) * 86400 * 1000);
      return date.toISOString().split('T')[0];
    }
    return String(val);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target?.result;
      const workbook = XLSX.read(data, { type: 'binary' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet) as Record<string, unknown>[];
      if (jsonData.length > 0) {
        const cols = Object.keys(jsonData[0]);
        setExcelColumns(cols); setExcelData(jsonData);
        const autoMapping: Record<string, string> = {};
        CONTACT_DB_FIELDS.forEach(f => {
          const match = cols.find(c => c === f.label || c.includes(f.label) || f.label.includes(c));
          if (match) autoMapping[f.key] = match;
        });
        setFieldMapping(autoMapping); setImportStep('mapping');
      }
    };
    reader.readAsBinaryString(file);
  };

  const mapRowToRecord = (row: Record<string, unknown>): Partial<Contact> => {
    const record: Record<string, unknown> = {};
    CONTACT_DB_FIELDS.forEach(f => {
      const col = fieldMapping[f.key];
      if (col && row[col] !== undefined) {
        let v = row[col];
        if (['billing_end_date', 'current_inspection_date', 'next_inspection_date', 'last_payment_date', 'first_organic_submission_date', 'friendly_cert_print_date'].includes(f.key)) {
          v = parseDateContact(v);
        } else if (f.key === 'outstanding_invoice_sum' || f.key === 'contract_fee') {
          v = parseFloat(String(v)) || 0;
        } else if (f.key === 'friendly_farming_coop') {
          v = v === true || v === 'true' || v === '是' || v === 'Y' || v === 1;
        } else {
          v = String(v || '').trim();
        }
        record[f.key] = v;
      }
    });
    return record as Partial<Contact>;
  };

  const executeImport = async () => {
    if (!fieldMapping.name) { alert('請至少對應「名稱」欄位'); return; }
    setImporting(true);
    try {
      let cnt = 0;
      for (const row of excelData) {
        const rec = mapRowToRecord(row);
        if (rec.name) {
          await supabase.from('contacts').upsert(rec, { onConflict: 'name' });
          cnt++;
        }
      }
      alert(`成功匯入 ${cnt} 筆聯絡人資料`); resetImport(); loadContacts();
    } catch (err) { alert('匯入失敗: ' + (err instanceof Error ? err.message : 'Unknown error')); }
    finally { setImporting(false); }
  };

  const resetImport = () => {
    setShowImport(false); setImportStep('upload'); setExcelData([]); setExcelColumns([]);
    setFieldMapping({}); if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const previewData = excelData.slice(0, 10).map(row => mapRowToRecord(row));
  const allTags = [...new Set(contacts.flatMap(c => (c.tags || '').split(',').map(t => t.trim()).filter(Boolean)))];
  const allCertUnits = [...new Set(contacts.map(c => c.certification_unit).filter(Boolean))];

  const filtered = contacts.filter(c => {
    const matchSearch = (c.name || '').includes(search) || (c.phone || '').includes(search) || (c.email || '').includes(search);
    const matchTag = !tagFilter || (c.tags || '').includes(tagFilter);
    const matchCert = !certUnitFilter || c.certification_unit === certUnitFilter;
    return matchSearch && matchTag && matchCert;
  });

  const getInitials = (name: string) => name ? name.charAt(0).toUpperCase() : '?';
  const getAvatarColor = (name: string) => {
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-yellow-500', 'bg-red-500', 'bg-teal-500'];
    const index = name ? name.charCodeAt(0) % colors.length : 0;
    return colors[index];
  };

  // Import Dialog
  if (showImport) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">從 Excel 匯入聯絡人</h2>
        <button onClick={resetImport} className="text-gray-500 hover:text-gray-700">X</button>
      </div>
      <div className="flex items-center mb-8">
        {['upload', 'mapping', 'preview'].map((step, i) => (
          <div key={step} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${importStep === step ? 'bg-emerald-600 text-white' : ['upload', 'mapping', 'preview'].indexOf(importStep) > i ? 'bg-emerald-200 text-emerald-800' : 'bg-gray-200'}`}>{i + 1}</div>
            <span className="ml-2 mr-4 text-sm">{step === 'upload' ? '上傳檔案' : step === 'mapping' ? '欄位對應' : '預覽確認'}</span>
            {i < 2 && <div className="w-12 h-0.5 bg-gray-300 mr-4" />}
          </div>
        ))}
      </div>
      {importStep === 'upload' && (
        <div className="border-2 border-dashed rounded-lg p-12 text-center">
          <input type="file" ref={fileInputRef} accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" />
          <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <button onClick={() => fileInputRef.current?.click()} className="bg-emerald-600 text-white px-6 py-3 rounded-lg">選擇 Excel 檔案</button>
        </div>
      )}
      {importStep === 'mapping' && (
        <div>
          <p className="text-gray-600 mb-4">請將 Excel 欄位對應到資料庫欄位：</p>
          <div className="grid grid-cols-2 gap-3 mb-6 max-h-96 overflow-y-auto">
            {CONTACT_DB_FIELDS.map(f => (
              <div key={f.key} className="flex items-center gap-2">
                <label className="w-36 text-sm">{f.label} {f.required && <span className="text-red-500">*</span>}</label>
                <select value={fieldMapping[f.key] || ''} onChange={e => setFieldMapping({...fieldMapping, [f.key]: e.target.value})} className="flex-1 border rounded px-2 py-1 text-sm">
                  <option value="">-- 不匯入 --</option>
                  {excelColumns.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            ))}
          </div>
          <div className="flex gap-4">
            <button onClick={() => setImportStep('upload')} className="px-4 py-2 border rounded">上一步</button>
            <button onClick={() => setImportStep('preview')} disabled={!fieldMapping.name} className="px-4 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">下一步</button>
          </div>
        </div>
      )}
      {importStep === 'preview' && (
        <div>
          <p className="text-gray-600 mb-4">預覽前 10 筆資料，共 {excelData.length} 筆：</p>
          <div className="overflow-x-auto mb-6 max-h-80 border rounded">
            <table className="w-full text-sm"><thead className="bg-gray-100 sticky top-0"><tr>
              <th className="px-2 py-1 text-left">名稱</th><th className="px-2 py-1 text-left">電話</th><th className="px-2 py-1 text-left">Email</th><th className="px-2 py-1 text-left">標籤</th>
            </tr></thead><tbody>
              {previewData.map((row, i) => <tr key={i} className="border-t">
                <td className="px-2 py-1">{row.name}</td><td className="px-2 py-1">{row.phone}</td><td className="px-2 py-1">{row.email}</td><td className="px-2 py-1">{row.tags}</td>
              </tr>)}
            </tbody></table>
          </div>
          <div className="flex gap-4">
            <button onClick={() => setImportStep('mapping')} className="px-4 py-2 border rounded">上一步</button>
            <button onClick={executeImport} disabled={importing} className="px-4 py-2 bg-emerald-600 text-white rounded disabled:opacity-50">{importing ? '匯入中...' : '確認匯入'}</button>
          </div>
        </div>
      )}
    </div></div>
  );

  // Form Dialog
  if (showForm) return (
    <div className="p-6"><div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6">{editing ? '編輯聯絡人' : '新增聯絡人'}</h2>
      <div className="grid grid-cols-3 gap-4 text-sm">
        <div><label className="block font-medium mb-1">名稱 *</label><input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">電話</label><input type="text" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">Email</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div className="col-span-2"><label className="block font-medium mb-1">地址</label><input type="text" value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">標籤</label><input type="text" value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} className="w-full border rounded px-3 py-2" placeholder="用逗號分隔" /></div>
        <div><label className="block font-medium mb-1">有機驗證單位</label><input type="text" value={form.certification_unit} onChange={e => setForm({...form, certification_unit: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">繳款方式</label><input type="text" value={form.payment_method} onChange={e => setForm({...form, payment_method: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">應收帳款總額</label><input type="number" value={form.outstanding_invoice_sum} onChange={e => setForm({...form, outstanding_invoice_sum: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">本次請款迄日</label><input type="date" value={form.billing_end_date} onChange={e => setForm({...form, billing_end_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">本次查驗日期</label><input type="date" value={form.current_inspection_date} onChange={e => setForm({...form, current_inspection_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">下次查驗日期</label><input type="date" value={form.next_inspection_date} onChange={e => setForm({...form, next_inspection_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">最近付款日期</label><input type="date" value={form.last_payment_date} onChange={e => setForm({...form, last_payment_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">第一次有機驗證送件日</label><input type="date" value={form.first_organic_submission_date} onChange={e => setForm({...form, first_organic_submission_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">友善證書列印日期</label><input type="date" value={form.friendly_cert_print_date} onChange={e => setForm({...form, friendly_cert_print_date: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">契作折扣</label><input type="text" value={form.contract_discount} onChange={e => setForm({...form, contract_discount: e.target.value})} className="w-full border rounded px-3 py-2" /></div>
        <div><label className="block font-medium mb-1">契作合約費用</label><input type="number" value={form.contract_fee} onChange={e => setForm({...form, contract_fee: parseFloat(e.target.value) || 0})} className="w-full border rounded px-3 py-2" /></div>
        <div className="flex items-center pt-6"><label className="flex items-center gap-2"><input type="checkbox" checked={form.friendly_farming_coop} onChange={e => setForm({...form, friendly_farming_coop: e.target.checked})} />友善耕作合作</label></div>
        <div className="col-span-3"><label className="block font-medium mb-1">備註</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full border rounded px-3 py-2" rows={2} /></div>
      </div>
      <div className="flex gap-4 justify-end mt-6 pt-4 border-t">
        <button onClick={() => { setShowForm(false); setForm(emptyContact); setEditing(null); }} className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
        <button onClick={handleSubmit} disabled={loading || !form.name} className="px-6 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50">{loading ? '儲存中...' : '儲存'}</button>
      </div>
    </div></div>
  );

  // Detail Modal
  if (selectedContact) return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => setSelectedContact(null)} className="mb-4 text-gray-600 hover:text-gray-800 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          返回列表
        </button>
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-start gap-6 mb-6">
            <div className={`w-20 h-20 rounded-full ${getAvatarColor(selectedContact.name)} flex items-center justify-center text-white text-3xl font-bold`}>
              {getInitials(selectedContact.name)}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold">{selectedContact.name}</h2>
              <div className="flex gap-4 text-gray-600 mt-2">
                {selectedContact.phone && <span>Tel: {selectedContact.phone}</span>}
                {selectedContact.email && <span>Email: {selectedContact.email}</span>}
              </div>
              {selectedContact.tags && (
                <div className="flex gap-2 mt-2">
                  {selectedContact.tags.split(',').map((tag, i) => (
                    <span key={i} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">{tag.trim()}</span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(selectedContact)} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">編輯</button>
              <button onClick={() => handleDelete(selectedContact.id!)} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">刪除</button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm border-t pt-4">
            <div><span className="text-gray-500">地址：</span>{selectedContact.address || '-'}</div>
            <div><span className="text-gray-500">有機驗證單位：</span>{selectedContact.certification_unit || '-'}</div>
            <div><span className="text-gray-500">繳款方式：</span>{selectedContact.payment_method || '-'}</div>
            <div><span className="text-gray-500">應收帳款總額：</span>{selectedContact.outstanding_invoice_sum || 0}</div>
            <div><span className="text-gray-500">本次查驗日期：</span>{selectedContact.current_inspection_date || '-'}</div>
            <div><span className="text-gray-500">下次查驗日期：</span>{selectedContact.next_inspection_date || '-'}</div>
            <div><span className="text-gray-500">契作折扣：</span>{selectedContact.contract_discount || '-'}</div>
            <div><span className="text-gray-500">契作合約費用：</span>{selectedContact.contract_fee || 0}</div>
            <div><span className="text-gray-500">友善耕作合作：</span>{selectedContact.friendly_farming_coop ? '是' : '否'}</div>
          </div>
          {selectedContact.notes && <div className="mt-4 p-3 bg-gray-50 rounded text-sm"><span className="text-gray-500">備註：</span>{selectedContact.notes}</div>}
          
          <div className="mt-6 pt-4 border-t">
            <h3 className="text-lg font-bold mb-4">相關土地 ({relatedLands.length})</h3>
            {relatedLands.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm"><thead className="bg-gray-100"><tr>
                  <th className="px-3 py-2 text-left">地號</th>
                  <th className="px-3 py-2 text-left">縣市</th>
                  <th className="px-3 py-2 text-left">認證類型</th>
                  <th className="px-3 py-2 text-left">面積(公頃)</th>
                  <th className="px-3 py-2 text-left">有效期限</th>
                </tr></thead><tbody>
                  {relatedLands.map(land => (
                    <tr key={land.id} className="border-t">
                      <td className="px-3 py-2">{land.land_number}</td>
                      <td className="px-3 py-2">{land.county} {land.district}</td>
                      <td className="px-3 py-2">{land.certification_type}</td>
                      <td className="px-3 py-2">{land.area_hectare}</td>
                      <td className="px-3 py-2">{land.valid_until}</td>
                    </tr>
                  ))}
                </tbody></table>
              </div>
            ) : (
              <p className="text-gray-500">此聯絡人尚無關聯土地資料</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // Main View
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">聯絡人管理</h1>
        <div className="flex gap-3">
          <button onClick={() => setShowImport(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">從Excel匯入</button>
          <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">+ 新增聯絡人</button>
        </div>
      </div>
      <div className="flex gap-4 mb-4 flex-wrap items-center">
        <input type="text" placeholder="搜尋名稱/電話/Email..." value={search} onChange={e => setSearch(e.target.value)} className="border rounded-lg px-4 py-2 w-64" />
        <select value={tagFilter} onChange={e => setTagFilter(e.target.value)} className="border rounded-lg px-4 py-2">
          <option value="">全部標籤</option>
          {allTags.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={certUnitFilter} onChange={e => setCertUnitFilter(e.target.value)} className="border rounded-lg px-4 py-2">
          <option value="">全部驗證單位</option>
          {allCertUnits.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="ml-auto flex border rounded-lg overflow-hidden">
          <button onClick={() => setViewMode('card')} className={`px-4 py-2 ${viewMode === 'card' ? 'bg-emerald-600 text-white' : 'bg-white'}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
          </button>
          <button onClick={() => setViewMode('list')} className={`px-4 py-2 ${viewMode === 'list' ? 'bg-emerald-600 text-white' : 'bg-white'}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
          </button>
        </div>
      </div>

      {viewMode === 'card' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(contact => (
            <div key={contact.id} onClick={() => handleCardClick(contact)} className="bg-white rounded-lg shadow hover:shadow-lg transition cursor-pointer p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-12 h-12 rounded-full ${getAvatarColor(contact.name)} flex items-center justify-center text-white text-lg font-bold`}>
                  {getInitials(contact.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate">{contact.name}</h3>
                  <p className="text-sm text-gray-500 truncate">{contact.phone || '-'}</p>
                </div>
              </div>
              {contact.email && <p className="text-sm text-gray-600 truncate mb-2">{contact.email}</p>}
              {contact.tags && (
                <div className="flex gap-1 flex-wrap">
                  {contact.tags.split(',').slice(0, 3).map((tag, i) => (
                    <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">{tag.trim()}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
          {filtered.length === 0 && <div className="col-span-full text-center py-12 text-gray-500">尚無聯絡人資料</div>}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full"><thead className="bg-gray-100"><tr>
            <th className="px-4 py-3 text-left">名稱</th>
            <th className="px-4 py-3 text-left">電話</th>
            <th className="px-4 py-3 text-left">Email</th>
            <th className="px-4 py-3 text-left">標籤</th>
            <th className="px-4 py-3 text-left">驗證單位</th>
            <th className="px-4 py-3 text-center">操作</th>
          </tr></thead><tbody>
            {filtered.map(contact => (
              <tr key={contact.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full ${getAvatarColor(contact.name)} flex items-center justify-center text-white text-sm font-bold`}>{getInitials(contact.name)}</div>
                    {contact.name}
                  </div>
                </td>
                <td className="px-4 py-3">{contact.phone}</td>
                <td className="px-4 py-3">{contact.email}</td>
                <td className="px-4 py-3">{contact.tags}</td>
                <td className="px-4 py-3">{contact.certification_unit}</td>
                <td className="px-4 py-3 text-center space-x-2">
                  <button onClick={() => handleCardClick(contact)} className="text-emerald-600 hover:underline">查看</button>
                  <button onClick={() => handleEdit(contact)} className="text-blue-600 hover:underline">編輯</button>
                  <button onClick={() => handleDelete(contact.id!)} className="text-red-600 hover:underline">刪除</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">尚無聯絡人資料</td></tr>}
          </tbody></table>
        </div>
      )}
      <div className="mt-4 text-sm text-gray-500">共 {filtered.length} 位聯絡人</div>
    </div>
  );
}

// Field Visits Page (extracted from original App)
function VisitsPage({ user, employees }: { user: User; employees: Employee[] }) {
  const [records, setRecords] = useState<FieldVisitRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState<FieldVisitRecord | null>(null);
  const [details, setDetails] = useState<InspectionDetail[]>([]);
  const [loading, setLoading] = useState(false);

  const emptyRecord: FieldVisitRecord = {
    farmer_name: '', phone: '', address: '', certificate_type: '友善耕作',
    certificate_year: new Date().getFullYear(), visit_purposes: [], visit_date: new Date().toISOString().split('T')[0],
    inspector_id: '', other_personnel: '', motivations: [], motivation_note: '',
    location_map: '', inspection_result: 'pending', report_pdf: '', certificate_status: ''
  };

  const [form, setForm] = useState<FieldVisitRecord>(emptyRecord);

  useEffect(() => { loadRecords(); }, []);

  const loadRecords = async () => {
    const { data } = await supabase.from('field_visit_records').select('*').order('created_at', { ascending: false });
    setRecords(data || []);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let result = 'pending';
      if (details.length > 0) {
        const allPass = details.every(d => d.result === '合格');
        const anyFail = details.some(d => d.result === '不合格');
        result = anyFail ? '不合格' : allPass ? '合格' : '待改善';
      }
      const finalForm = { ...form, inspection_result: result, certificate_status: result === '合格' ? '可核發' : '不可核發' };

      let visitId = editingRecord?.id;
      if (editingRecord) {
        await supabase.from('field_visit_records').update(finalForm).eq('id', editingRecord.id);
      } else {
        const { data } = await supabase.from('field_visit_records').insert(finalForm).select().single();
        visitId = data?.id;
      }

      if (visitId) {
        await supabase.from('inspection_details').delete().eq('visit_id', visitId);
        if (details.length > 0) {
          await supabase.from('inspection_details').insert(details.map(d => ({ ...d, visit_id: visitId })));
        }
        if (result === '合格') {
          const certNum = `CERT-${new Date().getFullYear()}-${visitId?.slice(0, 8).toUpperCase()}`;
          await supabase.from('certificates').upsert({
            visit_id: visitId,
            certificate_number: certNum,
            issue_date: new Date().toISOString().split('T')[0],
            status: 'active'
          }, { onConflict: 'visit_id' });
        }
      }

      setShowForm(false);
      setForm(emptyRecord);
      setDetails([]);
      setEditingRecord(null);
      loadRecords();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (record: FieldVisitRecord) => {
    setForm(record);
    setEditingRecord(record);
    const { data } = await supabase.from('inspection_details').select('*').eq('visit_id', record.id);
    setDetails(data || []);
    setShowForm(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'location_map') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const path = `${Date.now()}_${file.name}`;
    const url = await uploadFile(file, path);
    setForm({ ...form, [field]: url });
  };

  const handleDetailPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const files = e.target.files;
    if (!files) return;
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      const path = `details/${Date.now()}_${file.name}`;
      const url = await uploadFile(file, path);
      urls.push(url);
    }
    const newDetails = [...details];
    newDetails[index].photos = [...(newDetails[index].photos || []), ...urls];
    setDetails(newDetails);
  };

  const addDetail = () => {
    setDetails([...details, { category: '環境', item_name: '', result: '合格', notes: '', photos: [] }]);
  };

  const removeDetail = (index: number) => {
    setDetails(details.filter((_, i) => i !== index));
  };

  const generatePDF = async (record: FieldVisitRecord) => {
    await loadChineseFont();
    const { data: detailsData } = await supabase.from('inspection_details').select('*').eq('visit_id', record.id);
    const inspector = employees.find(e => e.id === record.inspector_id);
    
    const doc = createPDFWithChinese();
    doc.setFontSize(16);
    doc.text('社團法人台灣原住民族學院促進會', 105, 15, { align: 'center' });
    doc.text('田區訪視記錄報告', 105, 25, { align: 'center' });
    
    doc.setFontSize(11);
    let y = 40;
    const addLine = (label: string, value: string) => { doc.text(`${label}：${value}`, 20, y); y += 7; };
    
    addLine('農友姓名', record.farmer_name);
    addLine('聯絡電話', record.phone || '-');
    addLine('通訊地址', record.address || '-');
    addLine('證書類別', `${record.certificate_type}（第${record.certificate_year}年）`);
    addLine('訪視日期', record.visit_date);
    addLine('查核員', inspector?.name || '-');
    addLine('訪視目的', record.visit_purposes?.join('、') || '-');
    addLine('投入動機', record.motivations?.join('、') || '-');
    
    y += 5;
    doc.setFontSize(13);
    doc.text(`查核結果：${record.inspection_result || '待查核'}`, 20, y);
    y += 10;

    if (detailsData && detailsData.length > 0) {
      doc.setFontSize(12);
      doc.text('查核明細：', 20, y);
      y += 8;
      doc.setFontSize(10);
      detailsData.forEach((d: InspectionDetail, i: number) => {
        doc.text(`${i + 1}. [${d.category}] ${d.item_name}：${d.result}`, 25, y);
        y += 6;
        if (d.notes) { doc.text(`   備註：${d.notes}`, 25, y); y += 6; }
        if (y > 270) { doc.addPage(); y = 20; }
      });
    }

    doc.save(`訪視報告_${record.farmer_name}_${record.visit_date}.pdf`);
  };

  const generateCertificate = async (record: FieldVisitRecord) => {
    const { data: cert } = await supabase.from('certificates').select('*').eq('visit_id', record.id).single();
    
    const doc = createLandscapePDFWithChinese();
    doc.setDrawColor(16, 124, 65);
    doc.setLineWidth(3);
    doc.rect(10, 10, 277, 190);
    doc.setLineWidth(1);
    doc.rect(15, 15, 267, 180);
    
    doc.setFontSize(24);
    doc.setTextColor(16, 124, 65);
    doc.text('有機農業驗證證書', 148.5, 50, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text('財團法人原住民族大專院校推廣協會', 148.5, 70, { align: 'center' });
    
    doc.setFontSize(16);
    doc.text('茲證明', 148.5, 95, { align: 'center' });
    
    doc.setFontSize(22);
    doc.setTextColor(16, 124, 65);
    doc.text(record.farmer_name, 148.5, 115, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text(`已通過 ${record.certificate_type} 驗證檢查`, 148.5, 135, { align: 'center' });
    doc.text(`符合所有認證要求`, 148.5, 145, { align: 'center' });
    
    doc.setFontSize(12);
    doc.text(`證書編號: ${cert?.certificate_number || 'N/A'}`, 148.5, 165, { align: 'center' });
    doc.text(`發證日期: ${cert?.issue_date || record.visit_date}`, 148.5, 175, { align: 'center' });
    
    doc.save(`證書_${record.farmer_name}_${record.visit_date}.pdf`);
  };

  const toggleArray = (arr: string[], val: string) => 
    arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val];

  if (showForm) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-6 border-b pb-4">田區訪視記錄表</h2>

          <section className="mb-6">
            <h3 className="text-lg font-semibold mb-4 text-emerald-800 border-b-2 border-emerald-500 pb-2">一、基本資料</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">農友姓名 *</label>
                <input type="text" value={form.farmer_name} onChange={e => setForm({...form, farmer_name: e.target.value})}
                  className="w-full border rounded px-3 py-2" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">聯絡電話</label>
                <input type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                  className="w-full border rounded px-3 py-2" />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">通訊地址</label>
                <input type="text" value={form.address} onChange={e => setForm({...form, address: e.target.value})}
                  className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">證書類別</label>
                <select value={form.certificate_type} onChange={e => setForm({...form, certificate_type: e.target.value})}
                  className="w-full border rounded px-3 py-2">
                  {CERTIFICATE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">證書年度</label>
                <input type="number" value={form.certificate_year} onChange={e => setForm({...form, certificate_year: parseInt(e.target.value)})}
                  className="w-full border rounded px-3 py-2" />
              </div>
            </div>
          </section>

          <section className="mb-6">
            <h3 className="text-lg font-semibold mb-4 text-emerald-800 border-b-2 border-emerald-500 pb-2">二、訪視資訊</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">訪視日期</label>
                <input type="date" value={form.visit_date} onChange={e => setForm({...form, visit_date: e.target.value})}
                  className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">查核員</label>
                <select value={form.inspector_id} onChange={e => setForm({...form, inspector_id: e.target.value})}
                  className="w-full border rounded px-3 py-2">
                  <option value="">請選擇</option>
                  {employees.filter(e => e.role === '查核員').map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">其他人員</label>
                <input type="text" value={form.other_personnel} onChange={e => setForm({...form, other_personnel: e.target.value})}
                  className="w-full border rounded px-3 py-2" />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-2">訪視目的（可複選）</label>
                <div className="flex flex-wrap gap-3">
                  {VISIT_PURPOSES.map(p => (
                    <label key={p} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={form.visit_purposes?.includes(p)}
                        onChange={() => setForm({...form, visit_purposes: toggleArray(form.visit_purposes || [], p)})}
                        className="w-4 h-4" />
                      <span>{p}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="mb-6">
            <h3 className="text-lg font-semibold mb-4 text-emerald-800 border-b-2 border-emerald-500 pb-2">三、動機與原因</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">農民投入動機（可複選）</label>
              <div className="flex flex-wrap gap-3">
                {MOTIVATIONS.map(m => (
                  <label key={m} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.motivations?.includes(m)}
                      onChange={() => setForm({...form, motivations: toggleArray(form.motivations || [], m)})}
                      className="w-4 h-4" />
                    <span>{m === '補助' ? '希望拿到補助' : m === '環境永續' ? '希望對環境生態永續發展有幫助' : m === '收入改善' ? '希望能有好的收入' : '其他'}</span>
                  </label>
                ))}
              </div>
            </div>
            {form.motivations?.includes('其他') && (
              <div>
                <label className="block text-sm font-medium mb-1">其他說明</label>
                <textarea value={form.motivation_note} onChange={e => setForm({...form, motivation_note: e.target.value})}
                  className="w-full border rounded px-3 py-2" rows={2} />
              </div>
            )}
          </section>

          <section className="mb-6">
            <h3 className="text-lg font-semibold mb-4 text-emerald-800 border-b-2 border-emerald-500 pb-2">四、田區位置圖</h3>
            <input type="file" accept="image/*" onChange={e => handleFileUpload(e, 'location_map')} className="mb-2" />
            {form.location_map && <img src={form.location_map} alt="田區位置圖" className="max-w-md rounded border" />}
          </section>

          <section className="mb-6">
            <h3 className="text-lg font-semibold mb-4 text-emerald-800 border-b-2 border-emerald-500 pb-2">五、查核表明細</h3>
            {details.map((d, i) => (
              <div key={i} className="border rounded p-4 mb-4 bg-gray-50">
                <div className="grid grid-cols-4 gap-3 mb-3">
                  <select value={d.category} onChange={e => { const nd = [...details]; nd[i].category = e.target.value; setDetails(nd); }}
                    className="border rounded px-2 py-1">
                    {INSPECTION_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input type="text" placeholder="項目名稱" value={d.item_name}
                    onChange={e => { const nd = [...details]; nd[i].item_name = e.target.value; setDetails(nd); }}
                    className="border rounded px-2 py-1 col-span-2" />
                  <select value={d.result} onChange={e => { const nd = [...details]; nd[i].result = e.target.value; setDetails(nd); }}
                    className="border rounded px-2 py-1">
                    {RESULTS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <textarea placeholder="備註" value={d.notes}
                  onChange={e => { const nd = [...details]; nd[i].notes = e.target.value; setDetails(nd); }}
                  className="w-full border rounded px-2 py-1 mb-2" rows={2} />
                <div className="flex items-center gap-4">
                  <input type="file" multiple accept="image/*" onChange={e => handleDetailPhotoUpload(e, i)} />
                  <button onClick={() => removeDetail(i)} className="text-red-600 text-sm">移除此項</button>
                </div>
                {d.photos?.length > 0 && (
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {d.photos.map((p, j) => <img key={j} src={p} alt="" className="h-20 rounded border" />)}
                  </div>
                )}
              </div>
            ))}
            <button onClick={addDetail} className="bg-emerald-100 text-emerald-800 px-4 py-2 rounded hover:bg-emerald-200">
              + 新增查核項目
            </button>
          </section>

          <div className="flex gap-4 justify-end pt-4 border-t">
            <button onClick={() => { setShowForm(false); setForm(emptyRecord); setDetails([]); setEditingRecord(null); }}
              className="px-6 py-2 border rounded hover:bg-gray-100">取消</button>
            <button onClick={handleSubmit} disabled={loading || !form.farmer_name}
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
        <h1 className="text-2xl font-bold">田間訪視紀錄</h1>
        <button onClick={() => setShowForm(true)} className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700">
          + 新增訪視紀錄
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-emerald-600 text-white">
            <tr>
              <th className="px-4 py-3 text-left">農友姓名</th>
              <th className="px-4 py-3 text-left">電話</th>
              <th className="px-4 py-3 text-left">證書類別</th>
              <th className="px-4 py-3 text-left">訪視日期</th>
              <th className="px-4 py-3 text-left">查核結果</th>
              <th className="px-4 py-3 text-left">證書狀態</th>
              <th className="px-4 py-3 text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">{r.farmer_name}</td>
                <td className="px-4 py-3">{r.phone}</td>
                <td className="px-4 py-3">{r.certificate_type}</td>
                <td className="px-4 py-3">{r.visit_date}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded text-sm ${
                    r.inspection_result === '合格' ? 'bg-green-100 text-green-800' :
                    r.inspection_result === '待改善' ? 'bg-yellow-100 text-yellow-800' :
                    r.inspection_result === '不合格' ? 'bg-red-100 text-red-800' : 'bg-gray-100'
                  }`}>{r.inspection_result || '待查核'}</span>
                </td>
                <td className="px-4 py-3">{r.certificate_status || '-'}</td>
                <td className="px-4 py-3 text-center space-x-2">
                  <button onClick={() => handleEdit(r)} className="text-blue-600 hover:underline">編輯</button>
                  <button onClick={() => generatePDF(r)} className="text-emerald-600 hover:underline">報告</button>
                  {r.inspection_result === '合格' && (
                    <button onClick={() => generateCertificate(r)} className="text-purple-600 hover:underline">證書</button>
                  )}
                </td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">尚無訪視紀錄</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [currentPage, setCurrentPage] = useState('visits');

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setAuthLoading(false);
    };
    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) loadEmployees();
  }, [user]);

  const loadEmployees = async () => {
    const { data } = await supabase.from('employees').select('*');
    setEmployees(data || []);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-600">載入中...</div>
      </div>
    );
  }

  // Check if registrant login mode
  const urlParams = new URLSearchParams(window.location.search);
  const isRegistrantMode = urlParams.get('registrant') === '1';

  if (isRegistrantMode) {
    return <RegistrantPage />;
  }

  if (!user) {
    return <LoginPage onLogin={loadEmployees} />;
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <div className="flex-1">
        <header className="bg-white shadow px-6 py-4 flex justify-between items-center">
          <h1 className="text-lg font-semibold text-gray-800">
            {currentPage === 'visits' ? '田間訪視管理' : currentPage === 'lands' ? '土地管理' : currentPage === 'contacts' ? '聯絡人管理' : currentPage === 'vehicles' ? '車輛管理' : currentPage === 'equipment' ? '設備物品管理' : currentPage === 'documents' ? '重要文件管理' : currentPage === 'categories' ? '產品類別管理' : currentPage === 'customers' ? '客戶主檔管理' : currentPage === 'suppliers' ? '供應商主檔管理' : currentPage === 'employees' ? '員工主檔管理' : currentPage === 'warehouses' ? '倉庫主檔' : currentPage === 'inventory' ? '庫存查詢' : currentPage === 'allocations' ? '調撥作業' : currentPage === 'stocktakes' ? '盤點作業' : currentPage === 'adjustments' ? '調整作業' : currentPage === 'quotations' ? '報價單' : currentPage === 'purchases' ? '進貨單' : currentPage === 'sales' ? '銷貨單' : currentPage === 'returns' ? '退貨單' : currentPage === 'products' ? '產品主檔' : currentPage === 'members' ? '會員主檔' : currentPage === 'bom' ? 'BOM分裝表' : currentPage === 'labels' ? '標籤管理' : currentPage === 'accounts-receivable' ? '應收帳款表' : currentPage === 'accounts-payable' ? '應付帳款表' : currentPage === 'accounting-subjects' ? '會計科目表' : currentPage === 'invoice-settings' ? '電子發票設定' : currentPage === 'invoices' ? '發票記錄' : '管理'}
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{user.email}</span>
            <button onClick={handleLogout} className="text-red-600 hover:underline text-sm">登出</button>
          </div>
        </header>
        <main>
          {currentPage === 'visits' && <VisitsPage user={user} employees={employees} />}
          {currentPage === 'lands' && <LandsPage />}
          {currentPage === 'contacts' && <ContactsPage />}
          {currentPage === 'vehicles' && <VehiclesPage />}
          {currentPage === 'vehicle-maintenance' && <VehicleMaintenanceRecordsPage />}
          {currentPage === 'equipment' && <EquipmentPage />}
          {currentPage === 'equipment-maintenance' && <EquipmentMaintenanceRecordsPage />}
          {currentPage === 'documents' && <DocumentsPage />}
          {currentPage === 'categories' && <CategoriesPage />}
          {currentPage === 'customers' && <CustomersPage />}
          {currentPage === 'suppliers' && <SuppliersPage />}
          {currentPage === 'employees' && <EmployeesPage />}
          {currentPage === 'warehouses' && <WarehousesPage />}
          {currentPage === 'allocations' && <AllocationsPage />}
          {currentPage === 'stocktakes' && <StockTakesPage />}
          {currentPage === 'adjustments' && <AdjustmentsPage />}
          {currentPage === 'adjustment-reasons' && <AdjustmentReasonsPage />}
          {currentPage === 'quotations' && <QuotationsPage />}
          {currentPage === 'purchases' && <PurchaseOrdersPage />}
          {currentPage === 'sales' && <SalesOrdersPage />}
          {currentPage === 'returns' && <ReturnOrdersPage />}
          {currentPage === 'products' && <ProductsPage />}
          {currentPage === 'members' && <MembersPage />}
          {currentPage === 'inventory' && <InventoryPage />}
          {currentPage === 'packaging-records' && <PackagingRecordsPage />}
          {currentPage === 'labels' && <LabelsPage />}
          {currentPage === 'label-imports' && <LabelImportsPage />}
          {currentPage === 'label-templates' && <LabelTemplatesPage />}
          {currentPage === 'income-expense' && <IncomeExpensePage />}
          {currentPage === 'accounts-receivable' && <AccountsReceivablePage />}
          {currentPage === 'accounts-payable' && <AccountsPayablePage />}
          {currentPage === 'accounting-subjects' && <AccountingSubjectsPage />}
          {currentPage === 'payment-methods' && <PaymentMethodsPage />}
          {currentPage === 'currencies' && <CurrenciesPage />}
          {currentPage === 'invoice-settings' && <InvoiceSettingsPage />}
          {currentPage === 'invoices' && <InvoicesPage />}
          {currentPage === 'events' && <EventsPage />}
          {currentPage === 'registrations' && <RegistrationsPage />}
          {currentPage === 'receipts' && <ReceiptsPage />}
          {currentPage === 'receipt-settings' && <ReceiptSettingsPage />}
          {currentPage === 'organic-label-imports' && <OrganicLabelImportsPage />}
          {currentPage === 'organic-label-inventory' && <OrganicLabelInventoryPage />}
          {currentPage === 'organic-label-usage' && <OrganicLabelUsagePage />}
          {currentPage === 'organic-label-scrap' && <OrganicLabelScrapPage />}
          {currentPage === 'document-management' && <DocumentManagementPage />}
          {currentPage === 'customer-complaints' && <ComplaintRecordsPage />}
          {currentPage === 'product-recalls' && <RecallRecordsPage />}
          {currentPage === 'corrective-actions' && <CorrectiveActionRecordsPage />}
          {currentPage === 'personnel-hygiene' && <PersonnelHygieneRecordsPage />}
          {currentPage === 'temp-humidity' && <TempHumidityRecordsPage />}
          {currentPage === 'pest-control' && <PestControlRecordsPage />}
          {currentPage === 'expense-application' && <ExpenseApplicationPage />}
          {currentPage === 'expense-review' && <ExpenseReviewPage />}
          {currentPage === 'expense-categories' && <ExpenseCategoriesPage />}
          {currentPage === 'farmers' && <FarmersPage />}
          {currentPage === 'lands-obbo' && <LandsOBBOPage />}
          {currentPage === 'financial-dashboard' && <FinancialDashboard />}
          {currentPage === 'accounting-vouchers' && <AccountingVouchersPage />}
          {currentPage === 'journal-books' && <JournalBooksPage />}
          {currentPage === 'bom-master' && <BOMMasterPage />}
          {currentPage === 'bom-calculator' && <BOMCalculatorPage />}
          {currentPage === 'bom-processing' && <BOMProcessingPage />}
          {currentPage === 'work-orders' && <WorkOrderPage onPrintLabel={(order) => { setLabelWorkOrder(order); setCurrentPage('product-labels'); }} />}
          {currentPage === 'product-labels' && <ProductLabelPage workOrder={labelWorkOrder} />}
          {currentPage === 'field-visit-form' && <FieldVisitFormPage />}
        </main>
      </div>
    </div>
  );
}

export default App;
