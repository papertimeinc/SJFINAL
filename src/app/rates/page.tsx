
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Save, ChevronLeft, Coins, Landmark, User, Clock } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function RatesPage() {
  const router = useRouter();
  const { rates, updateRates } = useAppContext();
  const [localRates, setLocalRates] = useState({ ...rates });

  const handleSave = () => {
    // Basic validation
    const allValues = [
      ...Object.values(localRates.gold),
      ...Object.values(localRates.silver)
    ];
    
    if (allValues.some(v => v <= 0)) {
      toast({
        variant: "destructive",
        title: "Invalid Rates",
        description: "All metal rates must be greater than 0.",
      });
      return;
    }

    updateRates({
      ...localRates,
      updatedBy: 'Anita (Admin)'
    });
    
    toast({
      title: "Market Rates Updated",
      description: "Daily rates have been successfully pushed to POS terminals.",
    });
    router.push('/');
  };

  return (
    <div className="fixed inset-0 bg-background flex flex-col overflow-hidden safe-bottom">
      {/* Fixed Header */}
      <header className="px-4 py-3 border-b border-border bg-card flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-8 w-8">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-bold">Metal Rate Update</h1>
        </div>
        <div className="text-right">
          <div className="flex items-center justify-end gap-1 text-[8px] text-muted-foreground font-black uppercase">
            <Clock className="h-2 w-2" /> {rates.lastUpdated}
          </div>
          <div className="flex items-center justify-end gap-1 text-[8px] text-accent font-black uppercase">
            <User className="h-2 w-2" /> {rates.updatedBy}
          </div>
        </div>
      </header>

      {/* Scrollable Form */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6 pb-24">
          
          {/* Section: Gold Rates */}
          <section className="space-y-4">
            <h2 className="text-[10px] uppercase font-black tracking-widest text-highlight flex items-center gap-1 px-1">
              <Coins className="h-3 w-3" /> Gold Pricing (Per 1g)
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <RateInput 
                label="24K (Pure)" 
                value={localRates.gold.k24} 
                onChange={(v) => setLocalRates({ ...localRates, gold: { ...localRates.gold, k24: v } })} 
                highlight
              />
              <RateInput 
                label="22K" 
                value={localRates.gold.k22} 
                onChange={(v) => setLocalRates({ ...localRates, gold: { ...localRates.gold, k22: v } })} 
              />
              <RateInput 
                label="20K" 
                value={localRates.gold.k20} 
                onChange={(v) => setLocalRates({ ...localRates, gold: { ...localRates.gold, k20: v } })} 
              />
              <RateInput 
                label="18K" 
                value={localRates.gold.k18} 
                onChange={(v) => setLocalRates({ ...localRates, gold: { ...localRates.gold, k18: v } })} 
              />
              <RateInput 
                label="14K" 
                value={localRates.gold.k14} 
                onChange={(v) => setLocalRates({ ...localRates, gold: { ...localRates.gold, k14: v } })} 
              />
            </div>
          </section>

          {/* Section: Silver Rates */}
          <section className="space-y-4">
            <h2 className="text-[10px] uppercase font-black tracking-widest text-slate-300 flex items-center gap-1 px-1">
              <Landmark className="h-3 w-3" /> Silver Pricing (Per 1g)
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <RateInput 
                label="999 (Pure)" 
                value={localRates.silver.p999} 
                onChange={(v) => setLocalRates({ ...localRates, silver: { ...localRates.silver, p999: v } })} 
                colorClass="text-slate-300"
              />
              <RateInput 
                label="925 (Sterling)" 
                value={localRates.silver.p925} 
                onChange={(v) => setLocalRates({ ...localRates, silver: { ...localRates.silver, p925: v } })} 
              />
              <RateInput 
                label="900 (Coin)" 
                value={localRates.silver.p900} 
                onChange={(v) => setLocalRates({ ...localRates, silver: { ...localRates.silver, p900: v } })} 
              />
            </div>
          </section>

          <Card className="glass-card bg-primary/5 border-primary/20">
            <CardContent className="p-3 text-[10px] text-muted-foreground italic flex items-start gap-2">
              <User className="h-3 w-3 mt-0.5" />
              Note: Updating rates will only apply to new items added to the cart. Existing bills in draft will remain unaffected.
            </CardContent>
          </Card>
        </div>
      </ScrollArea>

      {/* Fixed Footer */}
      <footer className="bg-card border-t border-border p-3 flex gap-3 z-50">
        <Button 
          variant="outline" 
          className="flex-1 h-12 font-bold text-xs" 
          onClick={() => router.back()}
        >
          CANCEL
        </Button>
        <Button 
          className="flex-[2] h-12 bg-highlight text-black hover:bg-highlight/90 font-black text-xs shadow-lg shadow-highlight/20"
          onClick={handleSave}
        >
          SAVE & APPLY RATES <Save className="ml-2 h-4 w-4" />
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
          inputMode="decimal"
          value={value || ''}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          className={`h-9 pl-5 text-sm font-mono border-none bg-secondary/20 focus-visible:ring-1 ${highlight ? 'ring-1 ring-highlight/40 text-highlight font-bold' : colorClass || 'text-foreground'}`}
        />
      </div>
    </div>
  );
}
