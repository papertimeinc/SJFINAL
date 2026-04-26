"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext, CartItem } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ChevronLeft, ChevronRight, Edit3, Save } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

export default function DetailedBillingPage() {
  const router = useRouter();
  const { cart, updateCartItem } = useAppContext();
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);

  const calculateTotals = () => {
    return cart.reduce((acc, item) => {
      const amount = item.subtotal + (item.roundOff || 0);
      const gst = amount * 0.03;
      return {
        qty: acc.qty + item.quantity,
        amount: acc.amount + amount,
        gst: acc.gst + gst,
        total: acc.total + amount + gst,
      };
    }, { qty: 0, amount: 0, gst: 0, total: 0 });
  };

  const totals = calculateTotals();

  const handleRoundOffChange = (id: string, value: string) => {
    const val = parseFloat(value) || 0;
    updateCartItem(id, { roundOff: val });
  };

  const openAlterPopup = (item: CartItem) => {
    setEditingItem({ ...item });
  };

  const saveAlteration = () => {
    if (editingItem) {
      const subtotal = (editingItem.baseRate * editingItem.quantity) + editingItem.valueAddition;
      const gstAmount = subtotal * 0.03;
      updateCartItem(editingItem.id, {
        ...editingItem,
        subtotal,
        cgst: gstAmount / 2,
        sgst: gstAmount / 2,
        total: subtotal + gstAmount
      });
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
              const adjustedAmount = item.subtotal + (item.roundOff || 0);
              const gst = adjustedAmount * 0.03;
              const total = adjustedAmount + gst;
              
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
                  <TableCell className="px-3 py-4 text-right font-black text-accent text-xs">₹{Math.round(total).toLocaleString()}</TableCell>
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
      <Dialog open={!!editingItem} onOpenChange={() => setEditingItem(null)}>
        <DialogContent className="max-w-md w-[95%] glass-card p-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-sm uppercase font-black">
              <Edit3 className="h-4 w-4 text-accent" /> Alter {editingItem?.name}
            </DialogTitle>
          </DialogHeader>
          {editingItem && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Rate (₹)</Label>
                  <Input
                    type="number"
                    value={editingItem.baseRate}
                    onChange={(e) => setEditingItem({ ...editingItem, baseRate: parseFloat(e.target.value) || 0 })}
                    className="h-10 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Weight/Qty</Label>
                  <Input
                    type="number"
                    value={editingItem.quantity}
                    onChange={(e) => setEditingItem({ ...editingItem, quantity: parseFloat(e.target.value) || 0 })}
                    className="h-10 text-sm font-mono"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Making Charges / VA (₹)</Label>
                <Input
                  type="number"
                  value={editingItem.valueAddition}
                  onChange={(e) => setEditingItem({ ...editingItem, valueAddition: parseFloat(e.target.value) || 0 })}
                  className="h-10 text-sm font-mono"
                />
              </div>
              <div className="p-3 bg-secondary/30 rounded-lg flex justify-between items-center">
                <span className="text-[10px] uppercase font-bold text-muted-foreground">Estimated Item Total</span>
                <span className="text-lg font-black text-accent">
                  ₹{Math.round((editingItem.baseRate * editingItem.quantity) + editingItem.valueAddition).toLocaleString()}
                </span>
              </div>
            </div>
          )}
          <DialogFooter className="flex-row gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setEditingItem(null)}>DISCARD</Button>
            <Button className="flex-1 bg-accent text-accent-foreground font-bold" onClick={saveAlteration}>
              <Save className="mr-2 h-4 w-4" /> UPDATE
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
