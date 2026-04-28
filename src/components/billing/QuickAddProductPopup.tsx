
"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppContext, Product, ProductVariant, CartItem } from '@/lib/store/app-context';
import { Plus, X, Save, Zap, ShoppingBag } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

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
  const [variantInputs, setVariantInputs] = useState(type === 'weight' ? '1, 2, 5, 10' : '1100, 2000');
  const [hsn, setHsn] = useState('7113');
  const [gst, setGst] = useState('3');

  const handleSave = () => {
    if (!name.trim()) {
      toast({ variant: "destructive", title: "Error", description: "Product name is required." });
      return;
    }

    const rawValues = variantInputs.split(',').map(v => parseFloat(v.trim())).filter(v => !isNaN(v));
    if (rawValues.length === 0) {
      toast({ variant: "destructive", title: "Error", description: "At least one variant value is required." });
      return;
    }

    const variants: ProductVariant[] = rawValues.map((val) => {
      const variant: any = {
        id: Math.random().toString(36).substr(2, 5),
        type: type,
        gst: parseFloat(gst),
        hsn: hsn
      };

      if (type === 'piece') {
        variant.price = val;
      } else {
        variant.metal = categoryId === 'c2' ? 'silver' : 'gold';
        variant.purity = categoryId === 'c2' ? 'p999' : 'k22';
      }
      
      return variant as ProductVariant;
    });

    const productData = {
      name,
      categoryId,
      stock: 999,
      variants,
      isActive: true,
      subcategory: '',
      notes: ''
    };

    const productId = addProduct(productData);

    const categoryName = categories.find(c => c.id === categoryId)?.name || 'Misc';
    const firstVariant = variants[0];
    
    let baseRate = 0;
    let quantity = 1;

    if (firstVariant.type === 'weight') {
      const metal = firstVariant.metal || 'gold';
      const purity = firstVariant.purity || 'k22';
      baseRate = (rates[metal] as any)[purity] || 0;
      quantity = rawValues[0];
    } else {
      baseRate = firstVariant.price || 0;
      quantity = 1;
    }

    const cartItem: CartItem = {
      id: Math.random().toString(36).substr(2, 9),
      productId,
      name,
      category: categoryName,
      quantity,
      unit: type === 'weight' ? 'grams' : 'pieces',
      baseRate,
      discount1: 0,
      discount2: 0,
      valueAddition: 0,
      gstType: 'Local',
      hsnCode: hsn,
      subtotal: baseRate * quantity,
      cgst: (baseRate * quantity * 0.03) / 2,
      sgst: (baseRate * quantity * 0.03) / 2,
      igst: 0,
      utgst: 0,
      total: (baseRate * quantity) * 1.03,
      roundOff: 0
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
            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Product Name *</Label>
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
              {type === 'weight' ? 'Weight Options (g, comma separated)' : 'Price Options (₹, comma separated)'}
            </Label>
            <Input 
              value={variantInputs}
              onChange={(e) => setVariantInputs(e.target.value)}
              className="bg-secondary/20 border-none font-mono text-sm h-12"
              placeholder="e.g. 1, 2, 5"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">GST %</Label>
              <Select value={gst} onValueChange={setGst}>
                <SelectTrigger className="bg-secondary/20 border-none h-10 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3% (Jewelry)</SelectItem>
                  <SelectItem value="5">5%</SelectItem>
                  <SelectItem value="12">12%</SelectItem>
                  <SelectItem value="18">18%</SelectItem>
                </SelectContent>
              </Select>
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
