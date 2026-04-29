
"use client";

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext, CartItem, GstType } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ChevronLeft, ChevronRight, Edit3, RotateCcw, Info, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { calculateJewelryItem } from '@/lib/jewelry-math';

export default function DetailedBillingPage() {
  const router = useRouter();
  const { cart, updateCartItem, removeFromCart } = useAppContext();
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);

  const totals = useMemo(() => {
    return cart.reduce((acc, item) => {
      return {
        qty: acc.qty + item.quantity,
        amount: acc.amount + item.subtotal,
        gst: acc.gst + (item.cgst + item.sgst + item.igst + item.utgst),
        total: acc.total,
      };
    }, { qty: 0, amount: 0, gst: 0, total: 0 });
  }, [cart]);

  return (
    <div className="fixed inset-0 bg-background flex flex-col overflow-hidden">
      <header className="px-4 py-3 border-b border-border bg-card flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-8 w-8">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-bold">Detailed Billing</h1>
        </div>
        <div className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">
          Step 2 of 4
        </div>
      </header>

      <div className="flex-1 overflow-auto bg-card/10">
        <Table>
          <TableHeader className="bg-muted/50 sticky top-0 z-10">
            <TableRow>
              <TableHead className="px-3 text-[10px] font-black uppercase">Description</TableHead>
              <TableHead className="px-3 text-[10px] font-black uppercase text-right">Qty</TableHead>
              <TableHead className="px-3 text-[10px] font-black uppercase text-right">Rate</TableHead>
              <TableHead className="px-3 text-[10px] font-black uppercase text-right">GST</TableHead>
              <TableHead className="px-3 text-[10px] font-black uppercase text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cart.map((item) => (
              <TableRow key={item.id} className="group hover:bg-white/5 cursor-pointer" onClick={() => setEditingItem(item)}>
                <TableCell className="px-3 py-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-xs truncate max-w-[150px]">{item.name}</span>
                    <span className="text-[10px] text-muted-foreground">HSN: {item.hsnCode}</span>
                  </div>
                </TableCell>
                <TableCell className="px-3 py-4 text-right text-xs font-mono">
                  {item.quantity}{item.unit === 'grams' ? 'g' : 'p'}
                </TableCell>
                <TableCell className="px-3 py-4 text-right font-mono text-xs">₹{Math.round(item.baseRate).toLocaleString()}</TableCell>
                <TableCell className="px-3 py-4 text-right font-mono text-[10px] text-muted-foreground">₹{Math.round(item.cgst + item.sgst).toLocaleString()}</TableCell>
                <TableCell className="px-3 py-4 text-right font-black text-accent text-xs">₹{Math.round(item.total).toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="bg-card border-t border-border p-4 space-y-3">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-muted-foreground block">Total Qty</span>
            <span className="text-sm font-bold">{totals.qty.toFixed(3)}</span>
          </div>
          <div className="space-y-1 text-right">
            <span className="text-[10px] uppercase font-bold text-muted-foreground block">Net Amount</span>
            <span className="text-sm font-bold">₹{Math.round(totals.amount).toLocaleString()}</span>
          </div>
        </div>
        <div className="flex justify-between items-center py-3 border-t border-border/50">
          <div>
            <span className="text-[10px] uppercase font-bold text-muted-foreground block">Total GST (3%)</span>
            <span className="text-sm font-bold text-muted-foreground">₹{Math.round(totals.gst).toLocaleString()}</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-highlight block">Payable Amount</span>
            <span className="text-2xl font-black text-highlight">₹{Math.round(totals.total).toLocaleString()}</span>
          </div>
        </div>
      </div>

      <footer className="h-20 px-4 py-3 flex gap-3 bg-card border-t border-border shrink-0 z-50 safe-bottom">
        <Button variant="outline" className="flex-1 font-bold h-11 text-xs" onClick={() => router.back()}>
          <ChevronLeft className="mr-2 h-4 w-4" /> BACK
        </Button>
        <Button 
          className="flex-1 bg-highlight text-black hover:bg-highlight/90 font-black h-11 text-xs" 
          onClick={() => router.push('/billing/checkout')}
        >
          NEXT <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </footer>

      {editingItem && (
        <AlterItemPopup 
          item={editingItem} 
          onClose={() => setEditingItem(null)} 
          onSave={(updated) => {
            updateCartItem(editingItem.id, updated);
            setEditingItem(null);
          }}
          onRemove={() => {
            removeFromCart(editingItem.id);
            setEditingItem(null);
          }}
        />
      )}
    </div>
  );
}

