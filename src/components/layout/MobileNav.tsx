
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Users, ShoppingCart, TrendingUp, Settings, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppContext } from '@/lib/store/app-context';

export function MobileNav() {
  const pathname = usePathname();
  const { currentStaff, logoutStaff } = useAppContext();

  // Hide global navigation during critical POS and entry workflows
  const isPosWorkflow = pathname?.startsWith('/billing') || 
                        pathname?.startsWith('/leads/new') || 
                        pathname?.startsWith('/leads/justification') || 
                        pathname?.startsWith('/rates');

  if (isPosWorkflow) return null;

  const role = currentStaff?.role || 'salesman';

  const navItems = [
    { icon: Home, label: 'Home', href: '/', roles: ['admin', 'cashier', 'salesman'] },
    { icon: Users, label: 'Leads', href: '/leads', roles: ['admin', 'cashier', 'salesman'] },
    { icon: ShoppingCart, label: 'Billing', href: '/billing', roles: ['admin', 'cashier'] },
    { icon: TrendingUp, label: 'Rates', href: '/rates', roles: ['admin', 'cashier'] },
    { icon: Settings, label: 'Admin', href: '/settings', roles: ['admin'] },
  ];

  const filteredItems = navItems.filter(item => item.roles.includes(role));

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border px-2 py-2 flex justify-around items-center safe-bottom z-50 shadow-2xl">
      {filteredItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all min-w-[60px]",
              isActive ? "text-accent bg-accent/10" : "text-muted-foreground active:scale-95"
            )}
          >
            <item.icon className={cn("h-5 w-5", isActive && "stroke-[3px]")} />
            <span className="text-[9px] font-black uppercase tracking-tighter">{item.label}</span>
          </Link>
        );
      })}
      <button
        onClick={logoutStaff}
        className="flex flex-col items-center gap-1.5 p-2 rounded-xl text-destructive/40 active:scale-95 min-w-[60px]"
      >
        <LogOut className="h-5 w-5" />
        <span className="text-[9px] font-black uppercase tracking-tighter">Exit</span>
      </button>
    </nav>
  );
}
