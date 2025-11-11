import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth APIs
export const login = async (username, password) => {
  const response = await axios.post(`${API}/auth/login`, { username, password });
  return response.data;
};

export const logout = async () => {
  const response = await axios.post(`${API}/auth/logout`);
  return response.data;
};

// Customer APIs
export const getCustomers = async () => {
  const response = await axios.get(`${API}/customers`);
  return response.data.customers;
};

export const createCustomer = async (customerData) => {
  const response = await axios.post(`${API}/customers`, customerData);
  return response.data;
};

export const updateCustomer = async (id, customerData) => {
  const response = await axios.put(`${API}/customers/${id}`, customerData);
  return response.data;
};

export const deleteCustomer = async (id) => {
  const response = await axios.delete(`${API}/customers/${id}`);
  return response.data;
};

// Supplier APIs
export const getSuppliers = async () => {
  const response = await axios.get(`${API}/suppliers`);
  return response.data.suppliers;
};

export const createSupplier = async (supplierData) => {
  const response = await axios.post(`${API}/suppliers`, supplierData);
  return response.data;
};

export const updateSupplier = async (id, supplierData) => {
  const response = await axios.put(`${API}/suppliers/${id}`, supplierData);
  return response.data;
};

export const deleteSupplier = async (id) => {
  const response = await axios.delete(`${API}/suppliers/${id}`);
  return response.data;
};

// Product APIs
export const getProducts = async () => {
  const response = await axios.get(`${API}/products`);
  return response.data.products;
};

export const createProduct = async (productData) => {
  const response = await axios.post(`${API}/products`, productData);
  return response.data;
};

export const updateProduct = async (id, productData) => {
  const response = await axios.put(`${API}/products/${id}`, productData);
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await axios.delete(`${API}/products/${id}`);
  return response.data;
};

// Invoice APIs
export const getInvoices = async () => {
  const response = await axios.get(`${API}/invoices`);
  return response.data.invoices;
};

export const createInvoice = async (invoiceData) => {
  const response = await axios.post(`${API}/invoices`, invoiceData);
  return response.data;
};

export const getInvoice = async (id) => {
  const response = await axios.get(`${API}/invoices/${id}`);
  return response.data.invoice;
};

export const updateInvoiceStatus = async (id, status) => {
  const response = await axios.put(`${API}/invoices/${id}/status`, { status });
  return response.data;
};

// Dashboard APIs
export const getDashboardStats = async () => {
  const response = await axios.get(`${API}/dashboard/stats`);
  return response.data;
};

export const getChartData = async () => {
  const response = await axios.get(`${API}/dashboard/chart`);
  return response.data;
};

export const getRecentActivities = async () => {
  const response = await axios.get(`${API}/dashboard/activities`);
  return response.data.activities;
};

// Employee APIs
export const getEmployees = async () => {
  const response = await axios.get(`${API}/employees`);
  return response.data.employees;
};

export const createEmployee = async (employeeData) => {
  const response = await axios.post(`${API}/employees`, employeeData);
  return response.data;
};

export const updateEmployee = async (id, employeeData) => {
  const response = await axios.put(`${API}/employees/${id}`, employeeData);
  return response.data;
};

export const deleteEmployee = async (id) => {
  const response = await axios.delete(`${API}/employees/${id}`);
  return response.data;
};

// Asset APIs
export const getAssets = async () => {
  const response = await axios.get(`${API}/assets`);
  return response.data.assets;
};

export const createAsset = async (assetData) => {
  const response = await axios.post(`${API}/assets`, assetData);
  return response.data;
};

export const updateAsset = async (id, assetData) => {
  const response = await axios.put(`${API}/assets/${id}`, assetData);
  return response.data;
};

export const deleteAsset = async (id) => {
  const response = await axios.delete(`${API}/assets/${id}`);
  return response.data;
};

// Accounting APIs
export const getAccounts = async () => {
  const response = await axios.get(`${API}/accounting/accounts`);
  return response.data.accounts;
};

export const createAccount = async (accountData) => {
  const response = await axios.post(`${API}/accounting/accounts`, accountData);
  return response.data;
};

export const getJournalEntries = async () => {
  const response = await axios.get(`${API}/accounting/entries`);
  return response.data.entries;
};

export const createJournalEntry = async (entryData) => {
  const response = await axios.post(`${API}/accounting/entries`, entryData);
  return response.data;
};

export const postJournalEntry = async (entryId) => {
  const response = await axios.put(`${API}/accounting/entries/${entryId}/post`);
  return response.data;
};

export const getTrialBalance = async () => {
  const response = await axios.get(`${API}/accounting/trial-balance`);
  return response.data;
};

export const getIncomeStatement = async () => {
  const response = await axios.get(`${API}/accounting/income-statement`);
  return response.data;
};

export const getBalanceSheet = async () => {
  const response = await axios.get(`${API}/accounting/balance-sheet`);
  return response.data;
};

// Role APIs
export const getRoles = async () => {
  const response = await axios.get(`${API}/roles`);
  return response.data.roles;
};

export const createRole = async (roleData) => {
  const response = await axios.post(`${API}/roles`, roleData);
  return response.data;
};

export const updateRole = async (id, roleData) => {
  const response = await axios.put(`${API}/roles/${id}`, roleData);
  return response.data;
};

export const deleteRole = async (id) => {
  const response = await axios.delete(`${API}/roles/${id}`);
  return response.data;
};

// Company APIs
export const getCompanies = async () => {
  const response = await axios.get(`${API}/companies`);
  return response.data.companies;
};

export const createCompany = async (companyData) => {
  const response = await axios.post(`${API}/companies`, companyData);
  return response.data;
};

export const updateCompany = async (id, companyData) => {
  const response = await axios.put(`${API}/companies/${id}`, companyData);
  return response.data;
};

export const deleteCompany = async (id) => {
  const response = await axios.delete(`${API}/companies/${id}`);
  return response.data;
};
