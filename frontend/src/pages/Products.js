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

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-lg">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{t('products')}</h1>
        <Button onClick={() => setDialogOpen(true)} className="bg-[#1e5a8e] hover:bg-[#16486f] gap-2 w-full sm:w-auto">
          <Plus size={20} />
          <span className="hidden sm:inline">{t('addProduct')}</span>
          <span className="sm:hidden">{language === 'ar' ? 'إضافة' : 'Add'}</span>
        </Button>
      </div>

      <AddProductDialog 
        open={dialogOpen} 
        onOpenChange={setDialogOpen}
        onSuccess={loadProducts}
      />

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
                    {product.price.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
                  </TableCell>
                  <TableCell>
                    {product.cost.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-2">
                      <Button variant="ghost" size="icon" className="hover:bg-blue-50 hover:text-blue-600">
                        <Edit size={16} />
                      </Button>
                      <Button variant="ghost" size="icon" className="hover:bg-red-50 hover:text-red-600">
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
    </div>
  );
};

export default Products;