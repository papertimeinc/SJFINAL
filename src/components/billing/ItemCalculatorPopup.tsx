"use client";

import { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useAppContext, CartItem, Product, ProductVariant, GstType } from '@/lib/store/app-context';
import { Gem, Weight, Package, PenTool, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
};

export function ItemCalculatorPopup({ isOpen, onClose, product }: Props) {
  const { rates, addToCart, categories } = useAppContext();
  
  const availableVariantTypes = useMemo(() => {
    return product.variants.map(v => v.type);
  }, [product]);

  const [activeTab, setActiveTab] = useState<string>(availableVariantTypes[0] || 'custom');
  const [baseRate, setBaseRate] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [makingCharges, setMakingCharges] = useState<number>(0);
  const [makingChargeType, setMakingChargeType] = useState<'fixed' | 'percent'>('fixed');

  const selectedVariant = useMemo(() => {
    return product.variants.find(v => v.type === activeTab) || null;
  }, [product, activeTab]);

  useEffect(() => {
    if (selectedVariant) {
      if (selectedVariant.type === 'weight' && selectedVariant.metal && selectedVariant.purity) {
        const metalRates = rates[selectedVariant.metal];
        const purityRate = (metalRates as any)[selectedVariant.purity] || 0;
        setBaseRate(purityRate);
        setMakingCharges(selectedVariant.makingCharge || 0);
        setMakingChargeType(selectedVariant.makingChargeType || 'fixed');
      } else if (selectedVariant.type === 'piece') {
        setBaseRate(selectedVariant.price || 0);
        setMakingCharges(0);
      } else {
        setBaseRate(0);
        setMakingCharges(0);
      }
    }
  }, [selectedVariant, rates]);

  const calculation = useMemo(() => {
    const metalVal = (baseRate || 0) * (quantity || 0);
    const makingVal = makingChargeType === 'fixed' ? (makingCharges || 0) : (metalVal * (makingCharges || 0) / 100);
    const subtotal = metalVal + makingVal;
    
    // Fixed 3% GST logic for Subhash Jewellers
    const gstAmount = subtotal * 0.03;
    const cgst = gstAmount / 2;
    const sgst = gstAmount / 2;
    const total = subtotal + gstAmount;

    return { subtotal, cgst, sgst, total, gstAmount };
  }, [baseRate, quantity, makingCharges, makingChargeType]);

  const handleAdd = () => {
    const itemData: CartItem = {
      id: Math.random().toString(36).substr(2, 9),
      productId: product.id,
      name: product.name,
      category: categories.find(c => c.id === product.categoryId)?.name || 'Misc',
      quantity,
      unit: activeTab === 'weight' ? 'grams' : 'pieces',
      baseRate,
      discount1: 0,
      discount2: 0,
      valueAddition: makingChargeType === 'percent' ? makingCharges : 0,
      gstType: 'Local',
      hsnCode: selectedVariant?.hsn || '7113',
      subtotal: calculation.subtotal,
      cgst: calculation.cgst,
      sgst: calculation.sgst,
      igst: 0,
      utgst: 0,
      total: calculation.total,
      roundOff: 0
    };
    addToCart(itemData);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md w-[95%] glass-card p-4">
        <DialogHeader className="pb-2 border-b border-border/50">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Gem className="h-5 w-5 text-accent" />
            <span className="uppercase font-black text-sm tracking-tighter">{product.name}</span>
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mt-2">
          <TabsList className="grid grid-cols-3 h-12 glass-card bg-zinc-900/50">
            <TabsTrigger value="weight" disabled={!availableVariantTypes.includes('weight')} className="text-[10px] uppercase font-bold flex flex-col gap-1">
              <Weight className="h-3 w-3" /> Weight
            </TabsTrigger>
            <TabsTrigger value="piece" disabled={!availableVariantTypes.includes('piece')} className="text-[10px] uppercase font-bold flex flex-col gap-1">
              <Package className="h-3 w-3" /> Piece
            </TabsTrigger>
            <TabsTrigger value="custom" className="text-[10px] uppercase font-bold flex flex-col gap-1">
              <PenTool className="h-3 w-3" /> Custom
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-0">
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Market Rate (₹)</Label>
                  <Input 
                    type="number" 
                    value={baseRate || ''} 
                    onChange={(e) => setBaseRate(Number(e.target.value))} 
                    className="font-mono text-highlight bg-secondary/20 border-none"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">
                    {activeTab === 'weight' ? 'Weight (g)' : 'Quantity'}
                  </Label>
                  <Input 
                    type="number" 
                    value={quantity || ''} 
                    onChange={(e) => setQuantity(Number(e.target.value))} 
                    className="font-mono bg-secondary/20 border-none"
                  />
                </div>
              </div>

              {activeTab === 'weight' && (
                <div className="p-3 rounded-lg bg-secondary/10 border border-border/30 space-y-3">
                  <div className="flex justify-between items-center">
                     <Label className="text-[10px] uppercase font-bold text-muted-foreground">Making Charges</Label>
                     <div className="flex bg-background/50 rounded p-0.5">
                       <button 
                         onClick={() => setMakingChargeType('fixed')}
                         className={cn("px-2 py-1 text-[8px] font-black rounded transition-all", makingChargeType === 'fixed' ? "bg-accent text-accent-foreground shadow-sm" : "text-muted-foreground")}
                       >FIXED</button>
                       <button 
                         onClick={() => setMakingChargeType('percent')}
                         className={cn("px-2 py-1 text-[8px] font-black rounded transition-all", makingChargeType === 'percent' ? "bg-accent text-accent-foreground shadow-sm" : "text-muted-foreground")}
                       >%</button>
                     </div>
                  </div>
                  <Input 
                    type="number" 
                    value={makingCharges || ''} 
                    onChange={(e) => setMakingCharges(Number(e.target.value))} 
                    className="font-mono bg-secondary/20 text-accent text-lg h-10 border-none"
                  />
                </div>
              )}

              <div className="p-4 rounded-xl bg-highlight/10 border border-highlight/20 shadow-inner">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] uppercase font-black text-muted-foreground flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3 text-green-400" /> Invoice Estimate
                  </span>
                  <span className="text-[10px] font-black text-accent">GST 3% INC</span>
                </div>
                <div className="text-3xl font-black text-highlight text-right tabular-nums">
                  ₹{Math.round(calculation.total).toLocaleString()}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="flex-row gap-2 pt-2 border-t border-border/50">
          <Button variant="outline" onClick={onClose} className="flex-1 h-12 text-xs font-bold uppercase tracking-widest">Discard</Button>
          <Button onClick={handleAdd} className="flex-[2] h-12 bg-accent text-accent-foreground font-black text-xs shadow-lg shadow-accent/20 uppercase tracking-widest">
            Confirm Item
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
