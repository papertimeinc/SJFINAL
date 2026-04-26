
"use client";

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext, CartItem, GstType } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ChevronLeft, ChevronRight, Edit3, Save, RotateCcw, Info } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';

export default function DetailedBillingPage() {
  const router = useRouter();
  const { cart, updateCartItem } = useAppContext();
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);

  const calculateTotals = () => {
    return cart.reduce((acc, item) => {
      return {
        qty: acc.qty + item.quantity,
        amount: acc.amount + item.subtotal + item.roundOff,
        gst: acc.gst + (item.cgst + item.sgst + item.igst + item.utgst),
        total: acc.total + item.total,
      };
    }, { qty: 0, amount: 0, gst: 0, total: 0 });
  };

  const totals = calculateTotals();

  const handleRoundOffChange = (id: string, value: string) => {
    const val = parseFloat(value) || 0;
    const item = cart.find(i => i.id === id);
    if (item) {
      const netAmount = item.subtotal + val;
      const gstTotal = netAmount * 0.03;
      const updates = calculateGstComponents(gstTotal, item.gstType);
      updateCartItem(id, { 
        roundOff: val,
        ...updates,
        total: netAmount + gstTotal
      });
    }
  };

  const openAlterPopup = (item: CartItem) => {
    setEditingItem({ ...item });
  };

  const calculateGstComponents = (totalGst: number, type: GstType) => {
    if (type === 'Local') {
      return { cgst: totalGst / 2, sgst: totalGst / 2, igst: 0, utgst: 0 };
    } else if (type === 'Interstate') {
      return { cgst: 0, sgst: 0, igst: totalGst, utgst: 0 };
    } else {
      return { cgst: totalGst / 2, sgst: 0, igst: 0, utgst: totalGst / 2 };
    }
  };

  const saveAlteration = () => {
    if (editingItem) {
      updateCartItem(editingItem.id, { ...editingItem });
      setEditingItem(null);
    }
  };

  return (
    <div className="fixed inset-0 bg-background flex flex-col overflow-hidden safe-bottom">
      <header className="px-4 py-3 border-b border-border bg-card flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-8 w-8">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-bold">Detailed Billing</h1>
        </div>
        <div className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">
          Transaction Review
        </div>
      </header>

      {/* Item Table */}
      <div className="flex-1 overflow-auto bg-card/10">
        <Table>
          <TableHeader className="bg-muted/50 sticky top-0 z-10">
            <TableRow>
              <TableHead className="px-3 text-[10px] font-black uppercase">Description</TableHead>
              <TableHead className="px-3 text-[10px] font-black uppercase text-right w-24">Round Off</TableHead>
              <TableHead className="px-3 text-[10px] font-black uppercase text-right">Amount</TableHead>
              <TableHead className="px-3 text-[10px] font-black uppercase text-right">GST</TableHead>
              <TableHead className="px-3 text-[10px] font-black uppercase text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cart.map((item) => {
              const adjustedAmount = item.subtotal + item.roundOff;
              const gst = item.cgst + item.sgst + item.igst + item.utgst;
              
              return (
                <TableRow key={item.id} className="group hover:bg-white/5 cursor-pointer" onClick={() => openAlterPopup(item)}>
                  <TableCell className="px-3 py-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-xs truncate max-w-[100px]">{item.name}</span>
                      <span className="text-[10px] text-muted-foreground">{item.quantity}{item.unit === 'grams' ? 'g' : 'p'} @ ₹{item.baseRate}</span>
                    </div>
                  </TableCell>
                  <TableCell className="px-3 py-4" onClick={(e) => e.stopPropagation()}>
                    <Input
                      type="number"
                      value={item.roundOff || ''}
                      onChange={(e) => handleRoundOffChange(item.id, e.target.value)}
                      className="h-8 text-xs text-right font-mono bg-highlight/5 border-highlight/20 focus:border-highlight"
                    />
                  </TableCell>
                  <TableCell className="px-3 py-4 text-right font-mono text-xs">₹{Math.round(adjustedAmount).toLocaleString()}</TableCell>
                  <TableCell className="px-3 py-4 text-right font-mono text-[10px] text-muted-foreground">₹{Math.round(gst).toLocaleString()}</TableCell>
                  <TableCell className="px-3 py-4 text-right font-black text-accent text-xs">₹{Math.round(item.total).toLocaleString()}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Summary Section */}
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

      {/* Footer Nav */}
      <footer className="h-16 px-4 py-3 flex gap-4 bg-background border-t border-border">
        <Button variant="outline" className="flex-1 font-bold" onClick={() => router.back()}>
          <ChevronLeft className="mr-2 h-4 w-4" /> REVISE CART
        </Button>
        <Button className="flex-1 bg-highlight text-black hover:bg-highlight/90 font-black" onClick={() => router.push('/billing/checkout')}>
          SETTLE <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </footer>

      {/* Alter Item Popup */}
      <AlterItemPopup 
        item={editingItem} 
        onClose={() => setEditingItem(null)} 
        onSave={saveAlteration}
        setEditingItem={setEditingItem}
      />
    </div>
  );
}

