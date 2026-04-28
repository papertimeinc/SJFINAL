
"use client";

import { useState, useMemo, useCallback, useEffect } from 'react';
import { useAppContext, Product, CartItem } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, ChevronLeft, ChevronRight, Package, ShoppingCart, Plus, Search, Eraser } from 'lucide-react';
import { VariantSelectionPopup } from '@/components/billing/VariantSelectionPopup';
import { AlterItemPopup } from '@/components/billing/AlterItemPopup';
import { QuickAddProductPopup } from '@/components/billing/QuickAddProductPopup';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';

export default function CartUpdationPage() {
  const router = useRouter();
  const { cart, removeFromCart, categories, products, clearCart, addToCart } = useAppContext();
  
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isVariantPopupOpen, setIsVariantPopupOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Ensure a category is selected once categories load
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
    setEditingItem(item);
  }, [addToCart]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.categoryId === selectedCategoryId && 
      (p.subcategory || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, selectedCategoryId, searchTerm]);

  const totalAmount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.total, 0);
  }, [cart]);

  return (
    <div className="fixed inset-0 bg-background flex flex-col overflow-hidden">
      {/* Top: Cart Section (Fixed 40%) */}
      <div className="h-[40%] flex flex-col border-b border-border bg-card/20 overflow-hidden">
        <header className="px-4 py-2 border-b border-border bg-card flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4 text-primary" />
            <h1 className="text-[10px] font-black uppercase tracking-widest">Active Cart</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-[10px] font-bold text-muted-foreground uppercase leading-none">Net Total</div>
              <div className="text-lg font-black text-highlight">₹{Math.round(totalAmount).toLocaleString()}</div>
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
                <TableHead className="px-3 text-[10px] font-black uppercase text-right">Rate</TableHead>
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
                    <TableCell className="px-3 py-4">
                      <div className="font-black text-xs uppercase truncate max-w-[100px]">{item.name}</div>
                      <div className="text-[8px] text-muted-foreground font-bold">{item.category}</div>
                    </TableCell>
                    <TableCell className="px-3 py-4 text-center text-xs font-mono">
                      {item.quantity}{item.unit === 'grams' ? 'g' : 'p'}
                    </TableCell>
                    <TableCell className="px-3 py-4 text-right font-mono text-xs">₹{item.baseRate.toLocaleString()}</TableCell>
                    <TableCell className="px-3 py-4 text-right font-black text-accent text-xs">₹{Math.round(item.total).toLocaleString()}</TableCell>
                    <TableCell className="px-1 py-4" onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.id)} className="h-8 w-8 text-destructive/40 hover:text-destructive">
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

      {/* Middle: Actions Bar (Fixed 56px) */}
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

      {/* Bottom: Inventory Selection (Remaining %) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Categories */}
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

        {/* Right: Products Grid */}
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

      {/* Footer Nav */}
      <footer className="h-20 bg-card border-t border-border flex items-center px-4 gap-3 z-50 shrink-0 safe-bottom">
        <Button variant="outline" className="flex-1 h-12 text-xs font-bold uppercase" onClick={() => router.push('/')}>
          <ChevronLeft className="mr-2 h-4 w-4" /> HOME
        </Button>
        <Button 
          className="flex-[2] h-12 bg-highlight text-black hover:bg-highlight/90 font-black text-xs uppercase shadow-lg shadow-highlight/20"
          onClick={() => router.push('/billing/checkout')}
          disabled={cart.length === 0}
        >
          STEP 2: PAYMENT <ChevronRight className="ml-2 h-4 w-4" />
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
          setEditingItem={(item) => setEditingItem(item)}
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
