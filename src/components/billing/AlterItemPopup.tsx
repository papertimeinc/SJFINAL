
"use client";

import { useMemo, useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useAppContext, CartItem } from '@/lib/store/app-context';
import { Edit3, Info, Trash2 } from 'lucide-react';
import { calculateJewelryItem } from '@/lib/jewelry-math';

type Props = {
  item: CartItem | null;
  onClose: () => void;
  onSave: () => void;
  setEditingItem: (item: CartItem) => void;
};

export function AlterItemPopup({ item, onClose, onSave, setEditingItem }: Props) {
  const { updateCartItem, removeFromCart } = useAppContext();
  const [localItem, setLocalItem] = useState<CartItem | null>(null);

  useEffect(() => {
    if (item) setLocalItem(item);
  }, [item]);

  const results = useMemo(() => {
    if (!localItem) return null;
    return calculateJewelryItem({
      baseRate: localItem.baseRate,
      quantity: localItem.quantity,
      discount1: localItem.discount1,
      discount1Type: localItem.discount1Type,
      discount2: localItem.discount2,
      discount2Type: localItem.discount2Type,
      valueAddition: localItem.valueAddition,
      valueAdditionType: localItem.valueAdditionType || 'percent',
      roundOff: localItem.roundOff,
      gstType: localItem.gstType
    });
  }, [localItem]);

  if (!localItem || !results) return null;

  const updateFields = (updates: Partial<CartItem>) => {
    setLocalItem(prev => prev ? { ...prev, ...updates } : null);
  };

  const handleFinalTotalOverride = (val: number) => {
    const newRoundOff = val - results.subAfterVA - results.gstAmount;
    updateFields({ roundOff: newRoundOff });
  };

  const handleDone = () => {
    if (localItem) {
      const finalData: CartItem = {
        ...localItem,
        subtotal: results.subAfterVA,
        cgst: results.cgst,
        sgst: results.sgst,
        igst: results.igst,
        utgst: results.utgst,
        total: results.finalTotal
      };
      updateCartItem(localItem.id, finalData);
      onSave();
    }
  };

  const handleRemove = () => {
    removeFromCart(localItem.id);
    onClose();
  };

  return (
    <Dialog open={!!item} onOpenChange={onClose}>
      <DialogContent className="max-w-md w-[95%] glass-card p-0 border-none h-[90vh] flex flex-col overflow-hidden rounded-t-[2.5rem]">
        <DialogHeader className="p-6 pb-2 border-b border-white/10 shrink-0">
          <DialogTitle className="flex items-center gap-2 text-sm uppercase font-black tracking-widest">
            <Edit3 className="h-4 w-4 text-accent" /> Alter {localItem.subcategory || localItem.name}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Unit Rate (₹)</Label>
              <Input
                type="number"
                value={localItem.baseRate || ''}
                onChange={(e) => updateFields({ baseRate: parseFloat(e.target.value) || 0 })}
                className="h-10 bg-secondary/20 border-none font-mono text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Quantity ({localItem.unit === 'grams' ? 'g' : 'p'})</Label>
              <Input
                type="number"
                value={localItem.quantity || ''}
                onChange={(e) => updateFields({ quantity: parseFloat(e.target.value) || 0 })}
                className="h-10 bg-secondary/20 border-none font-mono text-sm"
              />
            </div>
          </div>

          {/* Sequential Discount 1 */}
          <div className="bg-secondary/20 p-4 rounded-2xl space-y-3">
            <div className="flex justify-between items-center">
              <Label className="text-[10px] uppercase font-black text-muted-foreground">Step 1: Discount</Label>
              <RadioGroup 
                value={localItem.discount1Type} 
                onValueChange={(v) => updateFields({ discount1Type: v as any })}
                className="flex gap-2"
              >
                <div className="flex items-center space-x-1">
                  <RadioGroupItem value="percent" id="d1p" className="h-3 w-3" />
                  <Label htmlFor="d1p" className="text-[9px]">%</Label>
                </div>
                <div className="flex items-center space-x-1">
                  <RadioGroupItem value="flat" id="d1f" className="h-3 w-3" />
                  <Label htmlFor="d1f" className="text-[9px]">₹</Label>
                </div>
              </RadioGroup>
            </div>
            <Input
              type="number"
              value={localItem.discount1 || ''}
              onChange={(e) => updateFields({ discount1: parseFloat(e.target.value) || 0 })}
              className="h-10 bg-black/20 border-none text-sm"
              placeholder="0.00"
            />
            <div className="flex justify-between text-[10px] font-bold text-muted-foreground italic">
              <span>Disc Amount:</span>
              <span>₹{Math.round(results.disc1Amount).toLocaleString()}</span>
            </div>
          </div>

          {/* Sequential Discount 2 */}
          <div className="bg-secondary/20 p-4 rounded-2xl space-y-3">
            <div className="flex justify-between items-center">
              <Label className="text-[10px] uppercase font-black text-muted-foreground">Step 2: Extra Disc</Label>
              <RadioGroup 
                value={localItem.discount2Type} 
                onValueChange={(v) => updateFields({ discount2Type: v as any })}
                className="flex gap-2"
              >
                <div className="flex items-center space-x-1">
                  <RadioGroupItem value="percent" id="d2p" className="h-3 w-3" />
                  <Label htmlFor="d2p" className="text-[9px]">%</Label>
                </div>
                <div className="flex items-center space-x-1">
                  <RadioGroupItem value="flat" id="d2f" className="h-3 w-3" />
                  <Label htmlFor="d2f" className="text-[9px]">₹</Label>
                </div>
              </RadioGroup>
            </div>
            <Input
              type="number"
              value={localItem.discount2 || ''}
              onChange={(e) => updateFields({ discount2: parseFloat(e.target.value) || 0 })}
              className="h-10 bg-black/20 border-none text-sm"
              placeholder="0.00"
            />
            <div className="flex justify-between text-[10px] font-bold text-muted-foreground italic">
              <span>Extra Disc:</span>
              <span>₹{Math.round(results.disc2Amount).toLocaleString()}</span>
            </div>
          </div>

          {/* Value Addition */}
          <div className="bg-secondary/20 p-4 rounded-2xl space-y-3">
            <div className="flex justify-between items-center">
              <Label className="text-[10px] uppercase font-black text-muted-foreground">Making / Value Addition</Label>
              <RadioGroup 
                value={localItem.valueAdditionType || 'percent'} 
                onValueChange={(v) => updateFields({ valueAdditionType: v as any })}
                className="flex gap-2"
              >
                <div className="flex items-center space-x-1">
                  <RadioGroupItem value="percent" id="vap" className="h-3 w-3" />
                  <Label htmlFor="vap" className="text-[9px]">%</Label>
                </div>
                <div className="flex items-center space-x-1">
                  <RadioGroupItem value="flat" id="vaf" className="h-3 w-3" />
                  <Label htmlFor="vaf" className="text-[9px]">₹</Label>
                </div>
              </RadioGroup>
            </div>
            <Input
              type="number"
              value={localItem.valueAddition || ''}
              onChange={(e) => updateFields({ valueAddition: parseFloat(e.target.value) || 0 })}
              className="h-10 bg-black/20 border-none text-sm"
              placeholder="0.00"
            />
            <div className="flex justify-between text-[10px] font-bold text-muted-foreground italic">
              <span>VA Amount:</span>
              <span>₹{Math.round(results.vaAmount).toLocaleString()}</span>
            </div>
          </div>

          <Separator className="bg-white/5" />

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Round Off (₹)</Label>
                <Input
                  type="number"
                  value={localItem.roundOff ? Number(localItem.roundOff.toFixed(2)) : ''}
                  onChange={(e) => updateFields({ roundOff: parseFloat(e.target.value) || 0 })}
                  className="h-10 bg-secondary/20 border-none font-mono text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-black text-highlight">Final Payable</Label>
                <Input
                  type="number"
                  value={Math.round(results.finalTotal) || ''}
                  onChange={(e) => handleFinalTotalOverride(parseFloat(e.target.value) || 0)}
                  className="h-10 bg-highlight/10 border-none font-black text-lg text-highlight text-right"
                />
              </div>
            </div>

            <div className="bg-accent/10 p-5 rounded-2xl border border-accent/20">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] uppercase font-black text-muted-foreground">Item GST (3%)</span>
                <span className="text-[10px] font-black text-muted-foreground">₹{results.gstAmount.toLocaleString()}</span>
              </div>
              <Separator className="bg-accent/20 my-2" />
              <div className="flex justify-between items-center">
                <span className="text-sm font-black uppercase text-accent">Item Total</span>
                <div className="text-2xl font-black text-white tabular-nums">
                  ₹{Math.round(results.finalTotal).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>

        <footer className="p-6 border-t border-white/10 flex gap-3 safe-bottom bg-card shrink-0">
          <Button variant="ghost" size="icon" onClick={handleRemove} className="h-12 w-12 text-destructive shrink-0">
            <Trash2 className="h-6 w-6" />
          </Button>
          <Button variant="outline" className="flex-1 font-bold h-12" onClick={onClose}>CANCEL</Button>
          <Button className="flex-1 bg-highlight text-black font-black h-12 uppercase tracking-widest text-xs" onClick={handleDone}>DONE</Button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
