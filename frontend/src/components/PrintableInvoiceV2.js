import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

const PrintableInvoiceV2 = ({ invoiceData, qrCodeUrl, onClose }) => {
  const { language } = useLanguage();
  const [printType, setPrintType] = useState('a4'); // 'a4' or 'thermal'

  useEffect(() => {
    // تحميل CSS للطباعة
    const style = document.createElement('style');
    style.id = 'print-styles';
    style.textContent = `
      @media print {
        body * {
          visibility: hidden !important;
        }
        
        #invoice-print-area,
        #invoice-print-area * {
          visibility: visible !important;
        }
        
        #invoice-print-area {
          position: absolute !important;
          left: 0 !important;
          top: 0 !important;
          width: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
        }
        
        .no-print {
          display: none !important;
        }
        
        @page {
          size: ${printType === 'thermal' ? '80mm auto' : 'A4 portrait'};
          margin: ${printType === 'thermal' ? '5mm' : '10mm'};
        }
      }
    `;
    document.head.appendChild(style);

    return () => {
      const existingStyle = document.getElementById('print-styles');
      if (existingStyle) {
        existingStyle.remove();
      }
    };
  }, [printType]);

  const handlePrint = () => {
    console.log('Print clicked');
    window.print();
  };

  if (!invoiceData) return null;

  const subtotal = (invoiceData.totalAmount || 0) - (invoiceData.taxAmount || 0);
  const taxAmount = invoiceData.taxAmount || 0;
  const total = invoiceData.totalAmount || 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[95vh] overflow-hidden flex flex-col">
        {/* شريط التحكم */}
        <div className="no-print bg-gray-100 p-4 border-b">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-bold">{language === 'ar' ? 'معاينة الفاتورة' : 'Invoice Preview'}</h2>
            <button onClick={onClose} className="text-gray-600 hover:text-gray-900 font-bold text-2xl">✕</button>
          </div>
          
          <div className="flex gap-3 items-center mb-3">
            <button
              onClick={() => setPrintType('a4')}
              className={`px-4 py-2 rounded-lg font-semibold ${
                printType === 'a4' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
              }`}
            >
              📄 A4
            </button>
            <button
              onClick={() => setPrintType('thermal')}
              className={`px-4 py-2 rounded-lg font-semibold ${
                printType === 'thermal' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700'
              }`}
            >
              🧾 {language === 'ar' ? 'حراري 80mm' : 'Thermal 80mm'}
            </button>
          </div>

          <button
            onClick={handlePrint}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center gap-2"
          >
            <span className="text-xl">🖨️</span>
            {language === 'ar' ? 'طباعة الآن' : 'Print Now'}
          </button>
        </div>

        {/* منطقة الطباعة */}
        <div className="overflow-y-auto flex-1 bg-gray-50 p-4">
          <div 
            id="invoice-print-area"
            className="bg-white mx-auto shadow-lg"
            style={{
              maxWidth: printType === 'thermal' ? '80mm' : '210mm',
              padding: printType === 'thermal' ? '10px' : '20px',
              fontFamily: 'Arial, sans-serif'
            }}
          >
            {/* رأس الفاتورة */}
            <div style={{ 
              textAlign: 'center', 
              borderBottom: '3px solid #2563eb', 
              paddingBottom: printType === 'thermal' ? '8px' : '15px',
              marginBottom: printType === 'thermal' ? '8px' : '15px'
            }}>
              <h1 style={{ 
                fontSize: printType === 'thermal' ? '20px' : '32px', 
                fontWeight: 'bold', 
                color: '#2563eb',
                margin: '0 0 5px 0'
              }}>
                Doos
              </h1>
              <div style={{ 
                fontSize: printType === 'thermal' ? '10px' : '12px',
                color: '#666',
                marginTop: '5px'
              }}>
                <p style={{ margin: '2px 0' }}>{language === 'ar' ? 'نظام محاسبي متكامل' : 'Accounting System'}</p>
                <p style={{ margin: '2px 0' }}>{language === 'ar' ? '📞 +966 50 123 4567' : '📞 +966 50 123 4567'}</p>
                {printType === 'a4' && (
                  <p style={{ margin: '2px 0' }}>{language === 'ar' ? 'الرقم الضريبي: 300000000000003' : 'Tax ID: 300000000000003'}</p>
                )}
              </div>
            </div>

            {/* عنوان الفاتورة */}
            <div style={{
              backgroundColor: '#1e40af',
              color: 'white',
              padding: printType === 'thermal' ? '5px' : '10px',
              textAlign: 'center',
              fontSize: printType === 'thermal' ? '14px' : '18px',
              fontWeight: 'bold',
              marginBottom: printType === 'thermal' ? '8px' : '15px'
            }}>
              {language === 'ar' ? 'فاتورة ضريبية' : 'TAX INVOICE'}
            </div>

            {/* معلومات الفاتورة */}
            <div style={{ 
              marginBottom: printType === 'thermal' ? '8px' : '15px',
              fontSize: printType === 'thermal' ? '10px' : '12px'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <tbody>
                  <tr>
                    <td style={{ padding: '3px 0', fontWeight: 'bold' }}>{language === 'ar' ? 'رقم الفاتورة:' : 'Invoice #:'}</td>
                    <td style={{ padding: '3px 0', textAlign: 'right' }}>{invoiceData.saleNumber}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '3px 0', fontWeight: 'bold' }}>{language === 'ar' ? 'التاريخ:' : 'Date:'}</td>
                    <td style={{ padding: '3px 0', textAlign: 'right' }}>{invoiceData.date}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '3px 0', fontWeight: 'bold' }}>{language === 'ar' ? 'الوقت:' : 'Time:'}</td>
                    <td style={{ padding: '3px 0', textAlign: 'right' }}>{invoiceData.time}</td>
                  </tr>
                  {printType === 'a4' && (
                    <tr>
                      <td style={{ padding: '3px 0', fontWeight: 'bold' }}>{language === 'ar' ? 'طريقة الدفع:' : 'Payment:'}</td>
                      <td style={{ padding: '3px 0', textAlign: 'right' }}>
                        {invoiceData.paymentMethod === 'cash' ? (language === 'ar' ? 'نقدي' : 'Cash') :
                         invoiceData.paymentMethod === 'card' ? (language === 'ar' ? 'شبكة' : 'Card') :
                         (language === 'ar' ? 'آجل' : 'Credit')}
                      </td>
                    </tr>
                  )}
                  {invoiceData.customerName && (
                    <tr>
                      <td style={{ padding: '3px 0', fontWeight: 'bold' }}>{language === 'ar' ? 'العميل:' : 'Customer:'}</td>
                      <td style={{ padding: '3px 0', textAlign: 'right' }}>{invoiceData.customerName}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* جدول المنتجات */}
            <table style={{ 
              width: '100%', 
              borderCollapse: 'collapse',
              marginBottom: printType === 'thermal' ? '8px' : '15px',
              fontSize: printType === 'thermal' ? '10px' : '12px'
            }}>
              <thead>
                <tr style={{ backgroundColor: '#e5e7eb' }}>
                  <th style={{ padding: '5px', border: '1px solid #ccc', textAlign: 'right' }}>
                    {language === 'ar' ? 'الصنف' : 'Item'}
                  </th>
                  <th style={{ padding: '5px', border: '1px solid #ccc', textAlign: 'center' }}>
                    {language === 'ar' ? 'الكمية' : 'Qty'}
                  </th>
                  <th style={{ padding: '5px', border: '1px solid #ccc', textAlign: 'center' }}>
                    {language === 'ar' ? 'السعر' : 'Price'}
                  </th>
                  <th style={{ padding: '5px', border: '1px solid #ccc', textAlign: 'center' }}>
                    {language === 'ar' ? 'المجموع' : 'Total'}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ padding: '5px', border: '1px solid #ccc' }}>
                    <strong>{invoiceData.fuelTypeName || 'وقود'}</strong>
                  </td>
                  <td style={{ padding: '5px', border: '1px solid #ccc', textAlign: 'center' }}>
                    {(invoiceData.quantity || 0).toFixed(3)}
                  </td>
                  <td style={{ padding: '5px', border: '1px solid #ccc', textAlign: 'center' }}>
                    {(invoiceData.pricePerLiter || 0).toFixed(3)}
                  </td>
                  <td style={{ padding: '5px', border: '1px solid #ccc', textAlign: 'center', fontWeight: 'bold' }}>
                    {((invoiceData.quantity || 0) * (invoiceData.pricePerLiter || 0)).toFixed(3)}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* الإجماليات */}
            <div style={{ 
              marginBottom: printType === 'thermal' ? '8px' : '15px',
              fontSize: printType === 'thermal' ? '11px' : '13px'
            }}>
              <table style={{ width: '100%', marginLeft: 'auto', maxWidth: printType === 'thermal' ? '100%' : '200px' }}>
                <tbody>
                  <tr>
                    <td style={{ padding: '5px 10px', textAlign: 'right', borderBottom: '1px solid #e5e7eb' }}>
                      {language === 'ar' ? 'المجموع:' : 'Subtotal:'}
                    </td>
                    <td style={{ padding: '5px 10px', textAlign: 'left', fontWeight: 'bold', borderBottom: '1px solid #e5e7eb' }}>
                      {subtotal.toFixed(3)}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ padding: '5px 10px', textAlign: 'right', borderBottom: '1px solid #e5e7eb' }}>
                      {language === 'ar' ? 'الضريبة (15%):' : 'VAT (15%):'}
                    </td>
                    <td style={{ padding: '5px 10px', textAlign: 'left', fontWeight: 'bold', borderBottom: '1px solid #e5e7eb' }}>
                      {taxAmount.toFixed(3)}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ 
                      padding: '8px 10px', 
                      textAlign: 'right', 
                      backgroundColor: '#22c55e',
                      color: 'white',
                      fontWeight: 'bold',
                      fontSize: printType === 'thermal' ? '13px' : '16px'
                    }}>
                      {language === 'ar' ? 'الإجمالي:' : 'TOTAL:'}
                    </td>
                    <td style={{ 
                      padding: '8px 10px', 
                      textAlign: 'left', 
                      backgroundColor: '#22c55e',
                      color: 'white',
                      fontWeight: 'bold',
                      fontSize: printType === 'thermal' ? '13px' : '16px'
                    }}>
                      {total.toFixed(3)} {language === 'ar' ? 'ر.س' : 'SAR'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* QR Code */}
            {qrCodeUrl && (
              <div style={{ textAlign: 'center', marginBottom: printType === 'thermal' ? '8px' : '15px' }}>
                <img 
                  src={qrCodeUrl} 
                  alt="QR Code" 
                  style={{ 
                    width: printType === 'thermal' ? '80px' : '120px',
                    height: printType === 'thermal' ? '80px' : '120px',
                    margin: '0 auto'
                  }}
                />
                <p style={{ 
                  fontSize: printType === 'thermal' ? '8px' : '10px',
                  color: '#666',
                  marginTop: '5px'
                }}>
                  {language === 'ar' ? 'متوافق مع هيئة الزكاة' : 'ZATCA Compliant'}
                </p>
              </div>
            )}

            {/* الفوتر */}
            <div style={{ 
              borderTop: '2px solid #e5e7eb',
              paddingTop: printType === 'thermal' ? '5px' : '10px',
              textAlign: 'center',
              fontSize: printType === 'thermal' ? '8px' : '10px',
              color: '#666'
            }}>
              <p style={{ margin: '2px 0' }}>
                {language === 'ar' ? 'شكراً لتعاملكم معنا' : 'Thank you for your business'}
              </p>
              {printType === 'a4' && (
                <p style={{ margin: '2px 0' }}>
                  {language === 'ar' ? 'للاستفسارات: info@doos.sa' : 'For inquiries: info@doos.sa'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrintableInvoiceV2;
