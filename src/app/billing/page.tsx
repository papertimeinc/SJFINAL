
"use client";

import { useState, useMemo, useCallback, useEffect } from 'react';
import { useAppContext, Product, CartItem } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, ChevronLeft, ChevronRight, Package, ShoppingCart, Plus, Search, Eraser, Edit3 } from 'lucide-react';
import { VariantSelectionPopup } from '@/components/billing/VariantSelectionPopup';
import { QuickAddProductPopup } from '@/components/billing/QuickAddProductPopup';
import { AlterItemPopup } from '@/components/billing/AlterItemPopup';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';

export default function CartUpdationPage() {
  const router = useRouter();
  const { cart, removeFromCart, categories, products, clearCart, addToCart, updateCartItem } = useAppContext();
  
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);
  const [isVariantPopupOpen, setIsVariantPopupOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (categories.length > 0 && !selectedCategoryId) {
      setSelectedCategoryId(categories[0].id);
    }
  }, [categories, selectedCategoryId]);

  const handleProductClick = useCallback((product: Product) => {
    setSelectedProduct(product);
    setIsVariantPopupOpen(true);
  }, []);

  const handleQuickAddComplete = useCallback((item: CartItem) => {
    addToCart(item);
  }, [addToCart]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.categoryId === selectedCategoryId && 
      (p.subcategory || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, selectedCategoryId, searchTerm]);

  const totals = useMemo(() => {
    return cart.reduce((acc, item) => ({
      amount: acc.amount + item.total,
      gst: acc.gst + (item.cgst + item.sgst),
      discount: acc.discount + (item.baseRate * item.quantity - (item.subtotal - (item.valueAdditionType === 'percent' ? (item.subtotal / (1 + item.valueAddition/100) * (item.valueAddition/100)) : (item.valueAddition * item.quantity))))
    }), { amount: 0, gst: 0, discount: 0 });
    // Note: Discount calculation above is simplified for the ticker
  }, [cart]);

  return (
    <div className="fixed inset-0 bg-background flex flex-col overflow-hidden">
      <div className="h-[45%] flex flex-col border-b border-border bg-card/20 overflow-hidden">
        <header className="px-4 py-2 border-b border-border bg-card flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4 text-primary" />
            <h1 className="text-[10px] font-black uppercase tracking-widest">Active Cart</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-[10px] font-bold text-muted-foreground uppercase leading-none">Net Total</div>
              <div className="text-lg font-black text-highlight">₹{Math.round(totals.amount).toLocaleString()}</div>
            </div>
            <div className="text-[10px] font-black uppercase text-muted-foreground/50 tracking-widest border-l border-border/50 pl-3">
              Step 1 of 3
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="bg-muted/50 sticky top-0 z-20">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-3 text-[10px] font-black uppercase">Item</TableHead>
                <TableHead className="px-3 text-[10px] font-black uppercase text-center">Qty</TableHead>
                <TableHead className="px-3 text-[10px] font-black uppercase text-right">Disc/GST</TableHead>
                <TableHead className="px-3 text-[10px] font-black uppercase text-right">Total</TableHead>
                <TableHead className="w-8"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cart.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-xs text-muted-foreground italic">
                    Cart is empty. Tap products below.
                  </TableCell>
                </TableRow>
              ) : (
                cart.map((item) => (
                  <TableRow 
                    key={item.id} 
                    className="group hover:bg-white/5 active:bg-white/10 cursor-pointer"
                    onClick={() => setEditingItem(item)}
                  >
                    <TableCell className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <Edit3 className="h-3 w-3 text-accent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div>
                          <div className="font-black text-xs uppercase truncate max-w-[80px]">{item.name}</div>
                          <div className="text-[8px] text-muted-foreground font-bold truncate max-w-[80px]">HSN: {item.hsnCode}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-3 py-3 text-center text-xs font-mono">
                      {item.quantity}{item.unit === 'grams' ? 'g' : 'p'}
                    </TableCell>
                    <TableCell className="px-3 py-3 text-right">
                      <div className="text-[9px] text-red-400 font-mono">D: ₹{Math.round(item.discount1 + item.discount2)}</div>
                      <div className="text-[9px] text-green-400 font-mono">T: ₹{Math.round(item.cgst + item.sgst)}</div>
                    </TableCell>
                    <TableCell className="px-3 py-3 text-right font-black text-accent text-xs">
                      ₹{Math.round(item.total).toLocaleString()}
                    </TableCell>
                    <TableCell className="px-1 py-3">
                      <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); removeFromCart(item.id); }} className="h-8 w-8 text-destructive/40 hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="h-14 bg-zinc-900 border-b border-border flex items-center px-2 gap-2 overflow-x-auto no-scrollbar shrink-0">
        <Button variant="outline" size="sm" onClick={() => clearCart()} className="h-9 px-3 gap-1.5 text-[10px] font-black border-red-500/20 text-red-400">
          <Eraser className="h-3.5 w-3.5" /> CLEAR
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => setIsQuickAddOpen(true)} 
          className="h-9 px-3 gap-1.5 text-[10px] font-black border-accent/20 text-accent"
        >
          <Plus className="h-3.5 w-3.5" /> QUICK ADD
        </Button>
        <div className="relative flex-1 min-w-[120px]">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
          <Input 
            placeholder="Search..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-9 pl-8 text-xs bg-secondary/20 border-none"
          />
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-[30%] border-r border-border bg-zinc-900/50 flex flex-col overflow-y-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategoryId(cat.id)}
              className={cn(
                "py-5 px-3 text-[10px] font-black uppercase tracking-widest text-left border-b border-border/30 transition-all",
                selectedCategoryId === cat.id 
                  ? "bg-primary text-white shadow-lg" 
                  : "bg-transparent text-muted-foreground active:bg-white/5"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex-1 p-2 grid grid-cols-2 gap-2 overflow-y-auto content-start bg-background/50">
          {filteredProducts.length === 0 ? (
            <div className="col-span-2 text-center py-10 text-[10px] text-muted-foreground uppercase font-black italic">
              No items in this category
            </div>
          ) : (
            filteredProducts.map((prod) => (
              <Button
                key={prod.id}
                variant="outline"
                className="h-20 flex flex-col gap-1.5 glass-card border-white/5 hover:border-accent/40 active:scale-95 transition-all"
                onClick={() => handleProductClick(prod)}
              >
                <div className="flex justify-start w-full px-1">
                  <Package className="h-3.5 w-3.5 text-accent" />
                </div>
                <span className="text-[10px] font-black uppercase text-center leading-tight line-clamp-2">{prod.subcategory}</span>
                {prod.purity && (
                  <span className="text-[8px] font-bold text-muted-foreground">{prod.purity}</span>
                )}
              </Button>
            ))
          )}
        </div>
      </div>

      <footer className="h-20 bg-card border-t border-border flex items-center px-4 gap-3 z-50 shrink-0 safe-bottom">
        <Button variant="outline" className="flex-1 h-12 text-xs font-bold uppercase" onClick={() => router.push('/')}>
          <ChevronLeft className="mr-2 h-4 w-4" /> HOME
        </Button>
        <Button 
          className="flex-[2] h-12 bg-highlight text-black hover:bg-highlight/90 font-black text-xs uppercase shadow-lg shadow-highlight/20"
          onClick={() => router.push('/billing/checkout')}
          disabled={cart.length === 0}
        >
          STEP 2: CHECKOUT <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </footer>

      {selectedProduct && (
        <VariantSelectionPopup
          isOpen={isVariantPopupOpen}
          onClose={() => {
            setIsVariantPopupOpen(false);
            setSelectedProduct(null);
          }}
          product={selectedProduct}
        />
      )}

      {editingItem && (
        <AlterItemPopup 
          item={editingItem} 
          onClose={() => setEditingItem(null)} 
          onSave={() => setEditingItem(null)}
          setEditingItem={setEditingItem}
        />
      )}

      <QuickAddProductPopup 
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        onAddAndEdit={handleQuickAddComplete}
      />
    </div>
  );
}
