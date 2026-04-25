"use client";

import { useState } from 'react';
import { useAppContext } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Plus, Search, Phone, User, Calendar } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function LeadsPage() {
  const { leads, updateLeadStatus } = useAppContext();
  const [activeTab, setActiveTab] = useState('All');

  const filteredLeads = leads.filter(l => activeTab === 'All' ? true : l.status === activeTab);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold">Leads</h1>
          <p className="text-xs text-muted-foreground">Customer inquiries & visits</p>
        </div>
        <Link href="/leads/new">
          <Button size="icon" className="rounded-full h-12 w-12 shadow-lg shadow-primary/40">
            <Plus className="h-6 w-6" />
          </Button>
        </Link>
      </div>

      <Tabs defaultValue="All" onValueChange={setActiveTab}>
        <TabsList className="w-full grid grid-cols-3 glass-card p-1">
          <TabsTrigger value="All">All</TabsTrigger>
          <TabsTrigger value="Won">Won</TabsTrigger>
          <TabsTrigger value="Lost">Lost</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6 space-y-4">
          {filteredLeads.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              No {activeTab.toLowerCase()} leads found
            </div>
          ) : (
            filteredLeads.map((lead) => (
              <Card key={lead.id} className="glass-card overflow-hidden">
                <CardContent className="p-0">
                  <div className="p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="text-[10px] uppercase font-bold text-muted-foreground mb-1">
                          {lead.leadNumber} • {lead.date} {lead.time}
                        </div>
                        <h3 className="text-lg font-bold flex items-center gap-2">
                          <User className="h-4 w-4 text-accent" />
                          {lead.customerName}
                        </h3>
                      </div>
                      <Badge className={cn(
                        "uppercase text-[10px]",
                        lead.status === 'Won' ? "bg-green-500/20 text-green-400 border-green-500/30" :
                        lead.status === 'Lost' ? "bg-red-500/20 text-red-400 border-red-500/30" :
                        "bg-primary/20 text-primary-foreground border-primary/30"
                      )}>
                        {lead.status}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="h-3 w-3" />
                        {lead.mobile}
                      </div>
                      <div className="flex items-center gap-2 font-medium text-highlight">
                        <Calendar className="h-3 w-3" />
                        {lead.need}
                      </div>
                    </div>

                    {lead.assignedStaff.jrSalesman && (
                      <div className="pt-2 border-t border-border/50">
                        <span className="text-[10px] uppercase text-muted-foreground block mb-1">Assigned Staff</span>
                        <div className="text-xs">{lead.assignedStaff.jrSalesman} (Sales)</div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex border-t border-border/50">
                    <Button 
                      variant="ghost" 
                      className="flex-1 rounded-none border-r border-border/50 text-xs text-green-400 hover:bg-green-500/10"
                      onClick={() => updateLeadStatus(lead.id, 'Won')}
                    >
                      Mark Won
                    </Button>
                    <Button 
                      variant="ghost" 
                      className="flex-1 rounded-none text-xs text-red-400 hover:bg-red-500/10"
                      onClick={() => updateLeadStatus(lead.id, 'Lost')}
                    >
                      Mark Lost
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
