"use client";

import { useState } from 'react';
import { useAppContext } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Save, TrendingUp, History, Coins } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export default function RatesPage() {
  const { rates, updateRates } = useAppContext();
  const [localRates, setLocalRates] = useState({ ...rates });

  const handleSave = () => {
    updateRates(localRates);
    toast({
      title: "Rates Updated Successfully",
      description: `Gold: ₹${localRates.gold}/g, Silver: ₹${localRates.silver}/g`,
    });
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Market Rates</h1>
        <p className="text-xs text-muted-foreground">Update daily metal prices for billing</p>
      </header>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-sm uppercase font-bold text-muted-foreground">Standard 24K Rates</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 rounded-lg bg-highlight/20">
                <Coins className="h-5 w-5 text-highlight" />
              </div>
              <Label className="text-base font-bold">Gold Rate (per 1g)</Label>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-highlight font-mono">₹</span>
              <Input 
                type="number" 
                className="pl-8 text-xl font-mono text-highlight bg-highlight/5 border-highlight/30 focus-visible:ring-highlight"
                value={localRates.gold}
                onChange={(e) => setLocalRates({...localRates, gold: Number(e.target.value)})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 rounded-lg bg-slate-400/20">
                <Coins className="h-5 w-5 text-slate-400" />
              </div>
              <Label className="text-base font-bold">Silver Rate (per 1g)</Label>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-mono">₹</span>
              <Input 
                type="number" 
                className="pl-8 text-xl font-mono text-slate-200 bg-slate-400/5 border-slate-400/30 focus-visible:ring-slate-400"
                value={localRates.silver}
                onChange={(e) => setLocalRates({...localRates, silver: Number(e.target.value)})}
              />
            </div>
          </div>

          <Button className="w-full bg-accent text-accent-foreground py-6" onClick={handleSave}>
            <Save className="mr-2 h-5 w-5" /> APPLY NEW RATES
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-sm uppercase font-bold text-muted-foreground flex items-center gap-2 px-1">
          <History className="h-4 w-4" /> Recent Updates
        </h2>
        <div className="space-y-2">
          {[
            { date: 'Today, 09:00 AM', gold: 7500, silver: 92 },
            { date: 'Yesterday, 10:15 AM', gold: 7450, silver: 91 },
            { date: '25 Oct, 08:30 AM', gold: 7520, silver: 93 },
          ].map((log, i) => (
            <Card key={i} className="glass-card bg-card/40">
              <CardContent className="p-3 flex justify-between items-center">
                <span className="text-xs text-muted-foreground font-medium">{log.date}</span>
                <div className="flex gap-4 text-xs">
                  <span className="text-highlight font-bold">G: ₹{log.gold}</span>
                  <span className="text-slate-300 font-bold">S: ₹{log.silver}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
