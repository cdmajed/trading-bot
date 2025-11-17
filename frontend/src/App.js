import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import { PermissionsProvider, usePermissions } from "./contexts/PermissionsContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Suppliers from "./pages/Suppliers";
import Products from "./pages/Products";
import Invoices from "./pages/Invoices";
import Employees from "./pages/Employees";
import Assets from "./pages/Assets";
import Accounting from "./pages/Accounting";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Roles from "./pages/Roles";
import Companies from "./pages/Companies";
import Integrations from "./pages/Integrations";
import FuelStation from "./pages/FuelStation";
import FuelPumps from "./pages/FuelPumps";
import FuelTanks from "./pages/FuelTanks";
import FuelSales from "./pages/FuelSalesNew";
import FuelPurchases from "./pages/FuelPurchases";
import FuelShifts from "./pages/FuelShifts";
import CustomerCreditReport from "./pages/CustomerCreditReport";
import IssueInvoice from "./pages/IssueInvoice";
import InvoicesHistory from "./pages/InvoicesHistory";
import FuelStationReports from "./pages/FuelStationReports";
import Users from "./pages/Users";
import BackupManagement from "./pages/BackupManagement";
import BankAccounts from "./pages/BankAccounts";
import FinancialSummary from "./pages/FinancialSummary";
import CustomerDetails from "./pages/CustomerDetails";
import SupplierDetails from "./pages/SupplierDetails";
import Inventory from "./pages/Inventory";
import Licenses from "./pages/Licenses";
import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import { Toaster } from "./components/ui/toaster";

const ProtectedRoute = ({ children, pageName }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const { canAccessPage } = usePermissions();
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  // Check page-specific permissions if pageName is provided
  if (pageName && !canAccessPage(pageName)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">🚫</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">غير مصرح لك بالوصول</h1>
          <p className="text-gray-600 mb-4">ليس لديك صلاحية للوصول إلى هذه الصفحة</p>
          <button 
            onClick={() => window.history.back()} 
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            العودة
          </button>
        </div>
      </div>
    );
  }
  
  return children;
};

const MainLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto bg-gray-50">
          {children}
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <PermissionsProvider>
        <LanguageProvider>
          <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Dashboard />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers"
              element={
                <ProtectedRoute pageName="customers">
                  <MainLayout>
                    <Customers />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/:customerId/report"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <CustomerCreditReport />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/suppliers"
              element={
                <ProtectedRoute pageName="suppliers">
                  <MainLayout>
                    <Suppliers />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/products"
              element={
                <ProtectedRoute pageName="products">
                  <MainLayout>
                    <Products />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/invoices"
              element={
                <ProtectedRoute pageName="invoices">
                  <MainLayout>
                    <Invoices />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Reports />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/employees"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Employees />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/assets"
              element={
                <ProtectedRoute pageName="assets">
                  <MainLayout>
                    <Assets />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/accounting"
              element={
                <ProtectedRoute pageName="accounting">
                  <MainLayout>
                    <Accounting />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/roles"
              element={
                <ProtectedRoute pageName="roles">
                  <MainLayout>
                    <Roles />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <ProtectedRoute pageName="users">
                  <MainLayout>
                    <Users />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/companies"
              element={
                <ProtectedRoute pageName="companies">
                  <MainLayout>
                    <Companies />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Settings />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/integrations"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Integrations />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/fuel-station"
              element={
                <ProtectedRoute pageName="fuel-station">
                  <MainLayout>
                    <FuelStation />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/fuel-station/pumps"
              element={
                <ProtectedRoute pageName="fuel-pumps">
                  <MainLayout>
                    <FuelPumps />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/fuel-station/tanks"
              element={
                <ProtectedRoute pageName="fuel-tanks">
                  <MainLayout>
                    <FuelTanks />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/fuel-station/sales"
              element={
                <ProtectedRoute pageName="fuel-sales">
                  <MainLayout>
                    <FuelSales />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/fuel-station/purchases"
              element={
                <ProtectedRoute pageName="fuel-purchases">
                  <MainLayout>
                    <FuelPurchases />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/fuel-station/shifts"
              element={
                <ProtectedRoute pageName="fuel-shifts">
                  <MainLayout>
                    <FuelShifts />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/fuel-station/issue-invoice"
              element={
                <ProtectedRoute pageName="issue-invoice">
                  <MainLayout>
                    <IssueInvoice />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/fuel-station/invoices"
              element={
                <ProtectedRoute pageName="invoices-history">
                  <MainLayout>
                    <InvoicesHistory />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/fuel-station/reports"
              element={
                <ProtectedRoute pageName="fuel-station-reports">
                  <MainLayout>
                    <FuelStationReports />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/bank-accounts"
              element={
                <ProtectedRoute pageName="bank-accounts">
                  <MainLayout>
                    <BankAccounts />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/financial-summary"
              element={
                <ProtectedRoute pageName="financial-summary">
                  <MainLayout>
                    <FinancialSummary />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/:customerId"
              element={
                <ProtectedRoute pageName="customers">
                  <MainLayout>
                    <CustomerDetails />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/suppliers/:supplierId"
              element={
                <ProtectedRoute pageName="suppliers">
                  <MainLayout>
                    <SupplierDetails />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/inventory"
              element={
                <ProtectedRoute pageName="inventory">
                  <MainLayout>
                    <Inventory />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<Navigate to="/login" />} />
          </Routes>
          <Toaster />
        </BrowserRouter>
        </LanguageProvider>
      </PermissionsProvider>
    </AuthProvider>
  );
}

export default App;
