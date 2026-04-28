"use client";

import { useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { useAppContext, CartItem, GstType } from '@/lib/store/app-context';
import { Edit3, RotateCcw, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

type Props = {
  item: CartItem | null;
  onClose: () => void;
  onSave: () => void;
  setEditingItem: (item: CartItem) => void;
};

export function AlterItemPopup({ item, onClose, onSave, setEditingItem }: Props) {
  const { updateCartItem } = useAppContext();

  if (!item) return null;

  const calculations = useMemo(() => {
    const base = item.baseRate * item.quantity;
    const disc1Amt = base * (item.discount1 / 100);
    const afterD1 = base - disc1Amt;
    const disc2Amt = afterD1 * (item.discount2 / 100);
    const afterD2 = afterD1 - disc2Amt;
    const vaAmt = afterD2 * (item.valueAddition / 100);
    const subAfterVA = afterD2 + vaAmt;
    const net = subAfterVA + item.roundOff;
    const gstTotal = net * 0.03;
    
    return {
      base,
      disc1Amt,
      afterD1,
      disc2Amt,
      afterD2,
      vaAmt,
      subAfterVA,
      net,
      gstTotal,
      final: net + gstTotal
    };
  }, [item]);

  const updateFields = (updates: Partial<CartItem>) => {
    const newItem = { ...item, ...updates };
    
    // Recalculate based on jewelry rules
    const base = newItem.baseRate * newItem.quantity;
    const afterD1 = base * (1 - newItem.discount1 / 100);
    const afterD2 = afterD1 * (1 - newItem.discount2 / 100);
    const subAfterVA = afterD2 * (1 + newItem.valueAddition / 100);
    const net = subAfterVA + newItem.roundOff;
    const gst = net * 0.03;
    
    const gstComponents = calculateGstComponents(gst, newItem.gstType);
    
    const finalData = {
      ...newItem,
      ...gstComponents,
      subtotal: subAfterVA,
      total: net + gst
    };

    setEditingItem(finalData);
    updateCartItem(item.id, finalData);
  };

  const calculateGstComponents = (totalGst: number, type: GstType) => {
    if (type === 'Local') return { cgst: totalGst / 2, sgst: totalGst / 2, igst: 0, utgst: 0 };
    if (type === 'Interstate') return { cgst: 0, sgst: 0, igst: totalGst, utgst: 0 };
    return { cgst: totalGst / 2, sgst: 0, igst: 0, utgst: totalGst / 2 };
  };

  const handleTotalOverride = (val: number) => {
    const desiredNet = val / 1.03;
    const base = item.baseRate * item.quantity;
    const afterD1 = base * (1 - item.discount1 / 100);
    const afterD2 = afterD1 * (1 - item.discount2 / 100);
    const currentSubVA = afterD2 * (1 + item.valueAddition / 100);
    updateFields({ roundOff: desiredNet - currentSubVA });
  };

  return (
    <Dialog open={!!item} onOpenChange={onClose}>
      <DialogContent className="max-w-md w-[95%] glass-card p-4 border-none h-[90vh] flex flex-col overflow-hidden rounded-t-[2.5rem]">
        <DialogHeader className="pb-2 border-b border-white/10">
          <DialogTitle className="flex items-center gap-2 text-sm uppercase font-black tracking-widest">
            <Edit3 className="h-4 w-4 text-accent" /> Alter Calculations
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 py-4 pr-1 scroll-smooth">
          {/* Base Info */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Market Rate (₹)</Label>
              <Input
                type="number"
                value={item.baseRate || ''}
                onChange={(e) => updateFields({ baseRate: parseFloat(e.target.value) || 0 })}
                className="h-10 text-sm font-mono bg-secondary/20 border-none"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Weight/Qty</Label>
              <Input
                type="number"
                value={item.quantity || ''}
                onChange={(e) => updateFields({ quantity: parseFloat(e.target.value) || 0 })}
                className="h-10 text-sm font-mono bg-secondary/20 border-none"
              />
            </div>
          </div>

          <Separator className="bg-white/5" />

          {/* Audit Flow Breakdown */}
          <div className="space-y-3 bg-white/5 p-3 rounded-2xl">
            <CalculationStep label="1. Base Value" val={calculations.base} />
            
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="space-y-1">
                <Label className="text-[9px] uppercase font-bold text-muted-foreground">Discount 1 (%)</Label>
                <Input type="number" value={item.discount1 || ''} onChange={(e) => updateFields({ discount1: parseFloat(e.target.value) || 0 })} className="h-9 text-xs bg-black/20 border-none" />
              </div>
              <CalculationStep label="Amt" val={calculations.disc1Amt} sub label2="After D1" val2={calculations.afterD1} />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="space-y-1">
                <Label className="text-[9px] uppercase font-bold text-muted-foreground">Discount 2 (%)</Label>
                <Input type="number" value={item.discount2 || ''} onChange={(e) => updateFields({ discount2: parseFloat(e.target.value) || 0 })} className="h-9 text-xs bg-black/20 border-none" />
              </div>
              <CalculationStep label="Amt" val={calculations.disc2Amt} sub label2="After D2" val2={calculations.afterD2} />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="space-y-1">
                <Label className="text-[9px] uppercase font-bold text-accent">Making (%)</Label>
                <Input type="number" value={item.valueAddition || ''} onChange={(e) => updateFields({ valueAddition: parseFloat(e.target.value) || 0 })} className="h-9 text-xs bg-accent/10 border-none text-accent" />
              </div>
              <CalculationStep label="Amt" val={calculations.vaAmt} label2="Sub-VA" val2={calculations.subAfterVA} />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="space-y-1">
                <Label className="text-[9px] uppercase font-bold text-highlight">Round Off (₹)</Label>
                <Input type="number" value={item.roundOff || ''} onChange={(e) => updateFields({ roundOff: parseFloat(e.target.value) || 0 })} className="h-9 text-xs bg-highlight/10 border-none text-highlight" />
              </div>
              <CalculationStep label="Net" val={calculations.net} highlight />
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-[10px] uppercase font-bold text-muted-foreground">GST Structure (Fixed 3%)</Label>
            <RadioGroup 
              value={item.gstType} 
              onValueChange={(v) => updateFields({ gstType: v as GstType })}
              className="grid grid-cols-3 gap-2"
            >
              {['Local', 'Interstate', 'Union'].map(t => (
                <div key={t} className="flex items-center space-x-2 bg-secondary/20 p-2 rounded-xl border border-white/5">
                  <RadioGroupItem value={t} id={t} className="text-accent" />
                  <Label htmlFor={t} className="text-[9px] font-black uppercase">{t}</Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="bg-highlight/10 p-4 rounded-2xl border border-highlight/20 space-y-3">
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-muted-foreground uppercase font-bold">Tax (3%)</span>
              <span className="font-mono text-highlight">₹{Math.round(calculations.gstTotal).toLocaleString()}</span>
            </div>
            <Separator className="bg-highlight/10" />
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label className="text-[10px] uppercase font-black text-highlight flex items-center gap-1">
                  Final Pay Over <Info className="h-3 w-3" />
                </Label>
                <span className="text-[10px] text-muted-foreground font-mono">₹{Math.round(calculations.final).toLocaleString()}</span>
              </div>
              <Input
                type="number"
                value={Math.round(item.total) || ''}
                onChange={(e) => handleTotalOverride(parseFloat(e.target.value) || 0)}
                className="h-12 text-2xl font-black text-highlight bg-black/20 border-none text-right"
              />
            </div>
          </div>
        </div>

        <DialogFooter className="flex-row gap-2 pt-4 border-t border-white/10 bg-card/50">
          <Button variant="outline" className="flex-1 font-bold h-12 uppercase tracking-widest text-xs" onClick={onClose}>Close</Button>
          <Button className="flex-1 bg-highlight text-black font-black h-12 uppercase tracking-widest text-xs" onClick={onSave}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CalculationStep({ label, val, sub, label2, val2, highlight }: any) {
  return (
    <div className={cn("flex justify-between items-center px-1", highlight && "py-1.5 border-t border-white/10 mt-1")}>
      <div className="flex flex-col">
        <span className="text-[8px] uppercase font-black text-muted-foreground leading-none">{label}</span>
        <span className={cn("text-xs font-mono", highlight ? "text-highlight font-black" : "font-bold text-white")}>₹{Math.round(val).toLocaleString()}</span>
      </div>
      {label2 && (
        <div className="text-right flex flex-col">
          <span className="text-[8px] uppercase font-black text-muted-foreground leading-none">{label2}</span>
          <span className="text-xs font-black text-accent">₹{Math.round(val2).toLocaleString()}</span>
        </div>
      )}
    </div>
  );
}