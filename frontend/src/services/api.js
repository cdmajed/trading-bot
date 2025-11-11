import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth APIs
export const login = async (email, password) => {
  const response = await axios.post(`${API}/auth/login`, { email, password });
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
