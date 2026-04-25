"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronLeft, CreditCard, Banknote, Smartphone, Receipt, Printer, CheckCircle2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, clearCart } = useAppContext();
  
  const totalAmount = cart.reduce((sum, item) => sum + item.total, 0);
  const roundedTotal = Math.round(totalAmount);

  const [payments, setPayments] = useState({
    cash: 0,
    card: 0,
    upi: 0,
    bank: 0,
  });

  const [customer, setCustomer] = useState({
    name: '',
    mobile: '',
    aadhaar: '',
  });

  const paidAmount = Object.values(payments).reduce((sum, val) => sum + val, 0);
  const balance = roundedTotal - paidAmount;

  const handlePaymentChange = (mode: keyof typeof payments, val: string) => {
    setPayments({ ...payments, [mode]: Number(val) || 0 });
  };

  const handleFinish = () => {
    if (balance !== 0) {
      toast({
        variant: "destructive",
        title: "Payment Mismatch",
        description: `Remaining balance must be ₹0. Current balance: ₹${balance.toLocaleString()}`,
      });
      return;
    }

    toast({
      title: "Bill Generated Successfully",
      description: "Bill #INV-2023-001 has been saved to records.",
    });
    clearCart();
    router.push('/');
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <h1 className="text-2xl font-bold">Settlement</h1>
      </div>

      <Card className="bg-primary/20 border-primary/30">
        <CardContent className="p-6 flex justify-between items-center">
          <div>
            <div className="text-xs uppercase font-bold text-muted-foreground">Invoice Amount</div>
            <div className="text-3xl font-black text-highlight">₹{roundedTotal.toLocaleString()}</div>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase font-bold text-muted-foreground">Balance</div>
            <div className={cn(
              "text-lg font-bold",
              balance === 0 ? "text-green-400" : "text-red-400"
            )}>
              {balance === 0 ? "PAID" : `₹${balance.toLocaleString()}`}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-sm uppercase font-bold text-muted-foreground px-1">Customer Party Details</h2>
        <Card className="glass-card">
          <CardContent className="p-4 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Full Name</Label>
              <Input 
                placeholder="Enter customer name" 
                value={customer.name} 
                onChange={(e) => setCustomer({...customer, name: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Mobile</Label>
                <Input 
                  placeholder="10-digit number" 
                  value={customer.mobile} 
                  onChange={(e) => setCustomer({...customer, mobile: e.target.value})}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Aadhaar (Optional)</Label>
                <Input 
                  placeholder="Last 4 digits" 
                  value={customer.aadhaar} 
                  onChange={(e) => setCustomer({...customer, aadhaar: e.target.value})}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm uppercase font-bold text-muted-foreground px-1">Payment Breakdown</h2>
        <Card className="glass-card">
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-green-500/10 text-green-400">
                <Banknote className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <Label className="text-xs font-bold uppercase">Cash Amount</Label>
                <Input 
                  type="number" 
                  className="mt-1 font-mono text-lg" 
                  value={payments.cash || ''} 
                  onChange={(e) => handlePaymentChange('cash', e.target.value)} 
                />
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-blue-500/10 text-blue-400">
                <Smartphone className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <Label className="text-xs font-bold uppercase">UPI / Online</Label>
                <Input 
                  type="number" 
                  className="mt-1 font-mono text-lg" 
                  value={payments.upi || ''} 
                  onChange={(e) => handlePaymentChange('upi', e.target.value)} 
                />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-purple-500/10 text-purple-400">
                <CreditCard className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <Label className="text-xs font-bold uppercase">Card Payment</Label>
                <Input 
                  type="number" 
                  className="mt-1 font-mono text-lg" 
                  value={payments.card || ''} 
                  onChange={(e) => handlePaymentChange('card', e.target.value)} 
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4">
        <Button variant="outline" className="flex-1 py-6" onClick={() => router.back()}>
          DRAFT
        </Button>
        <Button 
          className="flex-1 py-6 bg-green-600 hover:bg-green-700 font-bold"
          disabled={balance !== 0}
          onClick={handleFinish}
        >
          <CheckCircle2 className="mr-2 h-5 w-5" /> FINALIZE BILL
        </Button>
      </div>
    </div>
  );
}
