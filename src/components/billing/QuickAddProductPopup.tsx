
"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppContext, Product, CartItem } from '@/lib/store/app-context';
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
  const [purity, setPurity] = useState('22K');

  const handleSave = () => {
    if (!name.trim()) {
      toast({ variant: "destructive", title: "Error", description: "Product name is required." });
      return;
    }

    const val = parseFloat(variantInputs.split(',')[0].trim());
    if (isNaN(val)) {
      toast({ variant: "destructive", title: "Error", description: "Invalid weight/price value." });
      return;
    }

    const cat = categories.find(c => c.id === categoryId);
    const metalKey = cat?.rateSource as 'gold' | 'silver';
    const baseRate = (metalKey && purity) ? (rates[metalKey]?.[purity] || 0) : (cat?.customRate || 0);

    const productId = addProduct({
      categoryId,
      subcategory: name,
      variants: [{ id: 'q1', type, weight: type === 'weight' ? val : undefined, price: type === 'piece' ? val : undefined }],
      gst: parseFloat(gst),
      hsn: hsn,
      discount: { type: 'percent', value: 0 },
      purity: (metalKey) ? purity : undefined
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
      name: `${name} ${purity || ''}`.trim(),
      category: cat?.name || 'Misc',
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
      purity: (metalKey) ? purity : undefined
    };

    toast({ title: "Product Created", description: `${name} saved and added to cart.` });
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
            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Subcategory Name *</Label>
            <Input 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Traditional Jhumka"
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
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Pricing Type</Label>
              <Select value={type} onValueChange={(v: any) => setType(v)}>
                <SelectTrigger className="bg-secondary/20 border-none h-10 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weight">By Weight</SelectItem>
                  <SelectItem value="piece">By Piece</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[10px] uppercase font-bold text-muted-foreground">
              {type === 'weight' ? 'Weight (grams)' : 'Fixed Price (₹)'}
            </Label>
            <Input 
              value={variantInputs}
              onChange={(e) => setVariantInputs(e.target.value)}
              className="bg-secondary/20 border-none font-mono text-sm h-12"
            />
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
            <Save className="h-4 w-4 mr-2" /> SAVE & ADD
          </Button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
