
"use client";

import { useAppContext } from '@/lib/store/app-context';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  UserPlus, 
  ShoppingCart, 
  Users, 
  FileText, 
  Table as TableIcon, 
  AlertCircle, 
  Settings,
  ChevronRight,
  Gem,
  BookOpen,
  Contact,
  Trophy,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function HomePage() {
  const { leads, transactions, currentStaff } = useAppContext();
  const role = currentStaff?.role || 'salesman';

  const stats = [
    { label: 'Today Leads', value: leads.length, icon: Users, color: 'text-blue-400' },
    { label: 'Total Sales', value: transactions.length, icon: Gem, color: 'text-green-400' },
  ];

  const coreActions = [
    { label: 'New Lead', icon: UserPlus, href: '/leads/new', color: 'bg-primary/10 text-primary', roles: ['admin', 'cashier', 'salesman'] },
    { label: 'Quick POS', icon: ShoppingCart, href: '/billing', color: 'bg-highlight/10 text-highlight', roles: ['admin', 'cashier'] },
    { label: 'Sales Ledger', icon: BookOpen, href: '/ledger', color: 'bg-blue-500/10 text-blue-400', roles: ['admin', 'cashier'] },
  ].filter(a => a.roles.includes(role));

  const reportActions = [
    { label: 'Party Ledger', icon: Contact, href: '/parties', desc: 'Lifetime Party Records', roles: ['admin', 'cashier'] },
    { label: 'Daily Leads', icon: FileText, href: '/leads', desc: 'All/Won/Lost Status', roles: ['admin', 'cashier', 'salesman'] },
    { label: 'Leads Sheet', icon: TableIcon, href: '/leads/sheet', desc: 'Detailed Grid View', roles: ['admin', 'cashier', 'salesman'] },
    { label: 'Justify Loss', icon: AlertCircle, href: '/leads/justification', desc: 'Evidence for Lost Leads', roles: ['admin', 'cashier', 'salesman'] },
  ].filter(a => a.roles.includes(role));

  return (
    <div className="space-y-6 pb-10">
      <header className="flex flex-col gap-1">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-2 text-[8px] font-black uppercase tracking-tighter text-highlight italic">
            <Trophy className="h-2 w-2" /> Indian Iconic Award Winner
          </div>
          <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-full border border-white/5">
            <ShieldCheck className="h-3 w-3 text-accent" />
            <span className="text-[8px] font-black uppercase text-accent tracking-widest">{currentStaff?.name || 'Staff'}</span>
            <span className="text-[7px] text-muted-foreground uppercase font-bold opacity-50">• {role}</span>
          </div>
        </div>
        <h1 className="text-3xl font-black tracking-tighter text-primary uppercase">Subhash Jewellers</h1>
        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Digital ERP Dashboard</p>
      </header>

      {/* Stats Summary - Admins and Cashiers only */}
      {(role === 'admin' || role === 'cashier') && (
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat) => (
            <Card key={stat.label} className="glass-card border-none">
              <CardContent className="p-4 flex flex-col items-center text-center gap-1">
                <stat.icon className={cn("h-5 w-5 mb-1", stat.color)} />
                <div className="text-xl font-black">{stat.value}</div>
                <div className="text-[9px] uppercase font-bold text-muted-foreground">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Core Quick Actions Grid */}
      <section className="space-y-3">
        <h2 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground px-1">Core Operations</h2>
        <div className={cn("grid gap-2", coreActions.length === 1 ? "grid-cols-1" : "grid-cols-3")}>
          {coreActions.map((action) => (
            <Link key={action.label} href={action.href} className="block">
              <Button 
                variant="ghost" 
                className={cn(
                  "w-full h-24 flex flex-col gap-2 glass-card border-none hover:bg-white/5 active:scale-95 transition-all p-2",
                  "border border-white/5"
                )}
              >
                <div className={cn("p-2 rounded-xl", action.color)}>
                  <action.icon className="h-5 w-5" />
                </div>
                <span className="text-[9px] font-black uppercase tracking-tight text-center leading-none">
                  {action.label.split(' ').map((word, i) => (
                    <span key={i} className="block">{word}</span>
                  ))}
                </span>
              </Button>
            </Link>
          ))}
        </div>
      </section>

      {/* Reports & Management */}
      <section className="space-y-3">
        <h2 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground px-1">Reporting & Admin</h2>
        <div className="space-y-2">
          {reportActions.map((action) => (
            <Link key={action.label} href={action.href} className="block">
              <Card className="glass-card border-none hover:bg-white/5 transition-colors cursor-pointer group">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-zinc-800 text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                      <action.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold">{action.label}</div>
                      <div className="text-[10px] text-muted-foreground font-medium">{action.desc}</div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground opacity-30" />
                </CardContent>
              </Card>
            </Link>
          ))}
          
          {role === 'admin' && (
            <>
              <Link href="/admin/staff" className="block">
                <Card className="glass-card border-none bg-blue-500/5 hover:bg-blue-500/10 transition-colors cursor-pointer group">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                        <UserCheck className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-sm font-black uppercase tracking-tight text-blue-400">Staff Management</div>
                        <div className="text-[10px] text-blue-400/70 font-medium">Manage Personnel & Entry Tokens</div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-blue-400/30" />
                  </CardContent>
                </Card>
              </Link>
              <Link href="/settings" className="block">
                <Card className="glass-card border-none border-t border-white/5 bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer group">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-lg bg-primary/20 text-primary">
                        <Settings className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-sm font-black uppercase tracking-tight text-primary">Inventory registry</div>
                        <div className="text-[10px] text-primary/70 font-medium">Master Product & Category Controls</div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-primary/30" />
                  </CardContent>
                </Card>
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Latest Activity Preview */}
      <div className="pt-4 border-t border-white/5">
        <div className="flex justify-between items-center mb-4 px-1">
          <h2 className="text-sm font-bold">Recent Inquiries</h2>
          <Link href="/leads" className="text-[10px] font-black text-primary uppercase">View All</Link>
        </div>
        
        {leads.length === 0 ? (
          <div className="text-center py-10 bg-card/20 rounded-xl border border-dashed border-white/5">
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">No leads today</p>
          </div>
        ) : (
          <div className="space-y-2">
            {leads.slice(0, 3).map((lead) => (
              <Card key={lead.id} className="glass-card border-none bg-zinc-900/40">
                <CardContent className="p-3 flex justify-between items-center">
                  <div className="flex-1 min-w-0 pr-4">
                    <div className="font-bold text-xs truncate flex items-center gap-2">
                      {lead.customerName}
                      <span className={cn(
                        "text-[7px] px-1.5 py-0.5 rounded-full font-black uppercase tracking-tighter",
                        lead.status === 'Won' ? "bg-green-500/20 text-green-400" :
                        lead.status === 'Lost' ? "bg-red-500/20 text-red-400" :
                        "bg-slate-500/20 text-slate-400"
                      )}>
                        {lead.status}
                      </span>
                    </div>
                    <div className="text-[9px] text-muted-foreground truncate italic">"{lead.need}"</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[10px] font-black text-highlight">₹{lead.amount.toLocaleString()}</div>
                    <div className="text-[8px] text-muted-foreground font-bold uppercase">{lead.time}</div>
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