function AlterItemPopup({ item, onClose, onSave, onRemove }: { 
  item: CartItem, 
  onClose: () => void, 
  onSave: (item: CartItem) => void,
  onRemove: () => void
}) {
  const [localItem, setLocalItem] = useState<CartItem>(item);

  const results = useMemo(() => {
    return calculateJewelryItem({
      baseRate: localItem.baseRate,
      quantity: localItem.quantity,
      discount1: localItem.discount1,
      discount1Type: localItem.discount1Type,
      discount2: localItem.discount2,
      discount2Type: localItem.discount2Type,
      valueAddition: localItem.valueAddition,
      roundOff: localItem.roundOff,
      gstType: localItem.gstType
    });
  }, [localItem]);

  const updateFields = (updates: Partial<CartItem>) => {
    setLocalItem(prev => ({ ...prev, ...updates }));
  };

  const handleFinalTotalOverride = (val: number) => {
    // Round Off = Final - TotalBeforeRound - GST
    const newRoundOff = val - results.subAfterVA - results.gstAmount;
    updateFields({ roundOff: newRoundOff });
  };

  const handleSave = () => {
    onSave({
      ...localItem,
      subtotal: results.subAfterVA,
      cgst: results.cgst,
      sgst: results.sgst,
      igst: results.igst,
      utgst: results.utgst,
      total: results.finalTotal
    });
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md w-[95%] glass-card p-0 h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader className="p-4 border-b">
          <DialogTitle className="flex items-center gap-2 text-sm uppercase font-black">
            <Edit3 className="h-4 w-4 text-accent" /> Alter {localItem.subcategory || localItem.name}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {/* Base Rate & Qty */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Unit Rate (₹)</Label>
              <Input
                type="number"
                value={localItem.baseRate || ''}
                onChange={(e) => updateFields({ baseRate: parseFloat(e.target.value) || 0 })}
                className="h-10 text-sm font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Quantity ({localItem.unit})</Label>
              <Input
                type="number"
                value={localItem.quantity || ''}
                onChange={(e) => updateFields({ quantity: parseFloat(e.target.value) || 0 })}
                className="h-10 text-sm font-mono"
              />
            </div>
          </div>

          {/* Sequential Discount 1 */}
          <div className="bg-secondary/20 p-3 rounded-lg space-y-3">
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
              className="h-9 text-xs"
              placeholder="0.00"
            />
            <div className="flex justify-between text-[10px] font-bold text-muted-foreground italic">
              <span>Subtotal 1:</span>
              <span>₹{Math.round(results.afterD1).toLocaleString()}</span>
            </div>
          </div>

          {/* Sequential Discount 2 */}
          <div className="bg-secondary/20 p-3 rounded-lg space-y-3">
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
              className="h-9 text-xs"
              placeholder="0.00"
            />
            <div className="flex justify-between text-[10px] font-bold text-muted-foreground italic">
              <span>Subtotal 2:</span>
              <span>₹{Math.round(results.afterD2).toLocaleString()}</span>
            </div>
          </div>

          {/* Value Addition */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Value Addition (%)</Label>
              <Input
                type="number"
                value={localItem.valueAddition || ''}
                onChange={(e) => updateFields({ valueAddition: parseFloat(e.target.value) || 0 })}
                className="h-10 text-sm font-mono"
              />
            </div>
            <div className="space-y-1.5 text-right">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">VA Amount</Label>
              <div className="h-10 flex items-center justify-end font-mono text-sm text-accent">₹{Math.round(results.vaAmount).toLocaleString()}</div>
            </div>
          </div>

          <Separator className="bg-border/30" />

          {/* GST & Roundoff */}
          <div className="space-y-3">
             <div className="flex justify-between items-center text-[10px] font-bold">
               <span className="text-muted-foreground">GST (3%)</span>
               <span className="font-mono">₹{results.gstAmount.toFixed(2)}</span>
             </div>
             <div className="grid grid-cols-2 gap-3">
               <div className="space-y-1.5">
                 <Label className="text-[10px] uppercase font-bold text-muted-foreground">Round Off (₹)</Label>
                 <Input
                   type="number"
                   value={localItem.roundOff || ''}
                   onChange={(e) => updateFields({ roundOff: parseFloat(e.target.value) || 0 })}
                   className="h-9 text-xs font-mono"
                 />
               </div>
               <div className="space-y-1.5">
                 <Label className="text-[10px] uppercase font-black text-highlight">Final Payable</Label>
                 <Input
                   type="number"
                   value={Math.round(results.finalTotal) || ''}
                   onChange={(e) => handleFinalTotalOverride(parseFloat(e.target.value) || 0)}
                   className="h-9 text-lg font-black text-highlight bg-highlight/5 text-right"
                 />
               </div>
             </div>
          </div>

          <div className="p-3 rounded-lg bg-accent/10 border border-accent/20 space-y-1">
            <div className="flex justify-between text-[8px] uppercase font-black text-accent/70">
              <span>Taxable Value</span>
              <span>₹{results.subAfterVA.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-[11px] font-black">
              <span className="uppercase">Net Total</span>
              <span className="text-highlight">₹{Math.round(results.finalTotal).toLocaleString()}</span>
            </div>
          </div>
        </div>

        <DialogFooter className="p-4 border-t flex gap-2 bg-card">
          <Button variant="ghost" size="icon" onClick={onRemove} className="h-10 w-10 text-destructive">
            <Trash2 className="h-5 w-5" />
          </Button>
          <Button variant="outline" className="flex-1 font-bold" onClick={onClose}>CANCEL</Button>
          <Button className="flex-1 bg-accent text-black font-black uppercase tracking-widest text-xs" onClick={handleSave}>
            UPDATE
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
