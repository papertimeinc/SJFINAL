
"use client";

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useAppContext, CartItem } from '@/lib/store/app-context';
import { Gem, Weight, Package, PenTool } from 'lucide-react';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  selectedCategory: string;
  selectedItem: string;
};

type SelectionMode = 'weight' | 'piece' | 'custom';

export function ItemCalculatorPopup({ isOpen, onClose, selectedCategory, selectedItem }: Props) {
  const { rates, addToCart } = useAppContext();
  
  const [mode, setMode] = useState<SelectionMode>('weight');
  const [baseRate, setBaseRate] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [makingCharges, setMakingCharges] = useState<number>(0);

  // Set initial base rate based on category and mode
  useEffect(() => {
    if (mode === 'weight') {
      if (selectedCategory === 'Gold') setBaseRate(rates.gold);
      else if (selectedCategory === 'Silver') setBaseRate(rates.silver);
      else setBaseRate(0);
    } else if (mode === 'piece') {
      setBaseRate(0);
    }
  }, [selectedCategory, rates, mode]);

  const calculate = () => {
    const subtotal = (baseRate * quantity) + makingCharges;
    const gstAmount = subtotal * 0.03;
    const cgst = gstAmount / 2;
    const sgst = gstAmount / 2;
    const total = subtotal + gstAmount;

    return { subtotal, cgst, sgst, total };
  };

  const { subtotal, cgst, sgst, total } = calculate();

  const handleAdd = () => {
    const itemData: CartItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: selectedItem,
      category: selectedCategory,
      quantity,
      unit: mode === 'weight' ? 'grams' : 'pieces',
      baseRate,
      discount1: 0,
      discount2: 0,
      valueAddition: 0, // In this initial popup it's still 0
      gstType: 'Local',
      hsnCode: selectedCategory === 'Silver' ? '7114' : '7113',
      subtotal,
      cgst,
      sgst,
      igst: 0,
      utgst: 0,
      total,
      roundOff: 0
    };
    // If it was Gold/Silver we used makingCharges as a fixed addition
    // For simplicity in this initial add, we'll keep it as makingCharges added to subtotal
    // but the Detailed View will use the more advanced VA %
    addToCart(itemData);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md w-[95%] glass-card p-4">
        <DialogHeader className="pb-2 border-b border-border/50">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Gem className="h-5 w-5 text-accent" />
            <span className="uppercase font-black text-sm tracking-tighter">{selectedItem}</span>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="weight" className="w-full mt-2" onValueChange={(v) => setMode(v as SelectionMode)}>
          <TabsList className="grid grid-cols-3 h-12 glass-card bg-zinc-900/50">
            <TabsTrigger value="weight" className="text-[10px] uppercase font-bold flex flex-col gap-1">
              <Weight className="h-3 w-3" /> Weight
            </TabsTrigger>
            <TabsTrigger value="piece" className="text-[10px] uppercase font-bold flex flex-col gap-1">
              <Package className="h-3 w-3" /> Piece
            </TabsTrigger>
            <TabsTrigger value="custom" className="text-[10px] uppercase font-bold flex flex-col gap-1">
              <PenTool className="h-3 w-3" /> Custom
            </TabsTrigger>
          </TabsList>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Rate (₹)</Label>
                <Input 
                  type="number" 
                  value={baseRate || ''} 
                  onChange={(e) => setBaseRate(Number(e.target.value))} 
                  className="font-mono text-highlight bg-secondary/20"
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">
                  {mode === 'weight' ? 'Weight (g)' : 'Quantity'}
                </Label>
                <Input 
                  type="number" 
                  value={quantity || ''} 
                  onChange={(e) => setQuantity(Number(e.target.value))} 
                  className="font-mono bg-secondary/20"
                  placeholder="0"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Making Charges (₹)</Label>
              <Input 
                type="number" 
                value={makingCharges || ''} 
                onChange={(e) => setMakingCharges(Number(e.target.value))} 
                className="font-mono bg-secondary/20"
                placeholder="0.00"
              />
            </div>

            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground">Estimate</span>
                <span className="text-[10px] font-mono">GST (3%) Inc.</span>
              </div>
              <div className="text-2xl font-black text-highlight text-right">
                ₹{Math.round(total).toLocaleString()}
              </div>
            </div>
          </div>
        </Tabs>

        <DialogFooter className="flex-row gap-2 pt-2 border-t border-border/50">
          <Button variant="outline" onClick={onClose} className="flex-1 h-10 text-xs font-bold">DISCARD</Button>
          <Button onClick={handleAdd} className="flex-1 h-10 bg-accent text-accent-foreground font-black text-xs">ADD TO CART</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
