"use client";

import { useState } from 'react';
import { useAppContext } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, Trash2, ArrowRight, Package, Calculator as CalcIcon } from 'lucide-react';
import { ItemCalculatorPopup } from '@/components/billing/ItemCalculatorPopup';
import Link from 'next/link';

const inventory = {
  Gold: ['Ring', 'Chain', 'Necklace', 'Bangles', 'Bracelet', 'Pendant'],
  Silver: ['Ankle Bracelet', 'Ring', 'Chain', 'Coin', 'Spoon', 'Idol'],
  Artificial: ['Tops', 'Necklace Set', 'Ring', 'Bangles'],
  Others: ['Repair', 'Polishing', 'Custom Order'],
};

export default function BillingPage() {
  const { cart, removeFromCart, clearCart } = useAppContext();
  const [selectedCategory, setSelectedCategory] = useState<keyof typeof inventory>('Gold');
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);

  const handleItemSelect = (item: string) => {
    setSelectedItem(item);
    setIsCalculatorOpen(true);
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="space-y-6 pb-24">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">Billing</h1>
          <p className="text-xs text-muted-foreground">Select items & calculate</p>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase font-bold text-muted-foreground">Total Bill</div>
          <div className="text-xl font-black text-highlight">₹{Math.round(totalAmount).toLocaleString()}</div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm uppercase font-bold text-muted-foreground">Category Selection</h2>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(inventory) as Array<keyof typeof inventory>).map((cat) => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? 'default' : 'secondary'}
              className={selectedCategory === cat ? 'bg-primary' : 'glass-card'}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm uppercase font-bold text-muted-foreground">Available Items</h2>
        <div className="grid grid-cols-2 gap-3">
          {inventory[selectedCategory].map((item) => (
            <Card 
              key={item} 
              className="glass-card active:scale-95 transition-transform cursor-pointer"
              onClick={() => handleItemSelect(item)}
            >
              <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-2">
                <div className="p-3 rounded-full bg-primary/10">
                  <Package className="h-5 w-5 text-accent" />
                </div>
                <span className="font-bold text-sm">{item}</span>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {cart.length > 0 && (
        <div className="pt-6 border-t border-border/50">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm uppercase font-bold text-muted-foreground flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" /> Current Cart
            </h2>
            <Button variant="ghost" size="sm" onClick={clearCart} className="text-red-400 text-xs">
              Clear All
            </Button>
          </div>
          
          <div className="space-y-3">
            {cart.map((item) => (
              <Card key={item.id} className="glass-card">
                <CardContent className="p-4 flex justify-between items-center">
                  <div className="space-y-1">
                    <div className="font-bold flex items-center gap-2">
                      {item.name}
                      <Badge variant="outline" className="text-[8px] uppercase">{item.category}</Badge>
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {item.quantity}{item.unit === 'grams' ? 'g' : ' pcs'} @ ₹{item.baseRate}/unit
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-sm font-bold">₹{Math.round(item.total).toLocaleString()}</div>
                      <div className="text-[8px] text-muted-foreground uppercase">Inc. GST</div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.id)} className="h-8 w-8 text-muted-foreground">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {cart.length > 0 && (
        <div className="fixed bottom-20 left-4 right-4 z-40">
          <Link href="/billing/checkout">
            <Button className="w-full h-14 rounded-full bg-highlight text-black hover:bg-highlight/90 shadow-2xl shadow-highlight/20 text-lg font-black tracking-tight flex items-center justify-between px-8">
              <span>PROCEED TO PAYMENT</span>
              <div className="flex items-center gap-2">
                <span>₹{Math.round(totalAmount).toLocaleString()}</span>
                <ArrowRight className="h-5 w-5" />
              </div>
            </Button>
          </Link>
        </div>
      )}

      {selectedItem && (
        <ItemCalculatorPopup
          isOpen={isCalculatorOpen}
          onClose={() => {
            setIsCalculatorOpen(false);
            setSelectedItem(null);
          }}
          selectedCategory={selectedCategory}
          selectedItem={selectedItem}
        />
      )}
    </div>
  );
}
