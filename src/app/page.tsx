"use client";

import { useAppContext } from '@/lib/store/app-context';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserPlus, Receipt, TrendingUp, Users, History, Gem, FileText } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function HomePage() {
  const { leads, cart } = useAppContext();

  const stats = [
    { label: 'Today Leads', value: leads.length, icon: Users, color: 'text-blue-400' },
    { label: 'Conversions', value: leads.filter(l => l.status === 'Won').length, icon: FileText, color: 'text-green-400' },
  ];

  const actions = [
    { label: 'New Lead Entry', icon: UserPlus, href: '/leads/new', desc: 'Add visitor details' },
    { label: 'Daily Leads Report', icon: FileText, href: '/leads', desc: 'View All/Won/Lost' },
    { label: 'Quick Point of Sale', icon: Gem, href: '/billing', desc: 'Process a sale' },
    { label: 'Live Rates', icon: TrendingUp, href: '/rates', desc: 'Update prices' },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-highlight">Subhash Jewellers</h1>
        <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest">Digital ERP Dashboard</p>
      </header>

      <div className="grid grid-cols-2 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="glass-card">
            <CardContent className="p-4 flex flex-col items-center text-center gap-1">
              <stat.icon className={`h-6 w-6 ${stat.color}`} />
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="text-[10px] uppercase font-bold text-muted-foreground">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold px-1">Operations</h2>
        <div className="grid grid-cols-1 gap-3">
          {actions.map((action) => (
            <Link key={action.label} href={action.href}>
              <Button variant="secondary" className="w-full h-auto py-4 px-6 justify-start gap-4 glass-card hover:bg-primary/20">
                <div className="p-2 rounded-full bg-primary/20">
                  <action.icon className="h-6 w-6 text-accent" />
                </div>
                <div className="text-left">
                  <div className="font-bold text-base">{action.label}</div>
                  <div className="text-xs text-muted-foreground">{action.desc}</div>
                </div>
              </Button>
            </Link>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-border/50">
        <h2 className="text-lg font-semibold px-1 mb-4">Latest Inquiries</h2>
        {leads.length === 0 ? (
          <div className="text-center py-8 bg-card/50 rounded-xl border border-dashed">
            <p className="text-sm text-muted-foreground">No leads recorded today</p>
          </div>
        ) : (
          <div className="space-y-3">
            {leads.slice(0, 3).map((lead) => (
              <Card key={lead.id} className="glass-card">
                <CardContent className="p-4 flex justify-between items-center">
                  <div className="flex-1 pr-4">
                    <div className="font-bold flex items-center gap-2">
                      {lead.customerName}
                      <span className={cn(
                        "text-[8px] px-1.5 py-0.5 rounded-full font-black uppercase",
                        lead.status === 'Won' ? "bg-green-500/20 text-green-400" :
                        lead.status === 'Lost' ? "bg-red-500/20 text-red-400" :
                        "bg-slate-500/20 text-slate-400"
                      )}>
                        {lead.status}
                      </span>
                    </div>
                    <div className="text-[10px] text-muted-foreground">{lead.need} • {lead.leadNumber}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-highlight">₹{lead.amount.toLocaleString()}</div>
                    <div className="text-[10px] text-muted-foreground uppercase">{lead.time}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
