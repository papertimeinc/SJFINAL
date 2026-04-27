
"use client";

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext, Lead } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, CheckCircle2, User, Phone, MapPin, CreditCard, Search, FileText } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function LeadAndPartyDetailsPage() {
  const router = useRouter();
  const { leads, draft, clearCart, updateLeadStatus, addLead, cart } = useAppContext();
  
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [partyDetails, setPartyDetails] = useState({
    name: '',
    mobile: '',
    houseNo: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: 'Rajasthan',
    country: 'India',
    aadhaar: '',
    pan: '',
    passport: '',
    otherId: '',
  });

  const pendingLeads = useMemo(() => leads.filter(l => l.status === 'Pending'), [leads]);

  const handleLeadSelect = (lead: Lead) => {
    setSelectedLead(lead);
    setPartyDetails(prev => ({
      ...prev,
      name: lead.customerName,
      mobile: lead.mobile,
    }));
    toast({
      title: "Lead Selected",
      description: `Linked transaction to ${lead.customerName}`,
    });
  };

  const handleFinalize = () => {
    if (!partyDetails.name || !partyDetails.mobile) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Party Name and Mobile are required.",
      });
      return;
    }

    if (partyDetails.mobile.length !== 10) {
      toast({
        variant: "destructive",
        title: "Invalid Mobile",
        description: "Please enter a valid 10-digit mobile number.",
      });
      return;
    }

    // Finalization Logic
    let leadId = selectedLead?.id;

    if (!leadId) {
      // Create a new lead as fallback if none selected
      leadId = addLead({
        customerName: partyDetails.name,
        mobile: partyDetails.mobile,
        need: cart[0]?.name || 'Direct Walk-in',
        quantity: cart.reduce((acc, i) => acc + i.quantity, 0),
        amount: draft?.finalPayable || 0,
        cashier: 'Anita',
        assignedStaff: {
          receptionist: 'Meera',
          consultant: 'Amit',
          srSalesman: 'Suresh',
          jrSalesman: 'Rahul',
          relationshipManager: 'Priya',
          other: 'None'
        },
        status: 'Won',
      });
    }

    // Mark as WON and update with full party details
    updateLeadStatus(leadId, 'Won', {
      ...partyDetails,
      customerName: partyDetails.name,
      amount: draft?.finalPayable || 0,
    });

    toast({
      title: "Transaction Finalized",
      description: `Invoice #INV-${Math.floor(Math.random() * 9000) + 1000} generated. Printing...`,
    });
    
    // Clear and Redirect
    clearCart();
    router.push('/billing'); // Back to start of billing for next customer
  };

  return (
    <div className="fixed inset-0 bg-background flex flex-col overflow-hidden safe-bottom">
      {/* Fixed Header */}
      <header className="px-4 py-3 border-b border-border bg-card flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-8 w-8">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-bold">Party Details</h1>
        </div>
        <div className="text-[10px] font-black uppercase text-accent tracking-widest">
          Step 3: Finalize
        </div>
      </header>

      {/* Main Form Area */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-6 pb-24">
          
          {/* Section: Lead Selection */}
          <section className="space-y-3">
            <div className="flex justify-between items-center px-1">
              <h2 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-1">
                <Search className="h-3 w-3" /> Select Pending Lead
              </h2>
              <span className="text-[10px] text-accent font-bold">{pendingLeads.length} PENDING</span>
            </div>
            
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {pendingLeads.length === 0 ? (
                <div className="w-full text-center py-4 bg-secondary/10 rounded-lg text-[10px] text-muted-foreground italic">
                  No active leads - Proceed as New Party
                </div>
              ) : (
                pendingLeads.map((lead) => (
                  <Card 
                    key={lead.id} 
                    className={cn(
                      "min-w-[140px] max-w-[140px] shrink-0 glass-card border-none cursor-pointer transition-all active:scale-95",
                      selectedLead?.id === lead.id ? "bg-accent/20 ring-1 ring-accent" : "bg-card/40"
                    )}
                    onClick={() => handleLeadSelect(lead)}
                  >
                    <CardContent className="p-2 text-center">
                      <div className="text-[10px] font-black truncate">{lead.customerName}</div>
                      <div className="text-[9px] text-muted-foreground truncate">{lead.leadNumber}</div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </section>

          <Separator className="bg-border/30" />

          {/* Section: Basic Details */}
          <section className="space-y-4">
            <h2 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-1">
              <User className="h-3 w-3 text-highlight" /> Basic Information
            </h2>
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Party Name *</Label>
                <Input 
                  value={partyDetails.name}
                  onChange={(e) => setPartyDetails({...partyDetails, name: e.target.value})}
                  className="bg-secondary/20 h-10 border-none focus-visible:ring-1 focus-visible:ring-highlight"
                  placeholder="Enter full name"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Mobile Number *</Label>
                <Input 
                  type="tel"
                  value={partyDetails.mobile}
                  onChange={(e) => setPartyDetails({...partyDetails, mobile: e.target.value})}
                  className="bg-secondary/20 h-10 border-none focus-visible:ring-1 focus-visible:ring-highlight font-mono"
                  placeholder="10-digit mobile"
                />
              </div>
            </div>
          </section>

          {/* Section: Address Details */}
          <section className="space-y-4">
            <h2 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3 text-accent" /> Address / Location
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">House / Flat No.</Label>
                <Input 
                  value={partyDetails.houseNo}
                  onChange={(e) => setPartyDetails({...partyDetails, houseNo: e.target.value})}
                  className="bg-secondary/20 h-9 border-none"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">City</Label>
                <Input 
                  value={partyDetails.city}
                  onChange={(e) => setPartyDetails({...partyDetails, city: e.target.value})}
                  className="bg-secondary/20 h-9 border-none"
                />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Address Line 1</Label>
                <Input 
                  value={partyDetails.addressLine1}
                  onChange={(e) => setPartyDetails({...partyDetails, addressLine1: e.target.value})}
                  className="bg-secondary/20 h-9 border-none"
                />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Address Line 2</Label>
                <Input 
                  value={partyDetails.addressLine2}
                  onChange={(e) => setPartyDetails({...partyDetails, addressLine2: e.target.value})}
                  className="bg-secondary/20 h-9 border-none"
                />
              </div>
            </div>
          </section>

          {/* Section: Identity Details */}
          <section className="space-y-4">
            <h2 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-1">
              <CreditCard className="h-3 w-3 text-green-400" /> Identity Verification
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Aadhaar Card</Label>
                <Input 
                  value={partyDetails.aadhaar}
                  onChange={(e) => setPartyDetails({...partyDetails, aadhaar: e.target.value})}
                  className="bg-secondary/20 h-9 border-none font-mono"
                  placeholder="Last 4 digits"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">PAN Card</Label>
                <Input 
                  value={partyDetails.pan}
                  onChange={(e) => setPartyDetails({...partyDetails, pan: e.target.value})}
                  className="bg-secondary/20 h-9 border-none font-mono"
                  placeholder="ABCDE1234F"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Passport No.</Label>
                <Input 
                  value={partyDetails.passport}
                  onChange={(e) => setPartyDetails({...partyDetails, passport: e.target.value})}
                  className="bg-secondary/20 h-9 border-none font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Other ID</Label>
                <Input 
                  value={partyDetails.otherId}
                  onChange={(e) => setPartyDetails({...partyDetails, otherId: e.target.value})}
                  className="bg-secondary/20 h-9 border-none"
                />
              </div>
            </div>
          </section>
        </div>
      </ScrollArea>

      {/* Fixed Footer */}
      <footer className="bg-card border-t border-border p-3 flex gap-3 z-50 shadow-2xl">
        <Button 
          variant="outline" 
          className="flex-1 font-bold text-xs h-11 border-muted-foreground/30" 
          onClick={() => router.back()}
        >
          <ChevronLeft className="mr-1 h-4 w-4" /> PAYMENTS
        </Button>
        <Button 
          className="flex-[2] bg-green-600 hover:bg-green-700 text-white font-black text-xs h-11 shadow-lg shadow-green-900/40"
          onClick={handleFinalize}
        >
          COMPLETE & PRINT <CheckCircle2 className="ml-2 h-4 w-4" />
        </Button>
      </footer>
    </div>
  );
}
