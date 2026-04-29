"use client";

import { useState, useMemo, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppContext, CartItem } from '@/lib/store/app-context';
import { Plus, X, Save, Zap } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { calculateJewelryItem } from '@/lib/jewelry-math';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onAddAndEdit: (item: CartItem) => void;
};

export function QuickAddProductPopup({ isOpen, onClose, onAddAndEdit }: Props) {
  const { categories, addProduct, rates } = useAppContext();
  
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [type, setType] = useState<'weight' | 'piece'>('weight');
  const [variantInputs, setVariantInputs] = useState(type === 'weight' ? '1.0' : '1000');
  const [hsn, setHsn] = useState('7113');
  const [gst, setGst] = useState('3');
  const [purity, setPurity] = useState('');

  const selectedCategory = useMemo(() => categories.find(c => c.id === categoryId), [categories, categoryId]);
  const isMetal = selectedCategory?.rateSource === 'gold' || selectedCategory?.rateSource === 'silver';

  useEffect(() => {
    if (selectedCategory?.rateSource === 'gold') setPurity('22K');
    else if (selectedCategory?.rateSource === 'silver') setPurity('999');
    else setPurity('');
  }, [selectedCategory]);

  const handleSave = () => {
    if (!name.trim()) {
      toast({ variant: "destructive", title: "Error", description: "Product name is required." });
      return;
    }

    const val = parseFloat(variantInputs.trim());
    if (isNaN(val)) {
      toast({ variant: "destructive", title: "Error", description: "Invalid weight/price value." });
      return;
    }

    if (type === 'weight' && isMetal && !purity) {
      toast({ variant: "destructive", title: "Error", description: "Purity is required for Gold/Silver." });
      return;
    }

    let baseRate = 0;
    
    if (type === 'piece') {
      baseRate = val;
    } else {
      if (selectedCategory?.rateSource === 'gold') {
        baseRate = rates.gold[purity as keyof typeof rates.gold] || 0;
      } else if (selectedCategory?.rateSource === 'silver') {
        baseRate = rates.silver[purity as keyof typeof rates.silver] || 0;
      } else {
        baseRate = selectedCategory?.customRate || 0;
      }
    }

    const productId = addProduct({
      categoryId,
      subcategory: name,
      variants: [{ id: Math.random().toString(36).substr(2, 9), type, weight: type === 'weight' ? val : undefined, price: type === 'piece' ? val : undefined }],
      gst: parseFloat(gst),
      hsn: hsn,
      discount: { type: 'percent', value: 0 },
      purity: (type === 'weight' && isMetal) ? purity : undefined
    });

    const res = calculateJewelryItem({
      baseRate,
      quantity: type === 'weight' ? val : 1,
      discount1: 0,
      discount1Type: 'percent',
      discount2: 0,
      discount2Type: 'percent',
      valueAddition: 0,
      roundOff: 0,
      gstType: 'Local'
    });

    const cartItem: CartItem = {
      id: Math.random().toString(36).substr(2, 9),
      productId,
      name: `${name} ${(type === 'weight' && purity) ? purity : ''}`.trim(),
      category: selectedCategory?.name || 'Misc',
      subcategory: name,
      quantity: type === 'weight' ? val : 1,
      unit: type === 'weight' ? 'grams' : 'pieces',
      baseRate,
      discount1: 0,
      discount1Type: 'percent',
      discount2: 0,
      discount2Type: 'percent',
      valueAddition: 0,
      gstType: 'Local',
      gst: parseFloat(gst),
      hsnCode: hsn,
      subtotal: res.subAfterVA,
      cgst: res.cgst,
      sgst: res.sgst,
      igst: 0,
      utgst: 0,
      total: res.finalTotal,
      roundOff: 0,
      purity: (type === 'weight' && isMetal) ? purity : undefined
    };

    toast({ title: "Product Created", description: `${name} added to Registry & Cart.` });
    onAddAndEdit(cartItem);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md w-[95%] glass-card p-0 overflow-hidden border-none rounded-2xl h-[85dvh] flex flex-col">
        <header className="p-5 bg-highlight/10 border-b border-highlight/20 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-highlight" />
            <DialogTitle className="text-sm font-black uppercase tracking-tight">Quick Add Product</DialogTitle>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 rounded-full">
            <X className="h-4 w-4" />
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <div className="space-y-1.5">
            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Item Subcategory Name *</Label>
            <Input 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ring, Chain, Earrings"
              className="bg-secondary/20 border-none font-bold h-12"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger className="bg-secondary/20 border-none h-10 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {type === 'weight' && isMetal && (
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Purity Selection</Label>
                <Select value={purity} onValueChange={setPurity}>
                  <SelectTrigger className="bg-secondary/20 border-none h-10 text-xs">
                    <SelectValue placeholder="Select Purity" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedCategory?.rateSource === 'gold' ? (
                      <>
                        <SelectItem value="24K">24K (Pure)</SelectItem>
                        <SelectItem value="22K">22K (Standard)</SelectItem>
                        <SelectItem value="18K">18K (Ornament)</SelectItem>
                      </>
                    ) : (
                      <>
                        <SelectItem value="999">999 Fine</SelectItem>
                        <SelectItem value="925">925 Sterling</SelectItem>
                        <SelectItem value="800">800 Local</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Pricing Basis</Label>
              <Select value={type} onValueChange={(v: any) => setType(v)}>
                <SelectTrigger className="bg-secondary/20 border-none h-10 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weight">By Weight (Grams)</SelectItem>
                  <SelectItem value="piece">By Fixed Piece</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">
                {type === 'weight' ? 'Weight (Grams)' : 'Fixed Price (₹)'}
              </Label>
              <Input 
                value={variantInputs}
                onChange={(e) => setVariantInputs(e.target.value)}
                className="bg-secondary/20 border-none font-mono text-sm h-10"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">GST %</Label>
              <Input 
                type="number"
                value={gst}
                onChange={(e) => setGst(e.target.value)}
                className="bg-secondary/20 border-none h-10 font-mono text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">HSN Code</Label>
              <Input 
                value={hsn}
                onChange={(e) => setHsn(e.target.value)}
                className="bg-secondary/20 border-none h-10 font-mono text-xs"
              />
            </div>
          </div>
        </div>

        <footer className="p-5 bg-card border-t border-border flex gap-3 shrink-0 safe-bottom">
          <Button variant="outline" onClick={onClose} className="flex-1 font-bold text-[10px] h-12">CANCEL</Button>
          <Button 
            onClick={handleSave}
            className="flex-[2] bg-highlight text-black font-black hover:bg-highlight/90 text-[10px] uppercase tracking-widest shadow-lg shadow-highlight/20 h-12"
          >
            <Save className="h-4 w-4 mr-2" /> SAVE & ADD TO CART
          </Button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
