# Smacc Accounting System - API Contracts

## 1. Authentication APIs

### POST /api/auth/login
- **Request**: `{ email: string, password: string }`
- **Response**: `{ success: boolean, user: UserObject, token: string }`

### POST /api/auth/logout
- **Request**: `{ }`
- **Response**: `{ success: boolean }`

## 2. Customers APIs

### GET /api/customers
- **Response**: `{ customers: CustomerObject[] }`

### POST /api/customers
- **Request**: `{ name: string, email: string, phone: string, balance: number, status: string }`
- **Response**: `{ success: boolean, customer: CustomerObject }`

### PUT /api/customers/:id
- **Request**: `{ name: string, email: string, phone: string, balance: number, status: string }`
- **Response**: `{ success: boolean, customer: CustomerObject }`

### DELETE /api/customers/:id
- **Response**: `{ success: boolean }`

## 3. Suppliers APIs

### GET /api/suppliers
- **Response**: `{ suppliers: SupplierObject[] }`

### POST /api/suppliers
- **Request**: `{ name: string, email: string, phone: string, balance: number, status: string }`
- **Response**: `{ success: boolean, supplier: SupplierObject }`

### PUT /api/suppliers/:id
- **Request**: `{ name: string, email: string, phone: string, balance: number, status: string }`
- **Response**: `{ success: boolean, supplier: SupplierObject }`

### DELETE /api/suppliers/:id
- **Response**: `{ success: boolean }`

## 4. Products APIs

### GET /api/products
- **Response**: `{ products: ProductObject[] }`

### POST /api/products
- **Request**: `{ name: string, sku: string, category: string, quantity: number, price: number, cost: number, minStock: number }`
- **Response**: `{ success: boolean, product: ProductObject }`

### PUT /api/products/:id
- **Request**: `{ name: string, sku: string, category: string, quantity: number, price: number, cost: number, minStock: number }`
- **Response**: `{ success: boolean, product: ProductObject }`

### DELETE /api/products/:id
- **Response**: `{ success: boolean }`

## 5. Invoices APIs

### GET /api/invoices
- **Response**: `{ invoices: InvoiceObject[] }`

### POST /api/invoices
- **Request**: `{ type: 'sale'|'purchase', customer: string, date: string, items: ItemObject[], total: number, status: string }`
- **Response**: `{ success: boolean, invoice: InvoiceObject }`

### GET /api/invoices/:id
- **Response**: `{ invoice: InvoiceObject }`

### PUT /api/invoices/:id/status
- **Request**: `{ status: 'paid'|'pending' }`
- **Response**: `{ success: boolean }`

## 6. Dashboard APIs

### GET /api/dashboard/stats
- **Response**: `{ totalRevenue: number, totalExpenses: number, netProfit: number, customers: number, suppliers: number, products: number, pendingInvoices: number, lowStockItems: number }`

### GET /api/dashboard/chart
- **Response**: `{ revenue: ChartData[], expenses: ChartData[] }`

### GET /api/dashboard/activities
- **Response**: `{ activities: ActivityObject[] }`

## Mock Data Replacement Plan

### Frontend Files to Update:
1. **src/pages/Dashboard.js** - Replace mockDashboardStats, mockChartData, mockRecentActivities with API calls
2. **src/pages/Customers.js** - Replace mockCustomers with API calls
3. **src/pages/Suppliers.js** - Replace mockSuppliers with API calls
4. **src/pages/Products.js** - Replace mockProducts with API calls
5. **src/pages/Invoices.js** - Replace mockInvoices with API calls
6. **src/contexts/AuthContext.js** - Implement real login API

## Database Models

### User
- id, name, email, password (hashed), role, company, createdAt

### Customer
- id, name, email, phone, balance, status, createdAt

### Supplier
- id, name, email, phone, balance, status, createdAt

### Product
- id, name, sku, category, quantity, price, cost, minStock, createdAt

### Invoice
- id, invoiceNumber, type, customer/supplier, date, items[], total, status, createdAt

### Activity
- id, type, description, timestamp, userId
