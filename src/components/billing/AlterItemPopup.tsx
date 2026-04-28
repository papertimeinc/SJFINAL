"use client";

import { useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useAppContext, CartItem } from '@/lib/store/app-context';
import { Edit3, Info } from 'lucide-react';
import { calculateJewelryPrice } from '@/lib/jewelry-math';

type Props = {
  item: CartItem | null;
  onClose: () => void;
  onSave: () => void;
  setEditingItem: (item: CartItem) => void;
};

export function AlterItemPopup({ item, onClose, onSave, setEditingItem }: Props) {
  const { updateCartItem } = useAppContext();

  if (!item) return null;

  // Ensure discount object exists to prevent crashes
  const safeDiscount = item.discount || { type: 'percent', value: 0 };

  const updateFields = (updates: Partial<CartItem>) => {
    const nextItem = { ...item, ...updates };
    const nextCalcs = calculateJewelryPrice({
      variantType: nextItem.unit === 'grams' ? 'weight' : 'piece',
      baseRate: nextItem.baseRate,
      weight: nextItem.unit === 'grams' ? nextItem.quantity : undefined,
      price: nextItem.unit === 'pieces' ? nextItem.baseRate : undefined,
      purity: nextItem.purity,
      discount: nextItem.discount || safeDiscount,
      gst: nextItem.gst
    });
    
    const finalData: CartItem = {
      ...nextItem,
      subtotal: nextCalcs.afterDiscount + (nextItem.roundOff || 0),
      total: nextCalcs.finalTotal + (nextItem.roundOff || 0)
    };

    setEditingItem(finalData);
    updateCartItem(item.id, finalData);
  };

  return (
    <Dialog open={!!item} onOpenChange={onClose}>
      <DialogContent className="max-w-md w-[95%] glass-card p-0 border-none h-[80vh] flex flex-col overflow-hidden rounded-t-[2.5rem]">
        <DialogHeader className="p-6 pb-2 border-b border-white/10">
          <DialogTitle className="flex items-center gap-2 text-sm uppercase font-black tracking-widest">
            < Edit3 className="h-4 w-4 text-accent" /> Alter Line Item
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Unit Rate (₹)</Label>
              <Input type="number" value={item.baseRate || ''} onChange={(e) => updateFields({ baseRate: parseFloat(e.target.value) || 0 })} className="h-10 bg-secondary/20 border-none font-mono" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Qty / Weight</Label>
              <Input type="number" value={item.quantity || ''} onChange={(e) => updateFields({ quantity: parseFloat(e.target.value) || 0 })} className="h-10 bg-secondary/20 border-none font-mono" />
            </div>
          </div>

          <div className="p-4 bg-white/5 rounded-2xl space-y-3">
            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Discount</Label>
            <div className="grid grid-cols-2 gap-3">
              <Input 
                type="number" 
                value={safeDiscount.value || ''} 
                onChange={(e) => updateFields({ discount: { ...safeDiscount, value: parseFloat(e.target.value) || 0 } })} 
                className="bg-black/20 border-none" 
              />
              <div className="text-[10px] uppercase font-black text-accent flex items-center">{safeDiscount.type}</div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[10px] uppercase font-bold text-highlight">Round Off (₹)</Label>
            <Input type="number" value={item.roundOff || ''} onChange={(e) => updateFields({ roundOff: parseFloat(e.target.value) || 0 })} className="h-12 bg-highlight/10 border-none font-black text-lg text-highlight text-right" />
          </div>

          <div className="bg-accent/10 p-5 rounded-2xl border border-accent/20">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] uppercase font-black text-muted-foreground">Line Total (GST {item.gst}%)</span>
              <Info className="h-3 w-3 text-muted-foreground" />
            </div>
            <div className="text-3xl font-black text-white text-right tabular-nums">
              ₹{Math.round(item.total).toLocaleString()}
            </div>
          </div>
        </div>

        <footer className="p-6 border-t border-white/10 flex gap-3 safe-bottom bg-card">
          <Button variant="outline" className="flex-1 font-bold h-12" onClick={onClose}>CANCEL</Button>
          <Button className="flex-1 bg-highlight text-black font-black h-12 uppercase tracking-widest text-xs" onClick={onSave}>DONE</Button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}