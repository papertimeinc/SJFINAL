
"use client";

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext, TransactionDraft } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, Banknote, CreditCard, Landmark, Smartphone, FileText, Info } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';

export default function PaymentDetailsPage() {
  const router = useRouter();
  const { cart, setTransactionDraft, draft } = useAppContext();

  const summary = useMemo(() => {
    return cart.reduce((acc, item) => {
      return {
        taxable: acc.taxable + item.subtotal + item.roundOff,
        cgst: acc.cgst + item.cgst,
        sgst: acc.sgst + item.sgst,
        igst: acc.igst + item.igst,
        utgst: acc.utgst + item.utgst,
        total: acc.total + item.total,
      };
    }, { taxable: 0, cgst: 0, sgst: 0, igst: 0, utgst: 0, total: 0 });
  }, [cart]);

  const [transactionRoundOff, setTransactionRoundOff] = useState(draft?.transactionRoundOff ?? 0);
  const [payments, setPayments] = useState(draft?.payments ?? {
    cash: 0,
    card: 0,
    bank: 0,
    upi: 0,
  });
  const [description, setDescription] = useState(draft?.description ?? '');

  const finalPayable = Math.round(summary.total + transactionRoundOff);
  const totalPaid = Object.values(payments).reduce((sum, val) => sum + val, 0);
  const balance = finalPayable - totalPaid;

  const handlePaymentChange = (mode: keyof typeof payments, val: string) => {
    const numericVal = parseFloat(val) || 0;
    const currentTotalWithoutThis = totalPaid - payments[mode];
    if (currentTotalWithoutThis + numericVal > finalPayable) {
      toast({
        variant: "destructive",
        title: "Overpayment",
        description: "Total payment cannot exceed final payable amount.",
      });
      return;
    }
    setPayments(prev => ({ ...prev, [mode]: numericVal }));
  };

  const handleNext = () => {
    if (totalPaid <= 0) {
      toast({
        variant: "destructive",
        title: "Payment Required",
        description: "Please enter at least one payment mode.",
      });
      return;
    }

    const draftData: TransactionDraft = {
      payments,
      transactionRoundOff,
      description,
      totalPaid,
      balance,
      finalPayable,
      billingStatus: 'draft',
      paymentStatus: balance === 0 ? 'paid' : 'partial',
    };

    setTransactionDraft(draftData);
    router.push('/billing/customer');
  };

  return (
    <div className="fixed inset-0 bg-background flex flex-col overflow-hidden safe-bottom">
      <header className="px-4 py-3 border-b border-border bg-card flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-8 w-8">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Payment Details</h1>
        </div>
        <div className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">
          Step 3 of 4
        </div>
      </header>

      <div className="flex-1 overflow-auto p-4 space-y-6">
        {/* Amount Summary */}
        <Card className="glass-card overflow-hidden border-none shadow-lg">
          <div className="bg-primary/20 px-4 py-3 border-b border-primary/30 flex justify-between items-center">
            <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Amount Summary</span>
            <Info className="h-3 w-3 text-accent" />
          </div>
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Taxable Amount</span>
              <span className="font-mono">₹{summary.taxable.toLocaleString()}</span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-muted-foreground/80">
                <span>GST Breakdown</span>
                <span className="font-mono">
                  {summary.cgst > 0 && `CGST: ₹${Math.round(summary.cgst)} `}
                  {summary.sgst > 0 && `SGST: ₹${Math.round(summary.sgst)} `}
                  {summary.igst > 0 && `IGST: ₹${Math.round(summary.igst)} `}
                  {summary.utgst > 0 && `UTGST: ₹${Math.round(summary.utgst)}`}
                </span>
              </div>
              <div className="flex justify-between text-xs font-bold">
                <span>Gross Total</span>
                <span className="font-mono">₹{Math.round(summary.total).toLocaleString()}</span>
              </div>
            </div>
            
            <Separator className="bg-border/30" />
            
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Round Off (₹)</Label>
                <Input
                  type="number"
                  value={transactionRoundOff || ''}
                  onChange={(e) => setTransactionRoundOff(parseFloat(e.target.value) || 0)}
                  className="h-8 text-xs font-mono bg-secondary/20 mt-1"
                  placeholder="0.00"
                />
              </div>
              <div className="text-right">
                <Label className="text-[10px] uppercase font-black text-highlight">Final Payable</Label>
                <div className="text-2xl font-black text-highlight">₹{finalPayable.toLocaleString()}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Modes */}
        <div className="space-y-3">
          <h2 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground px-1">Payment Selection</h2>
          <div className="grid grid-cols-1 gap-3">
            <PaymentInput 
              icon={Banknote} 
              label="Cash" 
              value={payments.cash} 
              color="text-green-400" 
              onChange={(v) => handlePaymentChange('cash', v)} 
            />
            <PaymentInput 
              icon={CreditCard} 
              label="Card" 
              value={payments.card} 
              color="text-blue-400" 
              onChange={(v) => handlePaymentChange('card', v)} 
            />
            <PaymentInput 
              icon={Landmark} 
              label="Bank / NEFT" 
              value={payments.bank} 
              color="text-purple-400" 
              onChange={(v) => handlePaymentChange('bank', v)} 
            />
            <PaymentInput 
              icon={Smartphone} 
              label="UPI / App" 
              value={payments.upi} 
              color="text-accent" 
              onChange={(v) => handlePaymentChange('upi', v)} 
            />
          </div>
        </div>

        {/* Status Indicators */}
        <Card className="glass-card p-4 border-none shadow-inner bg-zinc-900/40">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground block">Total Paid</span>
              <span className="text-lg font-black font-mono">₹{totalPaid.toLocaleString()}</span>
            </div>
            <div className="space-y-1 text-right">
              <span className="text-[10px] uppercase font-bold text-muted-foreground block">Balance</span>
              <span className={cn(
                "text-lg font-black font-mono",
                balance === 0 ? "text-green-400" : "text-red-400"
              )}>
                ₹{balance.toLocaleString()}
              </span>
            </div>
          </div>
        </Card>

        {/* Description */}
        <div className="space-y-2 pb-4">
          <Label className="text-[10px] uppercase font-bold text-muted-foreground">Internal Notes</Label>
          <Textarea 
            placeholder="Optional transaction notes..." 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="bg-secondary/20 min-h-[60px] text-xs"
          />
        </div>
      </div>

      {/* Navigation Footer */}
      <footer className="h-16 bg-card border-t border-border px-4 py-3 flex gap-3 z-50 shrink-0">
        <Button variant="outline" className="flex-1 font-bold h-11 text-xs" onClick={() => router.back()}>
          <ChevronLeft className="mr-2 h-4 w-4" /> BACK
        </Button>
        <Button 
          className="flex-1 bg-highlight text-black hover:bg-highlight/90 font-black h-11 text-xs"
          onClick={handleNext}
        >
          NEXT <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </footer>
    </div>
  );
}

function PaymentInput({ icon: Icon, label, value, color, onChange }: { 
  icon: any, 
  label: string, 
  value: number, 
  color: string,
  onChange: (val: string) => void 
}) {
  return (
    <Card className="glass-card border-none bg-card/40">
      <CardContent className="p-3 flex items-center gap-4">
        <div className={cn("p-2 rounded-lg bg-white/5", color)}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <Label className="text-[10px] uppercase font-bold text-muted-foreground">{label}</Label>
          <Input
            type="number"
            inputMode="decimal"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className="h-8 border-none bg-transparent font-mono text-lg focus-visible:ring-0 p-0"
            placeholder="0.00"
          />
        </div>
      </CardContent>
    </Card>
  );
}
