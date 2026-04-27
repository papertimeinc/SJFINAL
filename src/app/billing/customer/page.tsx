
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext, Lead } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, CheckCircle2, User, Phone, Search, UserPlus } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

export default function LeadCustomerSelectionPage() {
  const router = useRouter();
  const { leads, draft, clearCart, updateLeadStatus } = useAppContext();
  
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [customer, setCustomer] = useState({
    name: '',
    mobile: '',
    aadhaar: '',
  });

  const handleLeadSelect = (lead: Lead) => {
    setSelectedLead(lead);
    setCustomer({
      name: lead.customerName,
      mobile: lead.mobile,
      aadhaar: '',
    });
  };

  const handleFinalize = () => {
    if (!customer.name || !customer.mobile) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Customer Name and Mobile are required.",
      });
      return;
    }

    // Process finalization logic
    if (selectedLead) {
      updateLeadStatus(selectedLead.id, 'Won');
    }

    toast({
      title: "Bill Finalized Successfully",
      description: `Invoice #INV-${Math.floor(Math.random() * 9000) + 1000} generated for ${customer.name}.`,
    });
    
    clearCart();
    router.push('/');
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-8 w-8">
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">Customer & Lead</h1>
      </div>

      {/* Transaction Summary Snippet */}
      <Card className="bg-highlight/10 border border-highlight/20">
        <CardContent className="p-4 flex justify-between items-center">
          <div>
            <span className="text-[10px] font-black uppercase text-muted-foreground block">Draft Amount</span>
            <span className="text-xl font-black text-highlight">₹{draft?.finalPayable.toLocaleString()}</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-black uppercase text-muted-foreground block">Status</span>
            <span className={cn(
              "text-xs font-bold uppercase",
              draft?.paymentStatus === 'paid' ? "text-green-400" : "text-yellow-400"
            )}>
              {draft?.paymentStatus}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Lead Selection */}
      <div className="space-y-3">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Select Active Lead</h2>
          <span className="text-[10px] text-accent font-bold">PENDING LEADS ({leads.filter(l => l.status === 'Pending').length})</span>
        </div>
        
        <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1 custom-scrollbar">
          {leads.filter(l => l.status === 'Pending').length === 0 ? (
            <div className="text-center py-4 bg-secondary/10 rounded-lg text-xs text-muted-foreground italic">
              No pending leads found
            </div>
          ) : (
            leads.filter(l => l.status === 'Pending').map((lead) => (
              <Card 
                key={lead.id} 
                className={cn(
                  "glass-card border-none cursor-pointer transition-all active:scale-[0.98]",
                  selectedLead?.id === lead.id ? "bg-primary/30 ring-1 ring-primary" : "bg-card/40"
                )}
                onClick={() => handleLeadSelect(lead)}
              >
                <CardContent className="p-3 flex justify-between items-center">
                  <div>
                    <div className="text-sm font-bold">{lead.customerName}</div>
                    <div className="text-[10px] text-muted-foreground">{lead.need} • {lead.leadNumber}</div>
                  </div>
                  <CheckCircle2 className={cn(
                    "h-5 w-5",
                    selectedLead?.id === lead.id ? "text-accent" : "text-muted-foreground/20"
                  )} />
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      <Separator className="bg-border/30" />

      {/* Customer Details Form */}
      <div className="space-y-4">
        <h2 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground px-1">Customer Information</h2>
        
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
              <User className="h-3 w-3" /> Customer Name
            </Label>
            <Input 
              placeholder="Enter full name" 
              value={customer.name}
              onChange={(e) => setCustomer({...customer, name: e.target.value})}
              className="bg-secondary/20 h-10"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                <Phone className="h-3 w-3" /> Mobile Number
              </Label>
              <Input 
                type="tel"
                placeholder="10-digit mobile" 
                value={customer.mobile}
                onChange={(e) => setCustomer({...customer, mobile: e.target.value})}
                className="bg-secondary/20 h-10 font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Aadhaar (Last 4)</Label>
              <Input 
                placeholder="Optional" 
                value={customer.aadhaar}
                onChange={(e) => setCustomer({...customer, aadhaar: e.target.value})}
                className="bg-secondary/20 h-10 font-mono"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer Navigation */}
      <footer className="fixed bottom-0 left-0 right-0 h-16 bg-card border-t border-border px-4 py-3 flex gap-3 z-50">
        <Button variant="outline" className="flex-1 font-bold text-xs" onClick={() => router.back()}>
          <ChevronLeft className="mr-2 h-4 w-4" /> PAYMENTS
        </Button>
        <Button 
          className="flex-1 bg-green-600 hover:bg-green-700 text-white font-black text-xs"
          onClick={handleFinalize}
        >
          FINALIZE & PRINT <CheckCircle2 className="ml-2 h-4 w-4" />
        </Button>
      </footer>
    </div>
  );
}
