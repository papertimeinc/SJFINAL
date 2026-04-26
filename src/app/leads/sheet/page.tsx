"use client";

import { useState } from 'react';
import { useAppContext, Lead } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Info, FileSpreadsheet, FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function LeadsSheetPage() {
  const router = useRouter();
  const { leads } = useAppContext();
  const [selectedLeadForJustification, setSelectedLeadForJustification] = useState<Lead | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Won': return 'bg-green-500/20';
      case 'Lost': return 'bg-red-500/20';
      default: return 'bg-card/40';
    }
  };

  return (
    <div className="fixed inset-0 bg-background flex flex-col overflow-hidden pb-16">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-border/50 bg-card">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-8 w-8">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-lg font-bold leading-none">Leads Sheet</h1>
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Subhash Jewellers</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" className="h-8 w-8 rounded-full">
            <FileSpreadsheet className="h-4 w-4 text-green-500" />
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8 rounded-full">
            <FileText className="h-4 w-4 text-blue-500" />
          </Button>
        </div>
      </header>

      {/* Sheet Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Fixed Panel (25%) */}
        <div className="w-[30%] bg-zinc-800/50 border-r border-border/50 flex flex-col">
          {/* Fixed Header */}
          <div className="flex bg-zinc-900 border-b border-border/50 h-10 items-center px-2 text-[10px] font-black uppercase text-muted-foreground">
            <span className="w-full text-center">Time / POS / RM / SN</span>
          </div>
          {/* Scrollable Rows */}
          <div className="flex-1 overflow-y-auto no-scrollbar">
            {leads.map((lead) => (
              <div 
                key={lead.id} 
                className={cn(
                  "h-20 border-b border-border/30 px-2 py-1.5 flex flex-col justify-between text-[10px]",
                  getStatusColor(lead.status)
                )}
              >
                <div className="flex justify-between font-bold">
                  <span>{lead.time}</span>
                  <span className="text-highlight">{lead.leadNumber}</span>
                </div>
                <div className="truncate text-muted-foreground uppercase font-black">{lead.cashier}</div>
                <div className="truncate text-accent font-bold italic">{lead.assignedStaff.relationshipManager}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Scrollable Panel (75%) */}
        <div className="flex-1 bg-yellow-500/[0.03] flex flex-col overflow-hidden">
          {/* Horizontal Scroller for Content */}
          <div className="flex-1 overflow-x-auto">
            <div className="min-w-[800px] flex flex-col h-full">
              {/* Scrollable Header */}
              <div className="flex bg-zinc-900 border-b border-border/50 h-10 items-center text-[10px] font-black uppercase text-muted-foreground">
                <div className="w-40 px-3">Need / Requirement</div>
                <div className="w-24 px-3">Receptionist</div>
                <div className="w-24 px-3">Consultant</div>
                <div className="w-24 px-3">Sr Salesman</div>
                <div className="w-24 px-3">Jr Salesman</div>
                <div className="w-16 px-3">Qty</div>
                <div className="w-24 px-3">Amount</div>
                <div className="w-24 px-3">Cashier</div>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto">
                {leads.map((lead) => (
                  <div 
                    key={lead.id} 
                    className={cn(
                      "flex h-20 border-b border-border/30 items-center text-xs",
                      getStatusColor(lead.status)
                    )}
                  >
                    <div className="w-40 px-3 font-medium line-clamp-2 text-[11px]">{lead.need}</div>
                    <StaffCell value={lead.assignedStaff.receptionist} onClick={() => setSelectedLeadForJustification(lead)} />
                    <StaffCell value={lead.assignedStaff.consultant} onClick={() => setSelectedLeadForJustification(lead)} />
                    <StaffCell value={lead.assignedStaff.srSalesman} onClick={() => setSelectedLeadForJustification(lead)} />
                    <StaffCell value={lead.assignedStaff.jrSalesman} onClick={() => setSelectedLeadForJustification(lead)} />
                    <div className="w-16 px-3 font-mono">{lead.quantity}</div>
                    <div className="w-24 px-3 font-mono font-bold text-highlight">₹{lead.amount.toLocaleString()}</div>
                    <div className="w-24 px-3 text-muted-foreground">{lead.cashier}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Justification Dialog */}
      <Dialog open={!!selectedLeadForJustification} onOpenChange={() => setSelectedLeadForJustification(null)}>
        <DialogContent className="glass-card max-w-[90%] rounded-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Info className="h-5 w-5 text-accent" />
              Staff Detail & Context
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="bg-secondary/30 p-3 rounded-lg text-sm">
              <p><strong>Lead:</strong> {selectedLeadForJustification?.leadNumber}</p>
              <p><strong>Customer:</strong> {selectedLeadForJustification?.customerName}</p>
              <p><strong>Status:</strong> {selectedLeadForJustification?.status}</p>
            </div>
            {selectedLeadForJustification?.status === 'Lost' && (
              <div className="space-y-2">
                <div className="text-[10px] uppercase font-bold text-muted-foreground">Loss Justification</div>
                <div className="p-3 border border-red-500/20 bg-red-500/5 rounded-lg text-sm italic">
                  {selectedLeadForJustification?.justification || "Reason not specified."}
                </div>
              </div>
            )}
            <div className="text-[10px] uppercase font-bold text-muted-foreground">Quick Action</div>
            <div className="grid grid-cols-2 gap-2">
              <Button size="sm" variant="outline">Call Staff</Button>
              <Button size="sm" variant="outline">Lead History</Button>
            </div>
          </div>
          <Button onClick={() => setSelectedLeadForJustification(null)} className="w-full">Close</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StaffCell({ value, onClick }: { value: string, onClick: () => void }) {
  return (
    <div 
      className="w-24 px-3 truncate text-accent underline underline-offset-4 decoration-accent/30 cursor-pointer active:opacity-50"
      onClick={onClick}
    >
      {value}
    </div>
  );
}
