
"use client";

import { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAppContext, CartItem } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Printer, ChevronLeft, CheckCircle2, Trophy } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { calculateJewelryItem } from '@/lib/jewelry-math';

export default function InvoicePrintPage() {
  const { id } = useParams();
  const router = useRouter();
  const { transactions } = useAppContext();

  const tx = useMemo(() => {
    return transactions.find(t => t.id === id);
  }, [transactions, id]);

  if (!tx) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 space-y-4">
        <p className="text-muted-foreground">Invoice not found.</p>
        <Button onClick={() => router.push('/')}>Back to Home</Button>
      </div>
    );
  }

  const totalsSummary = useMemo(() => {
    return tx.items.reduce((acc, item) => {
      const res = calculateJewelryItem({
        baseRate: item.baseRate,
        quantity: item.quantity,
        discount1: item.discount1,
        discount1Type: item.discount1Type,
        discount2: item.discount2,
        discount2Type: item.discount2Type,
        valueAddition: item.valueAddition,
        valueAdditionType: item.valueAdditionType || 'percent',
        roundOff: item.roundOff,
        gstType: item.gstType
      });
      return {
        taxable: acc.taxable + res.subAfterVA,
        gst: acc.gst + res.gstAmount,
        discount: acc.discount + res.disc1Amount + res.disc2Amount
      };
    }, { taxable: 0, gst: 0, discount: 0 });
  }, [tx]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-white text-black p-4 sm:p-8 selection:bg-slate-200">
      {/* Action Bar - Hidden during print */}
      <div className="max-w-4xl mx-auto mb-8 flex justify-between items-center print:hidden no-print">
        <Button variant="outline" size="sm" onClick={() => router.push('/')}>
          <ChevronLeft className="mr-2 h-4 w-4" /> DASHBOARD
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint} className="bg-slate-100">
            <Printer className="mr-2 h-4 w-4" /> PRINT / SAVE AS PDF
          </Button>
          <Button size="sm" onClick={() => router.push('/ledger')} className="bg-primary text-white hover:bg-primary/90">
            VIEW LEDGER <CheckCircle2 className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Invoice Content */}
      <Card className="max-w-2xl mx-auto border border-slate-300 shadow-none print:border-none">
        <CardContent className="p-6 space-y-6">
          {/* Header */}
          <div className="text-center space-y-1">
            <div className="flex items-center justify-center gap-1 text-slate-500 font-bold text-[8px] uppercase tracking-tighter italic">
              <Trophy className="h-2 w-2 text-amber-500" /> Indian Iconic Award Winner
            </div>
            <h1 className="text-2xl font-black tracking-tighter uppercase text-primary">Subhash Jewellers</h1>
            <p className="text-[10px] font-bold">Scf-32, Sec 8-b, Chandigarh</p>
            <p className="text-[9px] text-muted-foreground">GSTIN: 08ABCDE1234F1Z5 • Phone: +91 98154 96688</p>
            <div className="bg-slate-100 py-1 mt-2 text-[10px] font-black uppercase tracking-widest border-y border-slate-200">
              Tax Invoice
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-[10px]">
            <div className="space-y-1">
              <p><strong>Party:</strong> {tx.customerName}</p>
              <p><strong>Mobile:</strong> {tx.mobile}</p>
            </div>
            <div className="text-right space-y-1">
              <p><strong>Inv No:</strong> {tx.invoiceNo}</p>
              <p><strong>Date:</strong> {tx.date} {tx.time}</p>
            </div>
          </div>

          <Separator className="bg-slate-200" />

          {/* Items - Full Breakdown Stacked */}
          <div className="space-y-6">
            {tx.items.map((item, index) => {
              const res = calculateJewelryItem({
                baseRate: item.baseRate,
                quantity: item.quantity,
                discount1: item.discount1,
                discount1Type: item.discount1Type,
                discount2: item.discount2,
                discount2Type: item.discount2Type,
                valueAddition: item.valueAddition,
                valueAdditionType: item.valueAdditionType || 'percent',
                roundOff: item.roundOff,
                gstType: item.gstType
              });

              return (
                <div key={index} className="space-y-1 border-b border-slate-100 pb-4">
                  <div className="flex justify-between items-start font-black text-xs uppercase mb-1">
                    <span>{index + 1}. {item.name}</span>
                    <span>HSN: {item.hsnCode}</span>
                  </div>

                  <CalculationRow label="Base Rate" value={item.baseRate} unit={item.unit} qty={item.quantity} total={res.baseValue} />
                  
                  {res.disc1Amount > 0 && (
                    <CalculationRow label={`Discount 1 (${item.discount1}${item.discount1Type === 'percent' ? '%' : ' Flat'})`} value={res.disc1Amount} negative />
                  )}

                  {res.disc2Amount > 0 && (
                    <CalculationRow label={`Extra Discount (${item.discount2}${item.discount2Type === 'percent' ? '%' : ' Flat'})`} value={res.disc2Amount} negative />
                  )}

                  {res.vaAmount > 0 && (
                    <CalculationRow label={`Value Addition (${item.valueAddition}${item.valueAdditionType === 'percent' ? '%' : ' Fixed'})`} value={res.vaAmount} />
                  )}

                  {Math.abs(item.roundOff) > 0 && (
                    <CalculationRow label="Round Off" value={item.roundOff} negative={item.roundOff < 0} />
                  )}

                  {/* GST Detail */}
                  <div className="flex justify-between items-center text-[9px] pt-1 italic text-slate-600">
                    <span>Taxable: ₹{res.subAfterVA.toFixed(2)} | GST (3%):</span>
                    <span>
                      ₹{res.gstAmount.toFixed(2)}
                      <span className="ml-1 opacity-60">({res.cgst.toFixed(2)} + {res.sgst.toFixed(2)})</span>
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-2 font-black text-sm">
                    <span className="uppercase text-[10px]">Item Total</span>
                    <span>₹{Math.round(item.total).toLocaleString()}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t-2 border-double border-slate-200">
            <div className="w-full flex flex-col items-end space-y-1">
              <div className="flex justify-between w-56 text-[10px] text-slate-500">
                <span>Total Taxable Amount</span>
                <span>₹{totalsSummary.taxable.toLocaleString()}</span>
              </div>
              <div className="flex justify-between w-56 text-[10px] text-slate-500">
                <span>Total Discounts Given</span>
                <span className="text-red-600">-₹{totalsSummary.discount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between w-56 text-[10px] font-bold">
                <span>Total GST (3%)</span>
                <span>₹{totalsSummary.gst.toLocaleString()}</span>
              </div>
              <div className="flex justify-between w-56 pt-2 border-t border-slate-200">
                <span className="text-xs font-black uppercase">Grand Total</span>
                <span className="text-xl font-black text-primary">₹{tx.totalAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-2 rounded text-[9px] space-y-1">
            <p className="font-black uppercase text-slate-400">Payment Breakdown</p>
            {tx.payment.payments.cash > 0 && <p>Cash: ₹{tx.payment.payments.cash.toLocaleString()}</p>}
            {tx.payment.payments.upi > 0 && <p>UPI: ₹{tx.payment.payments.upi.toLocaleString()}</p>}
            {tx.payment.payments.card > 0 && <p>Card: ₹{tx.payment.payments.card.toLocaleString()}</p>}
            {tx.payment.payments.bank > 0 && <p>Bank: ₹{tx.payment.payments.bank.toLocaleString()}</p>}
          </div>

          <div className="pt-8 text-[8px] text-center text-slate-400 space-y-1">
            <p className="font-bold">E. & O.E.</p>
            <p>Goods once sold will not be taken back or exchanged.</p>
            <p>Subject to Chandigarh Jurisdiction.</p>
            <p className="pt-4 font-black uppercase text-black">Authorized Signatory</p>
          </div>
        </CardContent>
      </Card>

      <style jsx global>{`
        @media print {
          body { background: white !important; margin: 0; padding: 0; }
          .no-print { display: none !important; }
        }
      `}</style>
    </div>
  );
}

function CalculationRow({ label, value, unit, qty, total, negative, highlight }: { 
  label: string, 
  value: number, 
  unit?: string, 
  qty?: number, 
  total?: number,
  negative?: boolean,
  highlight?: boolean
}) {
  return (
    <div className={`flex justify-between items-center text-[10px] ${highlight ? 'font-bold bg-slate-50 px-1 py-0.5 rounded' : 'text-slate-600'}`}>
      <span>{label} {qty && unit && `(${qty}${unit === 'grams' ? 'g' : 'p'} × ₹${value.toLocaleString()})`}</span>
      <span className="font-mono">
        {negative ? '-' : (label.includes('Subtotal') || total ? '' : '+')}
        ₹{Math.round(total || value).toLocaleString()}
      </span>
    </div>
  );
}
