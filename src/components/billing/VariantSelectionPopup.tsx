"use client";

import { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useAppContext, Product, CartItem, ProductVariant } from '@/lib/store/app-context';
import { Gem, Weight, Package, IndianRupee } from 'lucide-react';
import { cn } from '@/lib/utils';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
};

export function VariantSelectionPopup({ isOpen, onClose, product }: Props) {
  const { rates, addToCart, categories } = useAppContext();

  const handleSelect = (variant: ProductVariant, value: number) => {
    let baseRate = 0;
    let quantity = 1;

    if (variant.type === 'weight') {
      const metalRates = rates[variant.metal!];
      baseRate = (metalRates as any)[variant.purity!] || 0;
      quantity = value; // value is weight in grams
    } else if (variant.type === 'piece') {
      baseRate = value; // value is price per piece
      quantity = 1;
    }

    const itemData: CartItem = {
      id: Math.random().toString(36).substr(2, 9),
      productId: product.id,
      name: product.name,
      category: categories.find(c => c.id === product.categoryId)?.name || 'Misc',
      quantity,
      unit: variant.type === 'weight' ? 'grams' : 'pieces',
      baseRate,
      discount1: 0,
      discount2: 0,
      valueAddition: variant.type === 'weight' ? (variant.makingCharge || 0) : 0,
      gstType: 'Local',
      hsnCode: variant.hsn || '7113',
      subtotal: baseRate * quantity,
      cgst: (baseRate * quantity * 0.03) / 2,
      sgst: (baseRate * quantity * 0.03) / 2,
      igst: 0,
      utgst: 0,
      total: (baseRate * quantity) * 1.03,
      roundOff: 0
    };

    addToCart(itemData);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md w-[95%] glass-card p-6 border-none rounded-3xl">
        <DialogHeader className="pb-4">
          <DialogTitle className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-accent/20 text-accent">
              <Gem className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-black uppercase text-muted-foreground leading-none">Select Variant</div>
              <div className="text-lg font-black uppercase tracking-tight">{product.name}</div>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {product.variants.map((v) => (
            <div key={v.id} className="space-y-3">
              <div className="flex items-center gap-2 px-1">
                {v.type === 'weight' ? <Weight className="h-3 w-3 text-accent" /> : <Package className="h-3 w-3 text-blue-400" />}
                <span className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">
                  {v.type === 'weight' ? `${v.metal} ${v.purity}` : 'Fixed Price'}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                {v.type === 'weight' ? (
                  <>
                    {[1, 2, 5, 10].map((w) => (
                      <Button 
                        key={w} 
                        variant="outline" 
                        className="h-14 flex flex-col items-center justify-center gap-0.5 border-white/10 bg-white/5 active:bg-accent active:text-black transition-all"
                        onClick={() => handleSelect(v, w)}
                      >
                        <span className="text-lg font-black">{w}g</span>
                        <span className="text-[8px] font-bold uppercase opacity-50">Add to Cart</span>
                      </Button>
                    ))}
                  </>
                ) : (
                  <>
                    {[1100, 2000, v.price || 0].filter(Boolean).map((p) => (
                      <Button 
                        key={p} 
                        variant="outline" 
                        className="h-14 flex flex-col items-center justify-center gap-0.5 border-white/10 bg-white/5 active:bg-accent active:text-black transition-all"
                        onClick={() => handleSelect(v, p)}
                      >
                        <span className="text-lg font-black">₹{p.toLocaleString()}</span>
                        <span className="text-[8px] font-bold uppercase opacity-50">Fixed Rate</span>
                      </Button>
                    ))}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        <Button variant="ghost" className="w-full mt-4 text-xs font-bold uppercase tracking-widest" onClick={onClose}>
          Cancel
        </Button>
      </DialogContent>
    </Dialog>
  );
}