
"use client";

import { useState } from 'react';
import { useAppContext, Lead, LeadStatus } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Plus, FileSpreadsheet, FileText, Info, Table as TableIcon, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function LeadsPage() {
  const { leads } = useAppContext();
  const [activeTab, setActiveTab] = useState<LeadStatus | 'All'>('All');
  const [selectedLeadForJustification, setSelectedLeadForJustification] = useState<Lead | null>(null);
  const [exportMode, setExportMode] = useState(false);

  const filteredLeads = leads.filter(l => activeTab === 'All' ? true : l.status === activeTab);

  const handleExport = (type: 'pdf' | 'excel') => {
    setExportMode(true);
    setTimeout(() => {
      window.print();
      setExportMode(false);
    }, 500);
  };

  const statusStrips = {
    Won: 'bg-green-500',
    Lost: 'bg-red-500',
    Pending: 'bg-slate-500',
  };

  return (
    <div className={cn("space-y-6 pb-20", exportMode && "pb-0")}>
      {!exportMode && (
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold">Subhash Jewellers</h1>
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Daily Leads Report</p>
          </div>
          <div className="flex gap-2">
            <Link href="/leads/justification">
              <Button variant="outline" size="icon" className="rounded-full bg-orange-500/10 border-orange-500/30">
                <AlertTriangle className="h-4 w-4 text-orange-500" />
              </Button>
            </Link>
            <Link href="/leads/sheet">
              <Button variant="outline" size="icon" className="rounded-full bg-accent/10 border-accent/30">
                <TableIcon className="h-4 w-4 text-accent" />
              </Button>
            </Link>
            <Button variant="outline" size="icon" onClick={() => handleExport('excel')} className="rounded-full">
              <FileSpreadsheet className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => handleExport('pdf')} className="rounded-full">
              <FileText className="h-4 w-4" />
            </Button>
            <Link href="/leads/new">
              <Button size="icon" className="rounded-full h-12 w-12 shadow-lg shadow-primary/40">
                <Plus className="h-6 w-6" />
              </Button>
            </Link>
          </div>
        </div>
      )}

      {exportMode && (
        <div className="text-center border-b pb-4 mb-6">
          <h1 className="text-2xl font-bold">Subhash Jewellers - Daily Leads Report</h1>
          <p className="text-sm text-muted-foreground">Generated on {new Date().toLocaleString()}</p>
        </div>
      )}

      {!exportMode && (
        <Tabs defaultValue="All" onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="w-full grid grid-cols-3 glass-card p-1">
            <TabsTrigger value="All">All</TabsTrigger>
            <TabsTrigger value="Won">Won</TabsTrigger>
            <TabsTrigger value="Lost">Lost</TabsTrigger>
          </TabsList>
        </Tabs>
      )}

      <div className="space-y-4">
        {filteredLeads.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            No {activeTab.toLowerCase()} leads found
          </div>
        ) : (
          filteredLeads.map((lead) => (
            <Card key={lead.id} className="glass-card overflow-hidden border-none shadow-md">
              <div className={cn("h-8 flex items-center justify-between px-3 text-[10px] font-bold text-white", statusStrips[lead.status])}>
                <div className="flex gap-3">
                  <span>{lead.date}</span>
                  <span>{lead.time}</span>
                  <span>{lead.leadNumber}</span>
                </div>
                <span className="uppercase">{lead.status}</span>
              </div>
              <CardContent className="p-3">
                <div className="grid grid-cols-2 gap-4">
                  {/* Left Column */}
                  <div className="space-y-1.5 border-r border-border/50 pr-4">
                    <DetailItem label="Need" value={lead.need} highlight />
                    <DetailItem label="Name" value={lead.customerName} />
                    <DetailItem label="Mobile" value={lead.mobile} />
                    <DetailItem label="Qty" value={lead.quantity.toString()} />
                    <DetailItem label="Amount" value={`₹${lead.amount.toLocaleString()}`} />
                    <DetailItem label="Cashier" value={lead.cashier} />
                  </div>

                  {/* Right Column */}
                  <div className="space-y-1.5 pl-2">
                    <StaffItem 
                      label="Receptionist" 
                      value={lead.assignedStaff.receptionist} 
                      clickable={!exportMode}
                      onClick={() => setSelectedLeadForJustification(lead)}
                    />
                    <StaffItem 
                      label="Consultant" 
                      value={lead.assignedStaff.consultant} 
                      clickable={!exportMode}
                      onClick={() => setSelectedLeadForJustification(lead)}
                    />
                    <StaffItem 
                      label="Sr Salesman" 
                      value={lead.assignedStaff.srSalesman} 
                      clickable={!exportMode}
                      onClick={() => setSelectedLeadForJustification(lead)}
                    />
                    <StaffItem 
                      label="Jr Salesman" 
                      value={lead.assignedStaff.jrSalesman} 
                      clickable={!exportMode}
                      onClick={() => setSelectedLeadForJustification(lead)}
                    />
                    <StaffItem 
                      label="RM" 
                      value={lead.assignedStaff.relationshipManager} 
                      clickable={!exportMode}
                      onClick={() => setSelectedLeadForJustification(lead)}
                    />
                    {lead.status === 'Lost' && !lead.justificationImages && !exportMode && (
                      <Link href={`/leads/justification?id=${lead.id}`} className="block pt-2">
                        <Button size="sm" variant="destructive" className="h-6 text-[8px] w-full font-black uppercase">
                          Justify Loss
                        </Button>
                      </Link>
                    )}
                    {lead.status === 'Lost' && lead.justificationImages && !exportMode && (
                      <div className="pt-2 text-[8px] text-green-400 font-bold uppercase flex items-center gap-1">
                        <Info className="h-2 w-2" /> Justification Added
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={!!selectedLeadForJustification} onOpenChange={() => setSelectedLeadForJustification(null)}>
        <DialogContent className="glass-card max-w-[90%] rounded-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Info className="h-5 w-5 text-accent" />
              Staff Detail
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 overflow-y-auto max-h-[70vh]">
            <div className="text-xs uppercase font-bold text-muted-foreground mb-2">Lead Detail</div>
            <div className="bg-secondary/30 p-3 rounded-lg text-sm mb-4">
              <p><strong>Customer:</strong> {selectedLeadForJustification?.customerName}</p>
              <p><strong>Requirement:</strong> {selectedLeadForJustification?.need}</p>
              <p><strong>Status:</strong> {selectedLeadForJustification?.status}</p>
            </div>
            {selectedLeadForJustification?.status === 'Lost' && (
              <>
                <div className="text-xs uppercase font-bold text-muted-foreground mb-2">Reason for Loss</div>
                <div className="p-4 border border-red-500/20 bg-red-500/5 rounded-lg text-sm italic mb-4">
                  {selectedLeadForJustification?.justification || "No justification provided yet."}
                </div>
                {selectedLeadForJustification?.justifyingStaff && (
                  <div className="text-[10px] text-accent font-bold uppercase mb-2">
                    Reported By: {selectedLeadForJustification.justifyingStaff.name} ({selectedLeadForJustification.justifyingStaff.role})
                  </div>
                )}
                {selectedLeadForJustification?.justificationImages && (
                  <div className="grid grid-cols-2 gap-2">
                    {selectedLeadForJustification.justificationImages.map((img, i) => (
                      <div key={i} className="rounded-lg overflow-hidden h-32 relative">
                        <img src={img} alt="Evidence" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
          <Button onClick={() => setSelectedLeadForJustification(null)} className="w-full">Close</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DetailItem({ label, value, highlight = false }: { label: string, value: string, highlight?: boolean }) {
  return (
    <div className="flex flex-col">
      <span className="text-[9px] uppercase font-bold text-muted-foreground leading-tight">{label}</span>
      <span className={cn("text-xs font-medium truncate", highlight && "text-highlight font-bold")}>{value}</span>
    </div>
  );
}

function StaffItem({ label, value, clickable, onClick }: { label: string, value: string, clickable?: boolean, onClick?: () => void }) {
  return (
    <div 
      className={cn(
        "flex flex-col",
        clickable && "cursor-pointer hover:bg-white/5 rounded px-1 transition-colors"
      )}
      onClick={clickable ? onClick : undefined}
    >
      <span className="text-[9px] uppercase font-bold text-muted-foreground leading-tight">{label}</span>
      <span className={cn(
        "text-xs truncate",
        clickable ? "text-accent underline underline-offset-2 decoration-dotted" : "font-medium"
      )}>
        {value}
      </span>
    </div>
  );
}
