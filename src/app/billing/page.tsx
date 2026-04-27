
"use client";

import { useState } from 'react';
import { useAppContext, Product } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, ChevronLeft, ChevronRight, Package, ShoppingCart } from 'lucide-react';
import { ItemCalculatorPopup } from '@/components/billing/ItemCalculatorPopup';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

export default function CartUpdationPage() {
  const router = useRouter();
  const { cart, removeFromCart, categories, products } = useAppContext();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(categories[0]?.id || '');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);

  const handleProductSelect = (product: Product) => {
    setSelectedProduct(product);
    setIsCalculatorOpen(true);
  };

  const filteredProducts = products.filter(p => p.categoryId === selectedCategoryId);
  const totalAmount = cart.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="fixed inset-0 bg-background flex flex-col overflow-hidden safe-bottom">
      {/* Top Section: Cart Table */}
      <div className="flex-1 min-h-0 flex flex-col border-b border-border bg-card/20">
        <div className="px-4 py-2 flex justify-between items-center border-b border-border/50 bg-card">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4 text-accent" />
            <span className="text-xs font-black uppercase tracking-tighter">POS Terminal</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-bold text-muted-foreground uppercase mr-2">Total:</span>
            <span className="text-lg font-black text-highlight">₹{Math.round(totalAmount).toLocaleString()}</span>
          </div>
        </div>
        
        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="bg-muted/50 sticky top-0 z-10">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-8 px-2 text-[10px] font-black uppercase">SN</TableHead>
                <TableHead className="px-2 text-[10px] font-black uppercase">Item</TableHead>
                <TableHead className="px-2 text-[10px] font-black uppercase text-center">Qty</TableHead>
                <TableHead className="px-2 text-[10px] font-black uppercase text-right">Rate</TableHead>
                <TableHead className="px-2 text-[10px] font-black uppercase text-right">GST</TableHead>
                <TableHead className="px-2 text-[10px] font-black uppercase text-right">Amount</TableHead>
                <TableHead className="w-8 px-2"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cart.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-xs text-muted-foreground italic">
                    Cart is empty - select items below
                  </TableCell>
                </TableRow>
              ) : (
                cart.map((item, index) => (
                  <TableRow key={item.id} className="text-xs border-b border-border/30">
                    <TableCell className="px-2 py-3 font-mono text-muted-foreground">{index + 1}</TableCell>
                    <TableCell className="px-2 py-3 font-bold truncate max-w-[80px]">{item.name}</TableCell>
                    <TableCell className="px-2 py-3 text-center">{item.quantity}{item.unit === 'grams' ? 'g' : 'p'}</TableCell>
                    <TableCell className="px-2 py-3 text-right font-mono">₹{item.baseRate.toLocaleString()}</TableCell>
                    <TableCell className="px-2 py-3 text-right font-mono text-[10px]">₹{Math.round(item.cgst + item.sgst).toLocaleString()}</TableCell>
                    <TableCell className="px-2 py-3 text-right font-bold text-accent">₹{Math.round(item.total).toLocaleString()}</TableCell>
                    <TableCell className="px-2 py-3 text-right">
                      <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.id)} className="h-6 w-6 text-destructive">
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Middle Section: Selection Panel */}
      <div className="h-[40%] flex overflow-hidden border-t border-border/50">
        {/* Left: Categories (35%) */}
        <div className="w-[35%] border-r border-border bg-zinc-900/50 flex flex-col overflow-y-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategoryId(cat.id)}
              className={cn(
                "py-4 px-3 text-[10px] font-black uppercase tracking-wider text-left border-b border-border/30 transition-colors",
                selectedCategoryId === cat.id 
                  ? "bg-primary text-white" 
                  : "bg-transparent text-muted-foreground active:bg-white/5"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Right: Products (65%) */}
        <div className="flex-1 p-2 grid grid-cols-2 gap-2 overflow-y-auto content-start bg-background/50">
          {filteredProducts.map((prod) => (
            <Button
              key={prod.id}
              variant="outline"
              className={cn(
                "h-14 flex flex-col gap-1 glass-card border-border/50 hover:border-accent/50",
                prod.stock <= 0 && "opacity-50 grayscale pointer-events-none"
              )}
              onClick={() => handleProductSelect(prod)}
            >
              <div className="flex justify-between w-full px-1">
                <Package className="h-3 w-3 text-accent" />
                <span className="text-[7px] font-black text-muted-foreground">S:{prod.stock}</span>
              </div>
              <span className="text-[10px] font-bold uppercase truncate w-full text-center">{prod.name}</span>
            </Button>
          ))}
        </div>
      </div>

      {/* Footer Nav */}
      <footer className="h-16 bg-card border-t border-border flex items-center px-4 gap-3 z-50 shrink-0">
        <Button variant="outline" className="flex-1 h-11 text-xs font-bold" onClick={() => router.push('/')}>
          <ChevronLeft className="mr-2 h-4 w-4" /> DASHBOARD
        </Button>
        <Button 
          className="flex-1 h-11 bg-highlight text-black hover:bg-highlight/90 font-black text-xs"
          onClick={() => router.push('/billing/details')}
          disabled={cart.length === 0}
        >
          NEXT <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </footer>

      {selectedProduct && (
        <ItemCalculatorPopup
          isOpen={isCalculatorOpen}
          onClose={() => {
            setIsCalculatorOpen(false);
            setSelectedProduct(null);
          }}
          product={selectedProduct}
        />
      )}
    </div>
  );
}
