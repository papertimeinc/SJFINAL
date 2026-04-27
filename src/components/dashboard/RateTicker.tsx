
"use client";

import { useAppContext } from '@/lib/store/app-context';
import { Coins, CircleDollarSign } from 'lucide-react';

export function RateTicker() {
  const { rates } = useAppContext();

  return (
    <div className="bg-primary/20 border-b border-primary/30 py-2 px-4 flex items-center justify-between gap-4 overflow-hidden whitespace-nowrap">
      <div className="flex items-center gap-2">
        <Coins className="h-4 w-4 text-highlight" />
        <span className="text-xs font-semibold">GOLD (24K):</span>
        <span className="text-sm font-bold text-highlight">₹{rates.gold.k24.toLocaleString()}/g</span>
      </div>
      <div className="flex items-center gap-2">
        <CircleDollarSign className="h-4 w-4 text-slate-300" />
        <span className="text-xs font-semibold">SILVER (999):</span>
        <span className="text-sm font-bold text-slate-200">₹{rates.silver.p999.toLocaleString()}/g</span>
      </div>
      <div className="hidden sm:block text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">
        GemFlow ERP Live Pricing
      </div>
    </div>
  );
}
