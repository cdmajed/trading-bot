import React, { useRef, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

const PrintableInvoice = ({ invoiceData, qrCodeUrl, onClose }) => {
  const { language } = useLanguage();
  const printRef = useRef();
  const [printType, setPrintType] = useState('a4'); // 'a4' or 'thermal'

  const handlePrint = () => {
    console.log('Print button clicked, type:', printType);
    
    try {
      // إعداد الطباعة
      setTimeout(() => {
        console.log('Opening print dialog...');
        window.print();
      }, 500);
    } catch (error) {
      console.error('Print error:', error);
      alert(language === 'ar' ? 'حدث خطأ أثناء الطباعة' : 'Print error occurred');
    }
  };

  // التحقق من البيانات
  if (!invoiceData) {
    return null;
  }

  const currentDate = new Date();
  const formattedDate = invoiceData.date || currentDate.toLocaleDateString('ar-SA');
  const formattedTime = invoiceData.time || currentDate.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });

  return (
    <>
      {/* CSS للطباعة */}
      <style>{`
        @media print {
          /* إخفاء كل شيء عدا الفاتورة */
          body * {
            visibility: hidden !important;
          }
          
          .printable-invoice,
          .printable-invoice * {
            visibility: visible !important;
          }
          
          .printable-invoice {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: ${printType === 'thermal' ? '5mm' : '15mm'} !important;
            background: white !important;
          }
          
          .no-print {
            display: none !important;
          }
          
          /* منع تقسيم المحتوى */
          table, tr, td, th {
            page-break-inside: avoid !important;
          }
          
          /* إخفاء overflow */
          body {
            overflow: visible !important;
          }
        }
        
        @page {
          size: ${printType === 'thermal' ? '80mm auto' : 'A4 portrait'};
          margin: ${printType === 'thermal' ? '0' : '0'};
        }
        
        /* تنسيق خاص للطباعة الحرارية */
        ${printType === 'thermal' ? `
          @media print {
            .printable-invoice {
              max-width: 80mm !important;
              font-size: 11px !important;
            }
            
            .thermal-hide {
              display: none !important;
            }
            
            h1, h2 {
              font-size: 16px !important;
            }
            
            table {
              font-size: 10px !important;
            }
          }
        ` : ''}
      `}</style>

      {/* خلفية الشاشة */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {/* أزرار التحكم - لن تظهر في الطباعة */}
          <div className="no-print sticky top-0 bg-white border-b p-4 z-10">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{language === 'ar' ? 'معاينة الفاتورة' : 'Invoice Preview'}</h2>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                {language === 'ar' ? 'إغلاق ✕' : 'Close ✕'}
              </button>
            </div>
            
            {/* اختيار نوع الطباعة */}
            <div className="flex items-center gap-4 mb-4">
              <span className="font-semibold">{language === 'ar' ? 'نوع الطباعة:' : 'Print Type:'}</span>
              <button
                onClick={() => setPrintType('a4')}
                className={`px-6 py-2 rounded-lg border-2 transition-all ${
                  printType === 'a4' 
                    ? 'bg-blue-600 text-white border-blue-600' 
                    : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
                }`}
              >
                📄 A4
              </button>
              <button
                onClick={() => setPrintType('thermal')}
                className={`px-6 py-2 rounded-lg border-2 transition-all ${
                  printType === 'thermal' 
                    ? 'bg-green-600 text-white border-green-600' 
                    : 'bg-white text-gray-700 border-gray-300 hover:border-green-400'
                }`}
              >
                🧾 {language === 'ar' ? 'حراري كاشير (80mm)' : 'Thermal Receipt (80mm)'}
              </button>
            </div>
            
            {/* زر الطباعة */}
            <button
              onClick={handlePrint}
              className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2 text-lg font-bold"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              {language === 'ar' ? '🖨️ طباعة الآن' : '🖨️ Print Now'}
            </button>
            
            <p className="text-xs text-gray-500 mt-2 text-center">
              {language === 'ar' ? 'أو استخدم Ctrl+P (Windows) / Cmd+P (Mac)' : 'Or use Ctrl+P (Windows) / Cmd+P (Mac)'}
            </p>
          </div>

          {/* محتوى الفاتورة القابل للطباعة */}
          <div ref={printRef} className="printable-invoice bg-white" style={{ 
            fontFamily: 'Arial, sans-serif',
            padding: printType === 'thermal' ? '10px' : '32px',
            maxWidth: printType === 'thermal' ? '80mm' : '100%',
            margin: '0 auto'
          }}>
            {/* الرأس */}
            <div className={`border-b-4 border-blue-600 ${printType === 'thermal' ? 'pb-2 mb-2' : 'pb-6 mb-6'}`}>
              <div className="flex justify-between items-start">
                {/* معلومات الشركة */}
                <div className={printType === 'thermal' ? 'text-center' : ''}>
                  <h1 className={`font-bold text-blue-600 ${printType === 'thermal' ? 'text-xl mb-1' : 'text-4xl mb-2'}`}>Doos</h1>
                  <p className={`text-gray-700 font-semibold ${printType === 'thermal' ? 'text-xs' : 'text-lg'}`}>
                    {language === 'ar' ? 'نظام محاسبي متكامل' : 'Integrated Accounting System'}
                  </p>
                  <div className={`${printType === 'thermal' ? 'mt-1 text-xs' : 'mt-3 text-sm'} text-gray-600 space-y-1`}>
                    <p>{language === 'ar' ? '📞 +966 50 123 4567' : '📞 +966 50 123 4567'}</p>
                    {printType === 'a4' && (
                      <>
                        <p>{language === 'ar' ? '📍 الرياض، السعودية' : '📍 Riyadh, Saudi Arabia'}</p>
                        <p>{language === 'ar' ? '✉️ info@doos.sa' : '✉️ info@doos.sa'}</p>
                      </>
                    )}
                  </div>
                </div>

                {/* نوع الفاتورة والرقم */}
                <div className="text-right">
                  <div className="bg-blue-600 text-white px-6 py-3 rounded-lg inline-block mb-3">
                    <h2 className="text-2xl font-bold">{language === 'ar' ? 'فاتورة ضريبية' : 'TAX INVOICE'}</h2>
                  </div>
                  <div className="text-sm space-y-1">
                    <p className="text-gray-600">{language === 'ar' ? 'رقم الفاتورة:' : 'Invoice #:'} <span className="font-bold text-gray-900">{invoiceData.saleNumber || 'INV-XXXX'}</span></p>
                    <p className="text-gray-600">{language === 'ar' ? 'التاريخ:' : 'Date:'} <span className="font-bold text-gray-900">{formattedDate}</span></p>
                    <p className="text-gray-600">{language === 'ar' ? 'الوقت:' : 'Time:'} <span className="font-bold text-gray-900">{formattedTime}</span></p>
                  </div>
                </div>
              </div>
            </div>

            {/* معلومات الرقم الضريبي وطريقة الدفع */}
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="bg-gray-50 p-4 rounded-lg border-2 border-gray-300">
                <p className="text-sm text-gray-600 mb-1">{language === 'ar' ? 'الرقم الضريبي للشركة:' : 'Company Tax ID:'}</p>
                <p className="text-xl font-bold text-gray-900">300000000000003</p>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg border-2 border-blue-300">
                <p className="text-sm text-gray-600 mb-1">{language === 'ar' ? 'طريقة الدفع:' : 'Payment Method:'}</p>
                <p className="text-xl font-bold text-blue-700">
                  {invoiceData.paymentMethod === 'cash' ? (language === 'ar' ? '💵 نقدي' : '💵 Cash') :
                   invoiceData.paymentMethod === 'card' ? (language === 'ar' ? '💳 شبكة' : '💳 Card') :
                   (language === 'ar' ? '⏰ آجل' : '⏰ Credit')}
                </p>
              </div>
            </div>

            {/* معلومات العميل */}
            {invoiceData.customerName && (
              <div className="bg-orange-50 border-2 border-orange-300 p-4 rounded-lg mb-6">
                <p className="text-sm text-gray-600 mb-1">{language === 'ar' ? 'العميل:' : 'Customer:'}</p>
                <p className="text-lg font-bold text-gray-900">{invoiceData.customerName}</p>
                {invoiceData.vehicleNumber && (
                  <p className="text-sm text-gray-600 mt-1">{language === 'ar' ? '🚗 رقم المركبة:' : '🚗 Vehicle #:'} <span className="font-semibold">{invoiceData.vehicleNumber}</span></p>
                )}
              </div>
            )}

            {/* جدول تفاصيل المنتجات */}
            <div className="mb-6">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-800 text-white">
                    <th className="border border-gray-700 p-3 text-right">#</th>
                    <th className="border border-gray-700 p-3 text-right">{language === 'ar' ? 'الصنف' : 'Item'}</th>
                    <th className="border border-gray-700 p-3 text-center">{language === 'ar' ? 'الكمية' : 'Qty'}</th>
                    <th className="border border-gray-700 p-3 text-center">{language === 'ar' ? 'السعر' : 'Price'}</th>
                    <th className="border border-gray-700 p-3 text-center">{language === 'ar' ? 'الإجمالي' : 'Total'}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="border border-gray-300 p-3 text-center font-bold">1</td>
                    <td className="border border-gray-300 p-3">
                      <p className="font-bold text-gray-900">{invoiceData.fuelTypeName}</p>
                      <p className="text-xs text-gray-600">{language === 'ar' ? 'وقود' : 'Fuel'}</p>
                    </td>
                    <td className="border border-gray-300 p-3 text-center">
                      <span className="font-bold">{(invoiceData.quantity || 0).toFixed(3)}</span>
                      <span className="text-sm text-gray-600"> {language === 'ar' ? 'لتر' : 'L'}</span>
                    </td>
                    <td className="border border-gray-300 p-3 text-center font-mono">
                      {(invoiceData.pricePerLiter || 0).toFixed(3)}
                    </td>
                    <td className="border border-gray-300 p-3 text-center font-bold text-lg">
                      {((invoiceData.quantity || 0) * (invoiceData.pricePerLiter || 0)).toFixed(3)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* الإجماليات */}
            <div className="flex justify-between items-start mb-8">
              {/* QR Code على اليسار */}
              <div className="w-1/3">
                {qrCodeUrl && (
                  <div className="border-2 border-purple-300 rounded-lg p-3 bg-purple-50">
                    <img src={qrCodeUrl} alt="QR Code" className="w-32 h-32 mx-auto mb-2" />
                    <p className="text-xs text-center text-purple-700 font-semibold">
                      {language === 'ar' ? 'متوافق مع هيئة الزكاة' : 'ZATCA Compliant'}
                    </p>
                  </div>
                )}
              </div>

              {/* الإجماليات على اليمين */}
              <div className="w-2/3">
                <table className="w-full">
                  <tbody>
                    <tr className="border-b">
                      <td className="py-2 text-right font-semibold text-gray-700">{language === 'ar' ? 'المجموع قبل الضريبة:' : 'Subtotal:'}</td>
                      <td className="py-2 text-left font-mono font-bold text-lg">
                        {(invoiceData.totalAmount - (invoiceData.taxAmount || 0)).toFixed(3)} {language === 'ar' ? 'ر.س' : 'SAR'}
                      </td>
                    </tr>
                    <tr className="border-b bg-blue-50">
                      <td className="py-2 text-right font-semibold text-blue-900">
                        {language === 'ar' ? 'ضريبة القيمة المضافة (15%):' : 'VAT (15%):'}
                      </td>
                      <td className="py-2 text-left font-mono font-bold text-lg text-blue-900">
                        {(invoiceData.taxAmount || 0).toFixed(3)} {language === 'ar' ? 'ر.س' : 'SAR'}
                      </td>
                    </tr>
                    <tr className="bg-green-600 text-white">
                      <td className="py-4 text-right font-bold text-xl">{language === 'ar' ? 'الإجمالي النهائي:' : 'Total Amount:'}</td>
                      <td className="py-4 text-left font-mono font-bold text-2xl">
                        {(invoiceData.totalAmount || 0).toFixed(3)} {language === 'ar' ? 'ر.س' : 'SAR'}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* المبلغ بالكتابة */}
                <div className="mt-4 bg-gray-100 p-3 rounded border border-gray-300">
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold">{language === 'ar' ? 'المبلغ بالحروف:' : 'Amount in words:'}</span>
                    <br />
                    <span className="text-gray-900 font-bold">
                      {language === 'ar' ? convertNumberToArabicWords(invoiceData.totalAmount) : convertNumberToEnglishWords(invoiceData.totalAmount)}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* الملاحظات والشروط */}
            <div className="border-t-2 border-gray-300 pt-4">
              <div className="grid grid-cols-2 gap-6 text-xs text-gray-600">
                <div>
                  <h4 className="font-bold text-gray-800 mb-2">{language === 'ar' ? 'شروط وأحكام:' : 'Terms & Conditions:'}</h4>
                  <ul className="list-disc list-inside space-y-1">
                    <li>{language === 'ar' ? 'السعر شامل الضريبة' : 'Price includes VAT'}</li>
                    <li>{language === 'ar' ? 'فاتورة معتمدة إلكترونياً' : 'Electronically approved invoice'}</li>
                    <li>{language === 'ar' ? 'يرجى حفظ الفاتورة' : 'Please keep the invoice'}</li>
                  </ul>
                </div>
                <div className="text-right">
                  <h4 className="font-bold text-gray-800 mb-2">{language === 'ar' ? 'ملاحظات:' : 'Notes:'}</h4>
                  <p>{language === 'ar' ? 'شكراً لتعاملكم معنا' : 'Thank you for your business'}</p>
                  <p className="mt-2">{language === 'ar' ? 'تمت الطباعة بواسطة نظام Doos' : 'Printed by Doos System'}</p>
                </div>
              </div>
            </div>

            {/* الفوتر */}
            <div className="mt-6 text-center text-xs text-gray-500 border-t pt-4">
              <p>{language === 'ar' ? 'هذه فاتورة ضريبية إلكترونية معتمدة من قبل هيئة الزكاة والضريبة والجمارك' : 'This is an electronic tax invoice approved by ZATCA'}</p>
              <p className="mt-1">{language === 'ar' ? 'للاستفسارات يرجى التواصل على: info@doos.sa | +966 50 123 4567' : 'For inquiries: info@doos.sa | +966 50 123 4567'}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// دالة مساعدة لتحويل الرقم إلى كلمات عربية (مبسطة)
