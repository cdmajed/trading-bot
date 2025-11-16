import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { getProducts } from '../services/api';
import { Plus, Search, Edit, Trash2, AlertCircle, Upload, Download, FileDown } from 'lucide-react';
import AddProductDialog from '../components/dialogs/AddProductDialog';
import axios from 'axios';
import { useToast } from '../hooks/use-toast';

const Products = () => {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  
  const apiUrl = process.env.REACT_APP_BACKEND_URL;

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle Export
  const handleExport = async () => {
    try {
      const response = await axios.get(`${apiUrl}/api/products/export`, {
        responseType: 'blob'
      });
      
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `products_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم تصدير المنتجات بنجاح' : 'Products exported successfully'
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل تصدير المنتجات' : 'Failed to export products'
      });
    }
  };

  // Handle Download Template
  const handleDownloadTemplate = async () => {
    try {
      const response = await axios.get(`${apiUrl}/api/products/export/template`, {
        responseType: 'blob'
      });
      
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'products_template.csv';
      link.click();
      
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم تنزيل القالب' : 'Template downloaded'
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل تنزيل القالب' : 'Failed to download template'
      });
    }
  };

  // Handle File Selection
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file && (file.type === 'text/csv' || file.name.endsWith('.csv'))) {
      setSelectedFile(file);
    } else {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'يرجى اختيار ملف CSV فقط' : 'Please select a CSV file only'
      });
    }
  };

  // Handle Import
  const handleImport = async () => {
    if (!selectedFile) {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'يرجى اختيار ملف' : 'Please select a file'
      });
      return;
    }

    setImporting(true);
    
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      
      const response = await axios.post(`${apiUrl}/api/products/import`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: response.data.message || (language === 'ar' 
          ? `تم استيراد ${response.data.imported} منتج` 
          : `Imported ${response.data.imported} products`)
      });
      
      // Show errors if any
      if (response.data.errors && response.data.errors.length > 0) {
        console.warn('Import errors:', response.data.errors);
      }
      
      setImportDialogOpen(false);
      setSelectedFile(null);
      loadProducts();
      
    } catch (error) {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || (language === 'ar' 
          ? 'فشل استيراد المنتجات' 
          : 'Failed to import products')
      });
    } finally {
      setImporting(false);
    }
  };

  // Handle Edit
  const handleEdit = (product) => {
    setEditingProduct(product);
    setDialogOpen(true);
  };

  // Handle Delete
  const handleDelete = async (productId) => {
    try {
      await axios.delete(`${apiUrl}/api/products/${productId}`);
      
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم حذف المنتج بنجاح' : 'Product deleted successfully'
      });
      
      setDeleteConfirmOpen(false);
      setProductToDelete(null);
      loadProducts();
      
    } catch (error) {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || (language === 'ar' 
          ? 'فشل حذف المنتج' 
          : 'Failed to delete product')
      });
    }
  };

  // Confirm Delete
  const confirmDelete = (product) => {
    setProductToDelete(product);
    setDeleteConfirmOpen(true);
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-lg">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-4 lg:space-y-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{t('products')}</h1>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button 
            onClick={handleExport} 
            variant="outline" 
            className="gap-2 flex-1 sm:flex-initial"
          >
            <Download size={18} />
            <span>{language === 'ar' ? 'تصدير' : 'Export'}</span>
          </Button>
          <Button 
            onClick={() => setImportDialogOpen(true)} 
            variant="outline" 
            className="gap-2 flex-1 sm:flex-initial"
          >
            <Upload size={18} />
            <span>{language === 'ar' ? 'استيراد' : 'Import'}</span>
          </Button>
          <Button 
            onClick={() => setDialogOpen(true)} 
            className="bg-[#1e5a8e] hover:bg-[#16486f] gap-2 flex-1 sm:flex-initial"
          >
            <Plus size={20} />
            <span>{language === 'ar' ? 'إضافة' : 'Add'}</span>
          </Button>
        </div>
      </div>

      <AddProductDialog 
        open={dialogOpen} 
        onOpenChange={setDialogOpen}
        editingProduct={editingProduct}
        onClose={() => {
          setDialogOpen(false);
          setEditingProduct(null);
          loadProducts();
        }}
      />

      {/* Delete Confirmation Dialog */}
      {deleteConfirmOpen && productToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-red-100 p-3 rounded-full">
                <AlertCircle className="h-6 w-6 text-red-600" />
              </div>
              <h2 className="text-xl font-bold">
                {language === 'ar' ? 'تأكيد الحذف' : 'Confirm Delete'}
              </h2>
            </div>
            
            <p className="text-gray-600 mb-6">
              {language === 'ar' 
                ? `هل أنت متأكد من حذف المنتج "${productToDelete.name}"؟ هذا الإجراء لا يمكن التراجع عنه.`
                : `Are you sure you want to delete "${productToDelete.name}"? This action cannot be undone.`
              }
            </p>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setDeleteConfirmOpen(false);
                  setProductToDelete(null);
                }}
                className="flex-1"
              >
                {language === 'ar' ? 'إلغاء' : 'Cancel'}
              </Button>
              <Button
                onClick={() => handleDelete(productToDelete.id)}
                className="flex-1 bg-red-600 hover:bg-red-700"
              >
                {language === 'ar' ? 'حذف' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className={`absolute ${language === 'ar' ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 text-gray-400`} size={20} />
              <Input
                placeholder={t('search')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={language === 'ar' ? 'pr-10' : 'pl-10'}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('productName')}</TableHead>
                <TableHead>{t('sku')}</TableHead>
                <TableHead>{t('category')}</TableHead>
                <TableHead>{t('quantity')}</TableHead>
                <TableHead>{t('price')}</TableHead>
                <TableHead>{t('cost')}</TableHead>
                <TableHead className="text-center">{t('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => (
                <TableRow key={product.id} className="hover:bg-gray-50">
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{product.sku}</Badge>
                  </TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {product.quantity < product.minStock && (
                        <AlertCircle size={16} className="text-red-600" />
                      )}
                      <span className={product.quantity < product.minStock ? 'text-red-600 font-semibold' : ''}>
                        {product.quantity}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold text-green-600">
                    {(product.price || 0).toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
                  </TableCell>
                  <TableCell>
                    {(product.cost || 0).toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="hover:bg-blue-50 hover:text-blue-600"
                        onClick={() => handleEdit(product)}
                        title={language === 'ar' ? 'تعديل' : 'Edit'}
                      >
                        <Edit size={16} />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="hover:bg-red-50 hover:text-red-600"
                        onClick={() => confirmDelete(product)}
                        title={language === 'ar' ? 'حذف' : 'Delete'}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Import Dialog */}
      {importDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <h2 className="text-xl font-bold mb-4">
              {language === 'ar' ? 'استيراد المنتجات' : 'Import Products'}
            </h2>
            
            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="mx-auto h-12 w-12 text-gray-400 mb-2" />
                <p className="text-sm text-gray-600 mb-2">
                  {language === 'ar' 
                    ? 'اختر ملف CSV للاستيراد' 
                    : 'Select CSV file to import'}
                </p>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  {language === 'ar' ? 'اختر ملف' : 'Choose File'}
                </label>
                {selectedFile && (
                  <p className="mt-2 text-sm text-green-600">
                    ✓ {selectedFile.name}
                  </p>
                )}
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800 mb-2">
                  {language === 'ar' 
                    ? '💡 نصيحة: قم بتنزيل القالب أولاً' 
                    : '💡 Tip: Download template first'}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadTemplate}
                  className="gap-2"
                >
                  <FileDown size={16} />
                  {language === 'ar' ? 'تنزيل القالب' : 'Download Template'}
                </Button>
              </div>

              <div className="text-sm text-gray-600">
                <p className="font-semibold mb-1">
                  {language === 'ar' ? 'تنسيق الملف المطلوب:' : 'Required format:'}
                </p>
                <ul className="list-disc list-inside space-y-1 text-xs">
                  <li>{language === 'ar' ? 'ملف CSV بترميز UTF-8' : 'CSV file with UTF-8 encoding'}</li>
                  <li>{language === 'ar' ? 'الأعمدة: name, category, price, quantity, unit' : 'Columns: name, category, price, quantity, unit'}</li>
                  <li>{language === 'ar' ? 'سيتم تحديث المنتجات الموجودة' : 'Existing products will be updated'}</li>
                </ul>
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => {
                  setImportDialogOpen(false);
                  setSelectedFile(null);
                }}
                className="flex-1"
                disabled={importing}
              >
                {language === 'ar' ? 'إلغاء' : 'Cancel'}
              </Button>
              <Button
                onClick={handleImport}
                disabled={!selectedFile || importing}
                className="flex-1 bg-[#1e5a8e] hover:bg-[#16486f]"
              >
                {importing 
                  ? (language === 'ar' ? 'جاري الاستيراد...' : 'Importing...')
                  : (language === 'ar' ? 'استيراد' : 'Import')
                }
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;