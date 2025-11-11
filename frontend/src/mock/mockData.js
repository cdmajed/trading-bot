// Mock data for Smacc Accounting System

export const mockUser = {
  id: '1',
  name: 'أحمد محمد',
  email: 'admin@smacc.com',
  role: 'admin',
  company: 'شركة النجاح التجارية',
  avatar: null
};

export const mockCustomers = [
  { id: '1', name: 'محمد علي', email: 'mohammed@example.com', phone: '+966501234567', balance: 15000, status: 'active' },
  { id: '2', name: 'سارة أحمد', email: 'sara@example.com', phone: '+966502345678', balance: 8500, status: 'active' },
  { id: '3', name: 'خالد عبدالله', email: 'khaled@example.com', phone: '+966503456789', balance: -2000, status: 'inactive' },
  { id: '4', name: 'فاطمة حسن', email: 'fatima@example.com', phone: '+966504567890', balance: 12000, status: 'active' },
  { id: '5', name: 'عمر يوسف', email: 'omar@example.com', phone: '+966505678901', balance: 5000, status: 'active' }
];

export const mockSuppliers = [
  { id: '1', name: 'مؤسسة الإمداد', email: 'supply@example.com', phone: '+966511234567', balance: 25000, status: 'active' },
  { id: '2', name: 'شركة التوريدات الحديثة', email: 'modern@example.com', phone: '+966512345678', balance: 18000, status: 'active' },
  { id: '3', name: 'مصنع الجودة', email: 'quality@example.com', phone: '+966513456789', balance: 32000, status: 'active' }
];

export const mockProducts = [
  { id: '1', name: 'لابتوب HP', sku: 'LAP-001', category: 'إلكترونيات', quantity: 15, price: 3500, cost: 2800, minStock: 5 },
  { id: '2', name: 'طابعة Canon', sku: 'PRT-001', category: 'إلكترونيات', quantity: 8, price: 1200, cost: 900, minStock: 3 },
  { id: '3', name: 'مكتب خشبي', sku: 'FUR-001', category: 'أثاث', quantity: 12, price: 2500, cost: 1800, minStock: 5 },
  { id: '4', name: 'كرسي مكتب', sku: 'FUR-002', category: 'أثاث', quantity: 25, price: 800, cost: 500, minStock: 10 },
  { id: '5', name: 'شاشة Samsung 27"', sku: 'MON-001', category: 'إلكترونيات', quantity: 20, price: 1500, cost: 1100, minStock: 8 }
];

export const mockInvoices = [
  {
    id: 'INV-001',
    type: 'sale',
    customer: 'محمد علي',
    date: '2025-01-10',
    total: 7000,
    status: 'paid',
    items: [
      { product: 'لابتوب HP', quantity: 2, price: 3500 }
    ]
  },
  {
    id: 'INV-002',
    type: 'sale',
    customer: 'سارة أحمد',
    date: '2025-01-09',
    total: 2400,
    status: 'pending',
    items: [
      { product: 'طابعة Canon', quantity: 2, price: 1200 }
    ]
  },
  {
    id: 'INV-003',
    type: 'purchase',
    customer: 'مؤسسة الإمداد',
    date: '2025-01-08',
    total: 14000,
    status: 'paid',
    items: [
      { product: 'لابتوب HP', quantity: 5, price: 2800 }
    ]
  }
];

export const mockDashboardStats = {
  totalRevenue: 125000,
  totalExpenses: 85000,
  netProfit: 40000,
  customers: 150,
  suppliers: 45,
  products: 320,
  pendingInvoices: 12,
  lowStockItems: 8
};

export const mockRecentActivities = [
  { id: '1', type: 'invoice', description: 'فاتورة مبيعات جديدة #INV-045', time: 'منذ 5 دقائق' },
  { id: '2', type: 'payment', description: 'دفعة مستلمة من محمد علي', time: 'منذ 15 دقيقة' },
  { id: '3', type: 'customer', description: 'عميل جديد: سارة أحمد', time: 'منذ ساعة' },
  { id: '4', type: 'product', description: 'تحديث مخزون: لابتوب HP', time: 'منذ 2 ساعة' }
];

export const mockChartData = {
  revenue: [
    { month: 'يناير', value: 45000 },
    { month: 'فبراير', value: 52000 },
    { month: 'مارس', value: 48000 },
    { month: 'أبريل', value: 61000 },
    { month: 'مايو', value: 55000 },
    { month: 'يونيو', value: 67000 }
  ],
  expenses: [
    { month: 'يناير', value: 32000 },
    { month: 'فبراير', value: 38000 },
    { month: 'مارس', value: 35000 },
    { month: 'أبريل', value: 42000 },
    { month: 'مايو', value: 39000 },
    { month: 'يونيو', value: 45000 }
  ]
};