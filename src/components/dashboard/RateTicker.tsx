
"use client";

import { useAppContext } from '@/lib/store/app-context';
import { Coins, CircleDollarSign } from 'lucide-react';

export function RateTicker() {
  const { rates } = useAppContext();

  // Safely access properties with bracket notation because keys like '24K' start with numbers
  // and ensure we have fallbacks to prevent .toLocaleString() crashes
  const gold24k = rates?.gold?.['24K'];
  const silver999 = rates?.silver?.['999'];

  if (gold24k === undefined || silver999 === undefined) {
    return (
      <div className="bg-primary/20 border-b border-primary/30 py-2 px-4 flex items-center justify-center">
        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground animate-pulse">
          Syncing Market Rates...
        </span>
      </div>
    );
  }

  return (
    <div className="bg-primary/20 border-b border-primary/30 py-2 px-4 flex items-center justify-between gap-4 overflow-hidden whitespace-nowrap">
      <div className="flex items-center gap-2">
        <Coins className="h-4 w-4 text-highlight" />
        <span className="text-xs font-semibold">GOLD (24K):</span>
        <span className="text-sm font-bold text-highlight">₹{gold24k.toLocaleString()}/g</span>
      </div>
      <div className="flex items-center gap-2">
        <CircleDollarSign className="h-4 w-4 text-slate-300" />
        <span className="text-xs font-semibold">SILVER (999):</span>
        <span className="text-sm font-bold text-slate-200">₹{silver999.toLocaleString()}/g</span>
      </div>
      <div className="hidden sm:block text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">
        GemFlow ERP Live Pricing
      </div>
    </div>
  );
}
