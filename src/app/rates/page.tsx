
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Save, ChevronLeft, Coins, Landmark, User, Clock } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function RatesPage() {
  const router = useRouter();
  const { rates, updateRates } = useAppContext();
  const [localRates, setLocalRates] = useState({ ...rates });

  const handleSave = () => {
    updateRates({
      ...localRates,
      updatedBy: 'Admin'
    });
    
    toast({
      title: "Market Rates Applied",
      description: "POS terminals synced with new metal values.",
    });
    router.push('/');
  };

  return (
    <div className="fixed inset-0 bg-background flex flex-col overflow-hidden safe-bottom">
      <header className="px-4 py-3 border-b border-border bg-card flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-8 w-8">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-bold">Metal Rate Sync</h1>
        </div>
        <div className="text-right">
          <div className="flex items-center justify-end gap-1 text-[8px] text-muted-foreground font-black uppercase">
            <Clock className="h-2 w-2" /> {rates.lastUpdated}
          </div>
        </div>
      </header>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6 pb-24">
          <section className="space-y-4">
            <h2 className="text-[10px] uppercase font-black tracking-widest text-highlight flex items-center gap-1 px-1">
              <Coins className="h-3 w-3" /> Gold Rates (Per 1g Pure)
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <RateInput label="24K" value={localRates.gold['24K']} onChange={(v) => setLocalRates({...localRates, gold: {...localRates.gold, '24K': v}})} highlight />
              <RateInput label="22K" value={localRates.gold['22K']} onChange={(v) => setLocalRates({...localRates, gold: {...localRates.gold, '22K': v}})} />
              <RateInput label="18K" value={localRates.gold['18K']} onChange={(v) => setLocalRates({...localRates, gold: {...localRates.gold, '18K': v}})} />
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-[10px] uppercase font-black tracking-widest text-slate-300 flex items-center gap-1 px-1">
              <Landmark className="h-3 w-3" /> Silver Rates (Per 1g)
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <RateInput label="999" value={localRates.silver['999']} onChange={(v) => setLocalRates({...localRates, silver: {...localRates.silver, '999': v}})} highlight colorClass="text-slate-300" />
              <RateInput label="925" value={localRates.silver['925']} onChange={(v) => setLocalRates({...localRates, silver: {...localRates.silver, '925': v}})} />
              <RateInput label="800" value={localRates.silver['800']} onChange={(v) => setLocalRates({...localRates, silver: {...localRates.silver, '800': v}})} />
            </div>
          </section>
        </div>
      </ScrollArea>

      <footer className="bg-card border-t border-border p-3 flex gap-3">
        <Button variant="outline" className="flex-1 h-12 font-bold" onClick={() => router.back()}>CANCEL</Button>
        <Button className="flex-[2] h-12 bg-highlight text-black hover:bg-highlight/90 font-black uppercase tracking-widest" onClick={handleSave}>
          <Save className="ml-2 h-4 w-4" /> SYNC RATES
        </Button>
      </footer>
    </div>
  );
}

function RateInput({ label, value, onChange, highlight, colorClass }: { 
  label: string, 
  value: number, 
  onChange: (v: number) => void,
  highlight?: boolean,
  colorClass?: string
}) {
  return (
    <div className="space-y-1">
      <Label className="text-[9px] uppercase font-bold text-muted-foreground">{label}</Label>
      <div className="relative">
        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground">₹</span>
        <Input 
          type="number"
          value={value || ''}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          className={`h-9 pl-5 text-sm font-mono border-none bg-secondary/20 ${highlight ? 'ring-1 ring-highlight/40 text-highlight font-bold' : colorClass || ''}`}
        />
      </div>
    </div>
  );
}
