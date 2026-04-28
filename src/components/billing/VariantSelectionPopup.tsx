
"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useAppContext, Product, CartItem, Category } from '@/lib/store/app-context';
import { Gem, Weight, Package, ChevronRight } from 'lucide-react';
import { calculateJewelryPrice } from '@/lib/jewelry-math';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
};

export function VariantSelectionPopup({ isOpen, onClose, product }: Props) {
  const { rates, addToCart, categories } = useAppContext();

  const handleSelect = () => {
    const cat = categories.find(c => c.id === product.categoryId);
    const metalKey = cat?.rateSource as 'gold' | 'silver';
    const baseRate = metalKey && product.purity ? rates[metalKey][product.purity] : (cat?.customRate || 0);

    const calc = calculateJewelryPrice({
      variantType: product.variantType,
      baseRate,
      weight: product.weight,
      price: product.price,
      purity: product.purity,
      discount: product.discount,
      gst: product.gst
    });

    const item: CartItem = {
      id: Math.random().toString(36).substr(2, 9),
      productId: product.id,
      name: `${product.subcategory} ${product.purity || ''}`.trim(),
      category: cat?.name || 'Misc',
      subcategory: product.subcategory,
      purity: product.purity,
      quantity: 1,
      unit: product.variantType === 'weight' ? 'grams' : 'pieces',
      baseRate,
      discount: product.discount,
      gst: product.gst,
      hsnCode: product.hsn,
      subtotal: calc.afterDiscount,
      total: calc.finalTotal,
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
              <div className="text-xs font-black uppercase text-muted-foreground leading-none">Add Item to Cart</div>
              <div className="text-lg font-black uppercase tracking-tight">{product.subcategory} {product.purity || ''}</div>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-4 bg-white/5 rounded-2xl border border-white/10 flex justify-between items-center">
            <div>
              <span className="text-[10px] uppercase font-black text-muted-foreground block">Specification</span>
              <span className="text-sm font-bold">{product.variantType === 'weight' ? `${product.weight}g` : `Fixed Price`}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-black text-muted-foreground block">GST</span>
              <span className="text-sm font-bold">{product.gst}%</span>
            </div>
          </div>

          <Button className="w-full h-14 bg-accent text-black font-black uppercase tracking-widest text-xs" onClick={handleSelect}>
            ADD TO ACTIVE CART <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
