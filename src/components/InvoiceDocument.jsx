import React from 'react';
import defaultLogo from '../assets/logo.png';
import { getDisplayName } from '../utils/userUtils';
import { getInvoicePages } from '../utils/invoicePagination';
import { useProducts } from '../hooks/useProducts';
import { toDateSafe, formatDateSafe } from '../utils/dateUtils';

function formatDate(timestamp) {
  if (!timestamp) return '';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleDateString('ar-IQ');
}

export default function InvoiceDocument({ 
  sale, 
  settings, 
  isPrintOnly = false,
  showWatermark = true,
  className = ''
}) {
  if (!sale) return null;

  const { products: storeProducts } = useProducts();
  const dateLabel = formatDateSafe(sale.createdAt);
  const products = sale.items?.filter(item => !item.isService) || [];
  const services = sale.items?.filter(item => item.isService) || [];

  const allItems = sale.isOffer ? (sale.items || []) : [...products, ...services];
  const invoiceNotes = (sale.notes || sale.offerNotes || sale.invoiceNotes || '').trim();
  const hasNotes = Boolean(invoiceNotes);
  const pages = getInvoicePages(allItems, hasNotes);

  return (
    <div className={`invoice-document-wrapper flex flex-col gap-6 w-full ${className}`} dir="rtl">
      {pages.map((pageItems, pageIndex) => {
        const isLastPage = pageIndex === pages.length - 1;

        return (
          <div 
            key={pageIndex} 
            className={`invoice-a4-sheet invoice-print-sheet relative bg-white w-full max-w-[210mm] mx-auto flex flex-col justify-between box-border rounded-none overflow-hidden ${
              isPrintOnly 
                ? 'print:break-inside-avoid print:break-after-page h-[297mm] max-h-[297mm]' 
                : 'min-h-[297mm] h-[297mm] max-h-[297mm] shadow-md border border-slate-200'
            }`}
            style={{ 
              boxSizing: 'border-box', 
              height: '297mm', 
              maxHeight: '297mm', 
              minHeight: '297mm',
              width: '210mm',
              maxWidth: '210mm',
              paddingTop: '15mm',
              paddingBottom: '8mm',
              paddingLeft: '5mm',
              paddingRight: '5mm',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            {/* العلامة المائية */}
            {showWatermark && settings?.logoUrl && (
              <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none opacity-15 overflow-hidden">
                <img 
                  src={settings.logoUrl} 
                  alt="" 
                  className="w-[75%] max-w-[500px] h-auto object-contain filter grayscale" 
                  crossOrigin="anonymous"
                />
              </div>
            )}

            <div className="relative z-10 w-full flex-grow flex flex-col justify-between" style={{ height: '100%', minHeight: '100%', flex: '1 1 auto', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              {/* القسم العلوي: الترويسة والمنتجات */}
              <div className="w-full flex-shrink-0">
                {/* الترويسة الرسمية */}
                <div className="flex items-center justify-between mb-4 border-b-2 border-[#C89B3C] pb-3">
                  {/* اليمين: معلومات المتجر */}
                  <div className="flex flex-col items-start text-right">
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mb-1" style={{ letterSpacing: '0px' }}>
                      {(!settings?.storeName || settings.storeName.toUpperCase() === 'SAFE ZONE') ? 'المنطقة الآمنة' : settings.storeName}
                    </h1>
                    {settings?.address && (
                      <p className="text-xs sm:text-sm text-slate-500 font-bold mt-0.5" style={{ letterSpacing: '0px', direction: 'rtl', margin: '4px 0 0 0', lineHeight: '1.5' }}>
                        <span style={{ color: '#C89B3C', marginLeft: '6px', fontSize: '13px', display: 'inline' }}>📍</span>
                        <span style={{ display: 'inline' }}>{settings.address}</span>
                      </p>
                    )}
                    {settings?.phone && (
                      <p className="text-xs text-slate-500 font-bold mt-0.5" style={{ direction: 'rtl' }}>
                        <span style={{ color: '#C89B3C', marginLeft: '6px', display: 'inline' }}>📞</span>
                        <span className="font-mono">{settings.phone}</span>
                      </p>
                    )}
                  </div>
                  
                  {/* اليسار: الشعار وحالة الفاتورة */}
                  <div className="flex flex-col items-end gap-1.5 pr-2 relative">
                    <div className="h-24 sm:h-28 flex items-center justify-start relative -translate-x-2">
                      <img 
                        src={settings?.logoUrl || defaultLogo} 
                        alt="الشعار" 
                        className="h-24 sm:h-28 w-auto object-contain scale-[2] sm:scale-[2.2] origin-left print:scale-[2.1]" 
                        crossOrigin="anonymous"
                      />
                    </div>
                    
                    {sale.isOffer ? (
                      <span className="text-[11px] font-bold text-brand-800 bg-brand-50 border border-brand-300 px-3 py-0.5 rounded-full shadow-xs">
                        عرض سعر (Quotation)
                      </span>
                    ) : sale.isDraft ? (
                      <span className="text-[10px] font-bold text-yellow-700 bg-yellow-50 border border-yellow-300 px-2.5 py-0.5 rounded-full shadow-xs">
                        فاتورة غير مؤكدة
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* قسم معلومات العميل ومعلومات الفاتورة */}
                <div className="flex justify-between items-start mb-2.5">
                  {/* يمين: فاتورة إلى */}
                  <div className="text-sm text-right">
                    <h3 className="font-bold text-slate-500 mb-0.5 text-xs" style={{ letterSpacing: '0px' }}>فاتورة إلى:</h3>
                    <p className="text-slate-900 font-extrabold text-lg sm:text-xl" style={{ letterSpacing: '0px' }}>
                      <bdi dir="auto">{sale.customerName || 'زبون عام'}</bdi>
                    </p>
                    {sale.customerPhone && (
                      <p className="text-xs text-slate-500 font-mono mt-0.5" dir="ltr">
                        {sale.customerPhone}
                      </p>
                    )}
                  </div>

                  {/* يسار: أرقام وتواريخ الفاتورة */}
                  <div className="text-xs sm:text-sm pl-2 text-right">
                    <table className="text-right w-full">
                      <tbody>
                        <tr>
                          <td className="py-0.5 pr-3 text-slate-500 font-medium" style={{ letterSpacing: '0px' }}>
                            {sale.isOffer ? 'رقم العرض:' : 'رقم الفاتورة:'} 
                            <span className="font-extrabold text-slate-900 mr-1 font-mono">#{sale.invoiceNumber || sale.offerNumber}</span>
                          </td>
                        </tr>
                        <tr>
                          <td className="py-0.5 pr-3 text-slate-500 font-medium" style={{ letterSpacing: '0px' }}>
                            تاريخ الإصدار: <span className="font-bold text-slate-900 mr-1">{dateLabel}</span>
                          </td>
                        </tr>
                        {((sale.invoiceType === 'debt' || sale.paymentMethod === 'debt' || Number(sale.remainingDebt) > 0 || (sale.payments && sale.payments.length > 0)) && !sale.isOffer) && (() => {
                          const totalAmt = Number(sale.total) || 0;
                          const paymentsSum = Array.isArray(sale.payments)
                            ? sale.payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0)
                            : 0;
                          const paidAmt = Math.max(Number(sale.paidAmount || 0), paymentsSum);
                          let remainingAmt = 0;
                          if (sale.isSettled === true || sale.paymentStatus === 'paid') {
                            remainingAmt = 0;
                          } else if (sale.remainingDebt !== undefined && sale.remainingDebt !== null) {
                            remainingAmt = Number(sale.remainingDebt);
                          } else {
                            remainingAmt = Math.max(0, totalAmt - paidAmt);
                          }
                          if (totalAmt > 0 && paidAmt > 0 && remainingAmt === totalAmt) {
                            remainingAmt = Math.max(0, totalAmt - paidAmt);
                          }
                          if (paidAmt >= totalAmt && totalAmt > 0) {
                            remainingAmt = 0;
                          }
                          const isSettled = remainingAmt <= 0 || sale.isSettled === true || sale.paymentStatus === 'paid';
                          const isPartial = !isSettled && paidAmt > 0;
                          return (
                            <tr>
                              <td className="py-0.5 pr-3 text-slate-500 font-medium" style={{ letterSpacing: '0px' }}>
                                حالة السداد: <span className={`font-bold mr-1 ${
                                  isSettled 
                                    ? 'text-emerald-600' 
                                    : isPartial 
                                      ? 'text-amber-600' 
                                      : 'text-rose-600'
                                }`}>
                                  {isSettled 
                                    ? 'آجل (مسدد بالكامل ✓)' 
                                    : isPartial 
                                      ? 'آجل (مسدد جزئياً)' 
                                      : 'آجل (دين غير مسدد)'}
                                </span>
                              </td>
                            </tr>
                          );
                        })()}
                        {sale.cashierEmail && (
                          <tr>
                            <td className="py-0.5 pr-3 text-slate-500 font-medium" style={{ letterSpacing: '0px' }}>
                              البائع: <span className="font-bold text-slate-900 mr-1">{getDisplayName(sale.cashierEmail)}</span>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
                
                {/* جدول المنتجات */}
                <table className="w-full border-collapse mt-2 text-right">
                  <thead className="bg-[#f8fafc] text-slate-700 text-xs font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3 font-bold w-[48%] text-right" style={{ letterSpacing: '0px' }}>الوصف</th>
                      <th className="py-2.5 px-2 font-bold text-center w-[14%]" style={{ letterSpacing: '0px' }}>الكمية</th>
                      <th className="py-2.5 px-2 font-bold text-center w-[19%]" style={{ letterSpacing: '0px', textAlign: 'center' }}>السعر</th>
                      <th className="py-2.5 px-3 font-bold text-left w-[19%]" style={{ letterSpacing: '0px' }}>المبلغ</th>
                    </tr>
                  </thead>
                  <tbody className="align-top text-xs sm:text-[13px] text-right">
                    {pageItems.map((item, i) => {
                      const rowPy = pageItems.length <= 6 
                        ? "py-2.5" 
                        : pageItems.length > 13 
                        ? "py-1" 
                        : "py-1.5";

                      return (
                        <tr key={`${item.productId || i}-${i}`} className="border-b border-slate-100">
                          <td className={`${rowPy} px-3 text-slate-800 font-bold break-words max-w-[280px] leading-snug text-right`}>
                            {item.isService && !item.isCustom && (
                              <span className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-normal ml-1.5 inline-block align-middle">
                                أجور/خدمة
                              </span>
                            )}
                            {Number(item.unitPrice || 0) === 0 && (
                              <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold px-1.5 py-0.5 rounded ml-1.5 inline-block align-middle print:border-emerald-600">
                                🎁 هدية
                              </span>
                            )}
                            <bdi dir="auto" className="inline-block text-right" style={{ unicodeBidi: 'plaintext' }}>
                              {item.name}
                            </bdi>
                            {item.notes && (
                              <span className="inline-block text-[10px] text-slate-600 font-medium leading-tight mt-1 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5">
                                📝 {item.notes}
                              </span>
                            )}
                          </td>
                          <td className={`${rowPy} px-2 text-center text-slate-800 font-bold`}>
                            {item.quantity}
                            {!item.isService && item.sellMode && item.sellMode !== 'unit' && (
                              <span className="text-[9px] text-slate-500 mr-1 font-normal">
                                ({item.sellMode === 'meter' ? 'متر' : 'لفة'})
                              </span>
                            )}
                          </td>
                          <td className={`${rowPy} px-2 text-slate-800 font-mono text-center`} style={{ textAlign: 'center' }}>
                            {Number(item.unitPrice || 0) === 0 ? (
                              '0'
                            ) : (() => {
                              const unitP = Number(item.unitPrice || 0);
                              const storeProd = storeProducts?.find(p => p.id === item.productId);
                              const origP = Number(item.originalPrice) || Number(storeProd?.retailPrice) || 0;
                              if (origP > unitP) {
                                return (
                                  <div className="flex flex-col items-center justify-center text-center mx-auto" style={{ textAlign: 'center', alignItems: 'center', justifyContent: 'center' }}>
                                    <span className="text-[10px] text-slate-400 line-through leading-none block text-center" style={{ textDecoration: 'line-through', textAlign: 'center' }}>{origP.toLocaleString()}</span>
                                    <span className="text-red-600 font-bold leading-none mt-0.5 block text-center" style={{ color: '#dc2626', textAlign: 'center' }}>{unitP.toLocaleString()}</span>
                                  </div>
                                );
                              }
                              return <span className="text-center block" style={{ textAlign: 'center' }}>{unitP.toLocaleString()}</span>;
                            })()}
                          </td>
                          <td className={`${rowPy} px-3 text-slate-800 font-mono font-bold text-left`}>
                            {Number(item.unitPrice || 0) === 0 ? (
                              '0'
                            ) : (
                              (Number(item.lineTotal) || (Number(item.unitPrice || 0) * Number(item.quantity || 1))).toLocaleString()
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* القسم السفلي الكامل: المجاميع والباركود والملاحظات والتذييل - مثبتة في نهاية الصفحة تماماً */}
              <div className="mt-auto w-full flex-shrink-0 flex flex-col justify-end pt-2">
                {isLastPage ? (
                  <div className="flex justify-between items-end gap-4 mb-2 pt-1">
                    {/* رمز الاستجابة السريعة (QR Code) - بحجم متناسق وأوضح */}
                    {settings?.qrCodeUrl ? (
                      <div className="w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center shrink-0">
                        <img src={settings.qrCodeUrl} alt="QR Code" className="w-full h-full object-contain block" crossOrigin="anonymous" />
                      </div>
                    ) : (
                      <div className="w-28 h-28 sm:w-32 sm:h-32 flex flex-col items-center justify-center bg-slate-50/50 text-slate-400 shrink-0 border border-slate-200/60 rounded">
                        <span className="text-2xl mb-1">📱</span>
                        <span className="text-xs font-bold">QR</span>
                      </div>
                    )}
                    
                    {/* جدول الإجماليات (بوكس المجموع) بحواف حادة */}
                    <div className="w-[52%] max-w-[340px] flex flex-col justify-between">
                      <div className="border border-slate-200 bg-white p-2.5 mb-1.5 flex-grow flex flex-col justify-center">
                        <table className="w-full text-xs font-bold text-slate-600">
                          <tbody>
                            {Number(sale.discount) > 0 ? (
                              <>
                                <tr>
                                  <td className="text-right py-0.5 px-2">المجموع:</td>
                                  <td className="text-left py-0.5 px-2 font-mono">{Number(sale.subtotal || (Number(sale.total) + Number(sale.discount))).toLocaleString()} د.ع</td>
                                </tr>
                                <tr className="text-red-500 border-b border-slate-100 pb-0.5">
                                  <td className="text-right py-0.5 px-2">الخصم:</td>
                                  <td className="text-left py-0.5 px-2">
                                    <span dir="ltr" className="font-mono font-bold text-red-600 inline-block">-{Number(sale.discount).toLocaleString()}</span>
                                  </td>
                                </tr>
                                <tr>
                                  <td className="text-right py-0.5 px-2">الإجمالي بعد الخصم:</td>
                                  <td className="text-left py-0.5 px-2 font-mono text-slate-900">{Number(sale.total).toLocaleString()} د.ع</td>
                                </tr>
                              </>
                            ) : (
                              <tr>
                                <td className="text-right py-0.5 px-2">المجموع:</td>
                                <td className="text-left py-0.5 px-2 font-mono text-slate-900">{Number(sale.total).toLocaleString()} د.ع</td>
                              </tr>
                            )}

                            {((sale.invoiceType === 'debt' || sale.paymentMethod === 'debt' || Number(sale.remainingDebt) > 0 || (sale.payments && sale.payments.length > 0)) && !sale.isOffer) && (() => {
                              const totalAmt = Number(sale.total) || 0;
                              const paymentsSum = Array.isArray(sale.payments)
                                ? sale.payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0)
                                : 0;
                              let paidAmt = Math.max(Number(sale.paidAmount || 0), paymentsSum);
                              let remainingAmt = 0;
                              if (sale.isSettled === true || sale.paymentStatus === 'paid') {
                                remainingAmt = 0;
                                paidAmt = totalAmt;
                              } else if (sale.remainingDebt !== undefined && sale.remainingDebt !== null) {
                                remainingAmt = Number(sale.remainingDebt);
                              } else {
                                remainingAmt = Math.max(0, totalAmt - paidAmt);
                              }
                              if (totalAmt > 0 && paidAmt > 0 && remainingAmt === totalAmt) {
                                remainingAmt = Math.max(0, totalAmt - paidAmt);
                              }
                              if (paidAmt >= totalAmt && totalAmt > 0) {
                                remainingAmt = 0;
                              }
                              return (
                                <>
                                  <tr className="text-emerald-700 border-t border-slate-200">
                                    <td className="text-right pt-1 px-2">المدفوع:</td>
                                    <td className="text-left pt-1 px-2 font-mono">{paidAmt.toLocaleString()} د.ع</td>
                                  </tr>
                                  <tr className={`${remainingAmt > 0 ? 'text-rose-700' : 'text-emerald-700'} font-black`}>
                                    <td className="text-right py-0.5 px-2">{remainingAmt > 0 ? 'المتبقي (الدين):' : 'حالة الفاتورة:'}</td>
                                    <td className="text-left py-0.5 px-2 font-mono">
                                      {remainingAmt > 0 ? `${remainingAmt.toLocaleString()} د.ع` : 'مسددة بالكامل ✓'}
                                    </td>
                                  </tr>
                                </>
                              );
                            })()}
                          </tbody>
                        </table>
                      </div>
                      
                      <table className="w-full bg-[#C89B3C] text-white p-2.5 print:bg-[#C89B3C] print:!text-white">
                        <tbody>
                          <tr>
                            <td className="text-right py-1.5 px-3 font-bold text-xs sm:text-sm">
                              {sale.invoiceType === 'debt' ? 'إجمالي الفاتورة' : 'المبلغ المستحق'}
                            </td>
                            <td className="text-left py-1.5 px-3 font-bold text-base sm:text-lg font-mono">
                              {Number(sale.total).toLocaleString()} د.ع
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="w-full flex justify-end items-center border-t border-slate-200 pt-2 mb-2">
                    <span className="text-xs text-[#C89B3C] font-bold">يتبع الصفحة التالية...</span>
                  </div>
                )}

                {/* التذييل والملاحظات بحواف حادة */}
                {isLastPage && invoiceNotes && (
                  <div className="pt-2 border-t border-slate-200 mb-1" style={{ letterSpacing: '0px', direction: 'rtl' }}>
                    <div className="text-[12px] text-slate-800 mb-2 p-2.5 bg-amber-50/80 border border-amber-300 leading-relaxed text-right">
                      <strong className="text-amber-950 flex items-center gap-1.5 mb-1 font-bold text-xs">
                        <span>📝</span>
                        <span>{sale.isOffer ? 'ملاحظات وشروط العرض:' : 'ملاحظات الفاتورة:'}</span>
                      </strong>
                      <p className="whitespace-pre-wrap font-semibold text-slate-800 text-[11px] leading-relaxed pr-1">
                        {invoiceNotes}
                      </p>
                    </div>
                  </div>
                )}

                {/* نص شكر ختامي بخط مزخرف في نهاية الورقة مباشرة بدون فراغ */}
                <div className="w-full text-center pt-2 pb-0 flex items-center justify-center gap-3 flex-shrink-0" style={{ letterSpacing: '0px' }}>
                  <span className="h-px bg-slate-200/80 flex-grow max-w-[100px]"></span>
                  <p 
                    className="text-base sm:text-lg font-bold text-slate-800" 
                    style={{ 
                      fontFamily: "'Aref Ruqaa', 'Amiri', 'Traditional Arabic', serif",
                      letterSpacing: '0px'
                    }}
                  >
                    شكراً لثقتكم بنا
                  </p>
                  <span className="h-px bg-slate-200/80 flex-grow max-w-[100px]"></span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