function AlterItemPopup({ item, onClose, onSave, setEditingItem }: { 
  item: CartItem | null, 
  onClose: () => void, 
  onSave: () => void,
  setEditingItem: (item: CartItem) => void
}) {
  if (!item) return null;

  // Local derived state for UI responsiveness
  const { subtotalBeforeGst, gstTotal, finalTotal } = useMemo(() => {
    const base = item.baseRate * item.quantity;
    const afterDisc1 = base * (1 - item.discount1 / 100);
    const afterDisc2 = afterDisc1 * (1 - item.discount2 / 100);
    const afterVA = afterDisc2 * (1 + item.valueAddition / 100);
    const net = afterVA + item.roundOff;
    const gst = net * 0.03;
    return {
      subtotalBeforeGst: net,
      gstTotal: gst,
      finalTotal: net + gst
    };
  }, [item.baseRate, item.quantity, item.discount1, item.discount2, item.valueAddition, item.roundOff]);

  const updateFields = (updates: Partial<CartItem>) => {
    const newItem = { ...item, ...updates };
    
    // Recalculate internals
    const base = newItem.baseRate * newItem.quantity;
    const afterDisc1 = base * (1 - newItem.discount1 / 100);
    const afterDisc2 = afterDisc1 * (1 - newItem.discount2 / 100);
    const afterVA = afterDisc2 * (1 + newItem.valueAddition / 100);
    const net = afterVA + newItem.roundOff;
    const gst = net * 0.03;
    
    const gstComponents = calculateGstComponents(gst, newItem.gstType);
    
    setEditingItem({
      ...newItem,
      ...gstComponents,
      subtotal: afterVA, // subtotal in our store usually means before roundOff and tax
      total: net + gst
    });
  };

  const calculateGstComponents = (totalGst: number, type: GstType) => {
    if (type === 'Local') {
      return { cgst: totalGst / 2, sgst: totalGst / 2, igst: 0, utgst: 0 };
    } else if (type === 'Interstate') {
      return { cgst: 0, sgst: 0, igst: totalGst, utgst: 0 };
    } else {
      return { cgst: totalGst / 2, sgst: 0, igst: 0, utgst: totalGst / 2 };
    }
  };

  const handleTotalOverride = (val: number) => {
    // Back calculate from total
    // Total = (Net + RoundOff) * 1.03
    // Net + RoundOff = Total / 1.03
    const desiredNetAmount = val / 1.03;
    
    // Calculate current net before roundoff
    const base = item.baseRate * item.quantity;
    const afterDisc1 = base * (1 - item.discount1 / 100);
    const afterDisc2 = afterDisc1 * (1 - item.discount2 / 100);
    const currentPriceAfterVA = afterDisc2 * (1 + item.valueAddition / 100);
    
    const neededRoundOff = desiredNetAmount - currentPriceAfterVA;
    updateFields({ roundOff: neededRoundOff });
  };

  return (
    <Dialog open={!!item} onOpenChange={onClose}>
      <DialogContent className="max-w-md w-[95%] glass-card p-4 h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm uppercase font-black">
            <Edit3 className="h-4 w-4 text-accent" /> Alter {item.name}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 py-4 pr-1">
          {/* Base Params */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Rate (₹)</Label>
              <Input
                type="number"
                value={item.baseRate || ''}
                onChange={(e) => updateFields({ baseRate: parseFloat(e.target.value) || 0 })}
                className="h-10 text-sm font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Weight/Qty</Label>
              <Input
                type="number"
                value={item.quantity || ''}
                onChange={(e) => updateFields({ quantity: parseFloat(e.target.value) || 0 })}
                className="h-10 text-sm font-mono"
              />
            </div>
          </div>

          {/* Discounts */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Discount 1 (%)</Label>
              <Input
                type="number"
                value={item.discount1 || ''}
                onChange={(e) => updateFields({ discount1: parseFloat(e.target.value) || 0 })}
                className="h-10 text-sm font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Discount 2 (%)</Label>
              <Input
                type="number"
                value={item.discount2 || ''}
                onChange={(e) => updateFields({ discount2: parseFloat(e.target.value) || 0 })}
                className="h-10 text-sm font-mono"
              />
            </div>
          </div>

          {/* Value Addition and Round Off */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">VA (%)</Label>
              <Input
                type="number"
                value={item.valueAddition || ''}
                onChange={(e) => updateFields({ valueAddition: parseFloat(e.target.value) || 0 })}
                className="h-10 text-sm font-mono border-accent/20"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Round Off (₹)</Label>
              <Input
                type="number"
                value={item.roundOff || ''}
                onChange={(e) => updateFields({ roundOff: parseFloat(e.target.value) || 0 })}
                className="h-10 text-sm font-mono border-highlight/20"
              />
            </div>
          </div>

          <Separator className="bg-border/30" />

          {/* GST Type */}
          <div className="space-y-3">
            <Label className="text-[10px] uppercase font-bold text-muted-foreground">GST Structure (Fixed 3%)</Label>
            <RadioGroup 
              value={item.gstType} 
              onValueChange={(v) => updateFields({ gstType: v as GstType })}
              className="grid grid-cols-3 gap-2"
            >
              <div className="flex items-center space-x-2 bg-secondary/20 p-2 rounded-md border border-border/50">
                <RadioGroupItem value="Local" id="local" />
                <Label htmlFor="local" className="text-[10px] font-bold">LOCAL</Label>
              </div>
              <div className="flex items-center space-x-2 bg-secondary/20 p-2 rounded-md border border-border/50">
                <RadioGroupItem value="Interstate" id="inter" />
                <Label htmlFor="inter" className="text-[10px] font-bold">IGST</Label>
              </div>
              <div className="flex items-center space-x-2 bg-secondary/20 p-2 rounded-md border border-border/50">
                <RadioGroupItem value="Union" id="union" />
                <Label htmlFor="union" className="text-[10px] font-bold">UNION</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Calculation Display */}
          <div className="bg-secondary/30 p-3 rounded-lg space-y-2">
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-muted-foreground">Subtotal before Tax</span>
              <span className="font-mono">₹{Math.round(subtotalBeforeGst).toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-muted-foreground">GST (3%)</span>
              <span className="font-mono">₹{Math.round(gstTotal).toLocaleString()}</span>
            </div>
            <Separator className="bg-border/20" />
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <Label className="text-[10px] uppercase font-black text-accent flex items-center gap-1">
                  Final Total (Editable) <Info className="h-3 w-3" />
                </Label>
                <span className="text-[10px] text-muted-foreground font-mono">₹{Math.round(finalTotal).toLocaleString()}</span>
              </div>
              <Input
                type="number"
                value={Math.round(item.total) || ''}
                onChange={(e) => handleTotalOverride(parseFloat(e.target.value) || 0)}
                className="h-10 text-lg font-black text-highlight bg-highlight/5 border-highlight/30 text-right"
              />
            </div>
          </div>
        </div>

        <DialogFooter className="flex-row gap-2 pt-4 border-t border-border/50">
          <Button variant="ghost" size="icon" onClick={() => updateFields({ 
            baseRate: item.baseRate, 
            quantity: 1, 
            discount1: 0, 
            discount2: 0, 
            valueAddition: 0, 
            roundOff: 0,
            gstType: 'Local' 
          })} className="h-10 w-10">
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button variant="outline" className="flex-1" onClick={onClose}>DISCARD</Button>
          <Button className="flex-1 bg-accent text-accent-foreground font-bold" onClick={onSave}>
            <Save className="mr-2 h-4 w-4" /> UPDATE
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