const convertNumberToArabicWords = (num) => {
  const ones = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
  const tens = ['', 'عشرة', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  const hundreds = ['', 'مائة', 'مئتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
  
  let intPart = Math.floor(num);
  const decimalPart = Math.round((num - Math.floor(num)) * 1000);
  
  if (intPart === 0) return 'صفر ريال سعودي';
  
  let result = '';
  
  if (intPart >= 1000) {
    const thousands = Math.floor(intPart / 1000);
    result += ones[thousands] + ' ألف ';
    intPart = intPart % 1000;
  }
  
  if (intPart >= 100) {
    const hundredsDigit = Math.floor(intPart / 100);
    result += hundreds[hundredsDigit] + ' ';
    intPart = intPart % 100;
  }
  
  if (intPart >= 10) {
    const tensDigit = Math.floor(intPart / 10);
    result += tens[tensDigit] + ' ';
    intPart = intPart % 10;
  }
  
  if (intPart > 0) {
    result += ones[intPart] + ' ';
  }
  
  result += 'ريال سعودي';
  
  if (decimalPart > 0) {
    result += ' و ' + decimalPart + ' هللة';
  }
  
  return result.trim();
};

// دالة مساعدة لتحويل الرقم إلى كلمات إنجليزية (مبسطة)
const convertNumberToEnglishWords = (num) => {
  const intPart = Math.floor(num);
  const decimalPart = Math.round((num - intPart) * 1000);
  
  return `${intPart} Saudi Riyals${decimalPart > 0 ? ` and ${decimalPart} Halalas` : ''}`;
};

export default PrintableInvoice;
