"use client";

import { useAppContext } from '@/lib/store/app-context';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserPlus, Receipt, TrendingUp, Users, History, Gem } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const { leads, cart } = useAppContext();

  const stats = [
    { label: 'Active Leads', value: leads.length, icon: Users, color: 'text-blue-400' },
    { label: 'Cart Items', value: cart.length, icon: ShoppingCartIcon, color: 'text-highlight' },
  ];

  function ShoppingCartIcon(props: any) {
    return <Receipt {...props} />;
  }

  const actions = [
    { label: 'Create Lead', icon: UserPlus, href: '/leads/new', desc: 'Add new visitor' },
    { label: 'Point of Sale', icon: Gem, href: '/billing', desc: 'Process a sale' },
    { label: 'Live Rates', icon: TrendingUp, href: '/rates', desc: 'Update prices' },
    { label: 'Sales History', icon: History, href: '/history', desc: 'View past bills' },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">GemFlow ERP</h1>
        <p className="text-muted-foreground">Jewelry Shop Management & POS</p>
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
        <h2 className="text-lg font-semibold px-1">Quick Actions</h2>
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
        <h2 className="text-lg font-semibold px-1 mb-4">Recent Leads</h2>
        {leads.length === 0 ? (
          <div className="text-center py-8 bg-card/50 rounded-xl border border-dashed">
            <p className="text-sm text-muted-foreground">No leads recorded today</p>
          </div>
        ) : (
          <div className="space-y-3">
            {leads.slice(0, 3).map((lead) => (
              <Card key={lead.id} className="glass-card">
                <CardContent className="p-4 flex justify-between items-center">
                  <div>
                    <div className="font-bold">{lead.customerName}</div>
                    <div className="text-xs text-muted-foreground">{lead.need} • {lead.leadNumber}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-medium text-accent">{lead.time}</div>
                    <div className="text-[10px] text-muted-foreground uppercase">{lead.date}</div>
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
