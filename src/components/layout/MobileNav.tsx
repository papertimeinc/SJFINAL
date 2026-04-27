"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Users, ShoppingCart, TrendingUp, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { icon: Home, label: 'Home', href: '/' },
  { icon: Users, label: 'Leads', href: '/leads' },
  { icon: ShoppingCart, label: 'Billing', href: '/billing' },
  { icon: TrendingUp, label: 'Rates', href: '/rates' },
  { icon: Settings, label: 'Shop', href: '/settings' },
];

export function MobileNav() {
  const pathname = usePathname();

  // Hide global navigation during critical POS and entry workflows to prevent UI overlap
  const isPosWorkflow = pathname?.startsWith('/billing') || 
                        pathname?.startsWith('/leads/new') || 
                        pathname?.startsWith('/leads/justification') || 
                        pathname?.startsWith('/rates');

  if (isPosWorkflow) {
    return null;
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border px-4 py-2 flex justify-between items-center safe-bottom z-50">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center gap-1 p-2 rounded-lg transition-colors",
              isActive ? "text-accent bg-accent/10" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <item.icon className="h-6 w-6" />
            <span className="text-[10px] font-medium uppercase tracking-wider">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
