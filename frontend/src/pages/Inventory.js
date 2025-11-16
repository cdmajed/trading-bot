import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import axios from 'axios';
import { useToast } from '../hooks/use-toast';
import {
  Package,
  AlertTriangle,
  XCircle,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  Plus,
  Search,
  Filter
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const Inventory = () => {
  const { language } = useLanguage();
  const { toast } = useToast();
  const apiUrl = process.env.REACT_APP_BACKEND_URL;

  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [movements, setMovements] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [searchTerm, filterStatus, products]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [overviewRes, productsRes] = await Promise.all([
        axios.get(`${apiUrl}/api/inventory/overview`),
        axios.get(`${apiUrl}/api/inventory/products`)
      ]);
      
      setOverview(overviewRes.data);
      setProducts(productsRes.data.products);
      setMovements(overviewRes.data.recentMovements || []);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل تحميل البيانات' : 'Failed to load data'
      });
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = products;

    // تصفية حسب البحث
    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // تصفية حسب الحالة
    if (filterStatus !== 'all') {
      filtered = filtered.filter(p => p.stockStatus === filterStatus);
    }

    setFilteredProducts(filtered);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR'
    }).format(amount || 0);
  };

  const getStatusBadge = (status) => {
    const badges = {
      in_stock: {
        bg: 'bg-green-100',
        text: 'text-green-800',
        label: language === 'ar' ? 'متوفر' : 'In Stock',
        icon: <CheckCircle className="h-4 w-4" />
      },
      low_stock: {
        bg: 'bg-orange-100',
        text: 'text-orange-800',
        label: language === 'ar' ? 'كمية منخفضة' : 'Low Stock',
        icon: <AlertTriangle className="h-4 w-4" />
      },
      out_of_stock: {
        bg: 'bg-red-100',
        text: 'text-red-800',
        label: language === 'ar' ? 'نفذ' : 'Out of Stock',
        icon: <XCircle className="h-4 w-4" />
      }
    };

    const badge = badges[status] || badges.in_stock;
    
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${badge.bg} ${badge.text}`}>
        {badge.icon}
        {badge.label}
      </span>
    );
  };

  const getMovementIcon = (type) => {
    if (type === 'addition' || type === 'purchase' || type === 'return') {
      return <TrendingUp className="h-4 w-4 text-green-600" />;
    }
    return <TrendingDown className="h-4 w-4 text-red-600" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          {language === 'ar' ? '📦 إدارة المخزون' : '📦 Inventory Management'}
        </h1>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {language === 'ar' ? 'إجمالي المنتجات' : 'Total Products'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold">{overview?.summary?.totalProducts || 0}</p>
              <Package className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {language === 'ar' ? 'متوفر' : 'In Stock'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-green-600">{overview?.summary?.inStock || 0}</p>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {language === 'ar' ? 'كمية منخفضة' : 'Low Stock'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-orange-600">{overview?.summary?.lowStock || 0}</p>
              <AlertTriangle className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {language === 'ar' ? 'نفذ' : 'Out of Stock'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-red-600">{overview?.summary?.outOfStock || 0}</p>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {language === 'ar' ? 'قيمة المخزون' : 'Stock Value'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-xl font-bold">{formatCurrency(overview?.summary?.totalValue)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="products" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="products">
            {language === 'ar' ? 'المنتجات' : 'Products'}
          </TabsTrigger>
          <TabsTrigger value="alerts">
            {language === 'ar' ? 'التنبيهات' : 'Alerts'} 
            {(overview?.summary?.lowStock + overview?.summary?.outOfStock > 0) && (
              <span className="ml-2 bg-red-500 text-white rounded-full px-2 py-0.5 text-xs">
                {overview?.summary?.lowStock + overview?.summary?.outOfStock}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="movements">
            {language === 'ar' ? 'آخر الحركات' : 'Recent Movements'}
          </TabsTrigger>
        </TabsList>

        {/* Products Tab */}
        <TabsContent value="products">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>{language === 'ar' ? 'قائمة المنتجات' : 'Products List'}</CardTitle>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder={language === 'ar' ? 'بحث...' : 'Search...'}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="border rounded-md px-3 py-2"
                  >
                    <option value="all">{language === 'ar' ? 'الكل' : 'All'}</option>
                    <option value="in_stock">{language === 'ar' ? 'متوفر' : 'In Stock'}</option>
                    <option value="low_stock">{language === 'ar' ? 'منخفض' : 'Low Stock'}</option>
                    <option value="out_of_stock">{language === 'ar' ? 'نفذ' : 'Out of Stock'}</option>
                  </select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{language === 'ar' ? 'المنتج' : 'Product'}</TableHead>
                    <TableHead>{language === 'ar' ? 'SKU' : 'SKU'}</TableHead>
                    <TableHead>{language === 'ar' ? 'الفئة' : 'Category'}</TableHead>
                    <TableHead>{language === 'ar' ? 'الكمية' : 'Quantity'}</TableHead>
                    <TableHead>{language === 'ar' ? 'الحد الأدنى' : 'Min Qty'}</TableHead>
                    <TableHead>{language === 'ar' ? 'السعر' : 'Price'}</TableHead>
                    <TableHead>{language === 'ar' ? 'القيمة' : 'Value'}</TableHead>
                    <TableHead>{language === 'ar' ? 'الحالة' : 'Status'}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                        {language === 'ar' ? 'لا توجد منتجات' : 'No products found'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProducts.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>{product.sku}</TableCell>
                        <TableCell>{product.category}</TableCell>
                        <TableCell className="font-bold">
                          {product.quantity} {product.unit || ''}
                        </TableCell>
                        <TableCell>{product.minimumQuantity || 10}</TableCell>
                        <TableCell>{formatCurrency(product.price)}</TableCell>
                        <TableCell className="font-semibold">
                          {formatCurrency(product.quantity * product.price)}
                        </TableCell>
                        <TableCell>{getStatusBadge(product.stockStatus)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alerts Tab */}
        <TabsContent value="alerts">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'تنبيهات المخزون' : 'Inventory Alerts'}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Out of Stock */}
                {overview?.alerts?.outOfStockProducts?.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-red-600 mb-2 flex items-center gap-2">
                      <XCircle className="h-5 w-5" />
                      {language === 'ar' ? 'نفذ من المخزون' : 'Out of Stock'}
                    </h3>
                    <div className="space-y-2">
                      {overview.alerts.outOfStockProducts.map((product) => (
                        <div key={product.id} className="bg-red-50 border border-red-200 rounded-lg p-3">
                          <p className="font-medium">{product.name}</p>
                          <p className="text-sm text-gray-600">SKU: {product.sku}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Low Stock */}
                {overview?.alerts?.lowStockProducts?.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-orange-600 mb-2 flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5" />
                      {language === 'ar' ? 'كمية منخفضة' : 'Low Stock'}
                    </h3>
                    <div className="space-y-2">
                      {overview.alerts.lowStockProducts.map((product) => (
                        <div key={product.id} className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="font-medium">{product.name}</p>
                              <p className="text-sm text-gray-600">SKU: {product.sku}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-orange-600">
                                {product.quantity} {language === 'ar' ? 'متبقي' : 'left'}
                              </p>
                              <p className="text-xs text-gray-600">
                                {language === 'ar' ? 'الحد الأدنى:' : 'Min:'} {product.minimumQuantity || 10}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {overview?.alerts?.lowStockProducts?.length === 0 && 
                 overview?.alerts?.outOfStockProducts?.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle className="h-12 w-12 mx-auto mb-3 text-green-500" />
                    <p>{language === 'ar' ? 'لا توجد تنبيهات! جميع المنتجات متوفرة 🎉' : 'No alerts! All products are in stock 🎉'}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Movements Tab */}
        <TabsContent value="movements">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'آخر حركات المخزون' : 'Recent Stock Movements'}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{language === 'ar' ? 'التاريخ' : 'Date'}</TableHead>
                    <TableHead>{language === 'ar' ? 'المنتج' : 'Product'}</TableHead>
                    <TableHead>{language === 'ar' ? 'النوع' : 'Type'}</TableHead>
                    <TableHead>{language === 'ar' ? 'الكمية' : 'Quantity'}</TableHead>
                    <TableHead>{language === 'ar' ? 'بواسطة' : 'By'}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {movements.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                        {language === 'ar' ? 'لا توجد حركات' : 'No movements found'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    movements.map((movement, index) => (
                      <TableRow key={index}>
                        <TableCell>{new Date(movement.createdAt).toLocaleDateString('ar-SA')}</TableCell>
                        <TableCell>{movement.productName}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getMovementIcon(movement.movementType)}
                            {movement.movementType}
                          </div>
                        </TableCell>
                        <TableCell className="font-bold">{movement.quantity}</TableCell>
                        <TableCell>{movement.createdBy}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Inventory;
