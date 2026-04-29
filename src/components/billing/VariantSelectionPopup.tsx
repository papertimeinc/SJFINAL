"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useAppContext, Product, CartItem, ProductVariant } from '@/lib/store/app-context';
import { Gem, ChevronRight, Weight, Package } from 'lucide-react';
import { calculateJewelryItem } from '@/lib/jewelry-math';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
};

export function VariantSelectionPopup({ isOpen, onClose, product }: Props) {
  const { rates, addToCart, categories } = useAppContext();

  const handleSelect = (variant: ProductVariant) => {
    const cat = categories.find(c => c.id === product.categoryId);
    
    let baseRate = 0;

    if (variant.type === 'piece') {
      baseRate = variant.price || 0;
    } else {
      if (cat?.rateSource === 'gold' && product.purity) {
        baseRate = rates.gold[product.purity as keyof typeof rates.gold] || 0;
      } else if (cat?.rateSource === 'silver' && product.purity) {
        baseRate = rates.silver[product.purity as keyof typeof rates.silver] || 0;
      } else {
        baseRate = cat?.customRate || 0;
      }
    }

    const res = calculateJewelryItem({
      baseRate,
      quantity: variant.type === 'weight' ? (variant.weight || 1) : 1,
      discount1: product.discount?.type === 'percent' ? product.discount.value : 0,
      discount1Type: product.discount?.type || 'percent',
      discount2: 0,
      discount2Type: 'percent',
      valueAddition: 0,
      roundOff: 0,
      gstType: 'Local'
    });

    const item: CartItem = {
      id: Math.random().toString(36).substr(2, 9),
      productId: product.id,
      name: `${product.subcategory} ${product.purity || ''}`.trim(),
      category: cat?.name || 'Misc',
      subcategory: product.subcategory,
      purity: product.purity,
      quantity: variant.type === 'weight' ? (variant.weight || 1) : 1,
      unit: variant.type === 'weight' ? 'grams' : 'pieces',
      baseRate,
      discount1: product.discount?.type === 'percent' ? product.discount.value : 0,
      discount1Type: product.discount?.type || 'percent',
      discount2: 0,
      discount2Type: 'percent',
      valueAddition: 0,
      gstType: 'Local',
      gst: product.gst || 3,
      hsnCode: product.hsn,
      subtotal: res.subAfterVA,
      cgst: res.cgst,
      sgst: res.sgst,
      igst: 0,
      utgst: 0,
      total: res.finalTotal,
      roundOff: 0
    };

    addToCart(item);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md w-[95%] glass-card p-6 rounded-3xl border-none">
        <DialogHeader className="pb-4">
          <DialogTitle className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-accent/20 text-accent"><Gem className="h-5 w-5" /></div>
            <div>
              <div className="text-xs font-black uppercase text-muted-foreground leading-none">Select Weight/Piece</div>
              <div className="text-lg font-black uppercase tracking-tight">{product.subcategory} {product.purity || ''}</div>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <p className="text-[10px] uppercase font-black text-muted-foreground px-1">Available Variants</p>
          <div className="grid grid-cols-1 gap-2">
            {product.variants.map((v) => (
              <Button
                key={v.id}
                variant="outline"
                className="h-16 flex justify-between items-center glass-card border-white/5 hover:border-accent/40 active:scale-95 transition-all px-4"
                onClick={() => handleSelect(v)}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-white/5">
                    {v.type === 'weight' ? <Weight className="h-4 w-4" /> : <Package className="h-4 w-4" />}
                  </div>
                  <div className="text-left">
                    <span className="text-sm font-black uppercase">
                      {v.type === 'weight' ? `${v.weight}g` : `Fixed Piece`}
                    </span>
                    <div className="text-[8px] text-muted-foreground font-bold uppercase">
                      {v.type === 'weight' ? 'Live Weight Rate' : `Price: ₹${v.price}`}
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-accent" />
              </Button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
