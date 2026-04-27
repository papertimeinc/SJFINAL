"use client";

import { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAppContext } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Printer, ChevronLeft, Download, CheckCircle2, Trophy } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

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

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-white text-black p-4 sm:p-8">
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
      <Card className="max-w-4xl mx-auto border-2 border-slate-200 shadow-none print:border-none">
        <CardContent className="p-8 space-y-8">
          {/* Header */}
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-slate-500 font-bold text-[10px] uppercase tracking-tighter italic">
                <Trophy className="h-3 w-3 text-amber-500" /> Indian Iconic Award Winner
              </div>
              <h1 className="text-4xl font-black tracking-tighter uppercase text-primary mb-1">Subhash Jewellers</h1>
              <p className="text-sm font-bold">Scf-32, Sec 8-b, Chandigarh</p>
              <p className="text-xs text-muted-foreground">GSTIN: 08ABCDE1234F1Z5</p>
              <p className="text-xs font-bold">Phone: +91 98154 96688</p>
            </div>
            <div className="text-right">
              <h2 className="text-xl font-bold uppercase tracking-widest text-slate-500">Tax Invoice</h2>
              <div className="mt-2 text-sm">
                <p><strong>Invoice No:</strong> {tx.invoiceNo}</p>
                <p><strong>Date:</strong> {tx.date}</p>
                <p><strong>Time:</strong> {tx.time}</p>
              </div>
            </div>
          </div>

          <Separator className="bg-slate-200" />

          {/* Customer & Billing Details */}
          <div className="grid grid-cols-2 gap-8">
            <div>
              <h3 className="text-xs font-black uppercase text-slate-400 mb-2">Billed To</h3>
              <p className="font-bold text-lg">{tx.customerName}</p>
              <p className="text-sm">Mobile: {tx.mobile}</p>
            </div>
            <div className="text-right">
              <h3 className="text-xs font-black uppercase text-slate-400 mb-2">Payment Mode</h3>
              <div className="text-sm font-medium">
                {tx.payment.payments.cash > 0 && <p>Cash: ₹{tx.payment.payments.cash.toLocaleString()}</p>}
                {tx.payment.payments.upi > 0 && <p>UPI: ₹{tx.payment.payments.upi.toLocaleString()}</p>}
                {tx.payment.payments.card > 0 && <p>Card: ₹{tx.payment.payments.card.toLocaleString()}</p>}
                {tx.payment.payments.bank > 0 && <p>Bank: ₹{tx.payment.payments.bank.toLocaleString()}</p>}
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow className="border-slate-200">
                  <TableHead className="text-black font-black uppercase text-[10px]">Description</TableHead>
                  <TableHead className="text-black font-black uppercase text-[10px] text-center">HSN</TableHead>
                  <TableHead className="text-black font-black uppercase text-[10px] text-right">Qty/Weight</TableHead>
                  <TableHead className="text-black font-black uppercase text-[10px] text-right">Rate</TableHead>
                  <TableHead className="text-black font-black uppercase text-[10px] text-right">GST (3%)</TableHead>
                  <TableHead className="text-black font-black uppercase text-[10px] text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tx.items.map((item, index) => (
                  <TableRow key={index} className="border-slate-100">
                    <TableCell className="py-4">
                      <div className="font-bold text-sm">{item.name}</div>
                      <div className="text-[10px] text-slate-500">{item.category}</div>
                    </TableCell>
                    <TableCell className="text-center text-xs font-mono">{item.hsnCode}</TableCell>
                    <TableCell className="text-right text-xs font-medium">
                      {item.quantity}{item.unit === 'grams' ? 'g' : 'p'}
                    </TableCell>
                    <TableCell className="text-right text-xs font-mono">₹{item.baseRate.toLocaleString()}</TableCell>
                    <TableCell className="text-right text-xs font-mono">
                      ₹{Math.round(item.cgst + item.sgst + item.igst + item.utgst).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-bold text-sm">₹{Math.round(item.total).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Totals Section */}
          <div className="flex justify-end pt-4">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 font-bold uppercase">Subtotal</span>
                <span className="font-mono">₹{Math.round(tx.totalAmount / 1.03).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 font-bold uppercase">GST Total</span>
                <span className="font-mono">₹{Math.round(tx.totalAmount - (tx.totalAmount / 1.03)).toLocaleString()}</span>
              </div>
              <Separator className="bg-slate-200" />
              <div className="flex justify-between items-center pt-1">
                <span className="text-sm font-black uppercase tracking-widest text-primary">Grand Total</span>
                <span className="text-2xl font-black">₹{tx.totalAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Footer Notes */}
          <div className="pt-12 grid grid-cols-2 gap-8 items-end">
            <div className="text-[10px] space-y-1">
              <p className="font-bold uppercase mb-2">Terms & Conditions:</p>
              <p>1. Goods once sold will not be taken back or exchanged.</p>
              <p>2. Making charges are non-refundable in case of returns.</p>
              <p>3. Subject to Chandigarh Jurisdiction.</p>
            </div>
            <div className="text-right space-y-12">
              <div className="text-[10px] font-bold uppercase text-slate-400">Authorized Signatory</div>
              <Separator className="bg-black w-32 ml-auto" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Styles for Printing */}
      <style jsx global>{`
        @media print {
          body {
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .no-print, header, footer, nav, button {
            display: none !important;
          }
          .print\:border-none {
            border: none !important;
          }
          .print\:shadow-none {
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
}
