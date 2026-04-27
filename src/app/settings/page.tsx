
"use client";

import { useState } from 'react';
import { useAppContext, Product, Category, ProductVariant, ProductVariantType } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Trash2, Edit3, Package, Layers, Info, Save, X } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

export default function AdminInventoryPage() {
  const { categories, addCategory, deleteCategory, products, addProduct, updateProduct, deleteProduct } = useAppContext();
  const [newCatName, setNewCatName] = useState('');

  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const handleAddCategory = () => {
    if (!newCatName) return;
    addCategory(newCatName);
    setNewCatName('');
    toast({ title: "Category Added", description: `Added ${newCatName} to inventory.` });
  };

  return (
    <div className="space-y-6 pb-20">
      <header>
        <h1 className="text-3xl font-bold text-highlight">Inventory Management</h1>
        <p className="text-xs text-muted-foreground uppercase font-black tracking-widest">Admin Control Panel</p>
      </header>

      <Tabs defaultValue="products" className="w-full">
        <TabsList className="grid w-full grid-cols-2 glass-card">
          <TabsTrigger value="products">Products & Items</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="categories" className="space-y-4 pt-4">
          <Card className="glass-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm uppercase font-black">Manage Categories</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input 
                  placeholder="New Category Name" 
                  value={newCatName} 
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="bg-secondary/20"
                />
                <Button onClick={handleAddCategory} className="bg-accent text-accent-foreground">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-2">
                {categories.map(cat => (
                  <div key={cat.id} className="flex justify-between items-center p-3 bg-secondary/10 rounded-lg border border-border/30">
                    <span className="font-bold">{cat.name}</span>
                    <Button variant="ghost" size="icon" onClick={() => deleteCategory(cat.id)} className="text-destructive h-8 w-8">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products" className="space-y-4 pt-4">
          <div className="flex justify-between items-center">
            <h2 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Product Ledger</h2>
            <Button size="sm" onClick={() => setIsAddingProduct(true)} className="bg-highlight text-black hover:bg-highlight/90 font-black">
              <Plus className="h-4 w-4 mr-1" /> NEW PRODUCT
            </Button>
          </div>

          <div className="space-y-3">
            {products.map(prod => (
              <Card key={prod.id} className="glass-card border-none overflow-hidden">
                <div className="bg-primary/20 px-4 py-2 flex justify-between items-center border-b border-border/30">
                  <span className="text-[10px] font-black uppercase text-accent">
                    {categories.find(c => c.id === prod.categoryId)?.name || 'Misc'}
                  </span>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => setEditingProduct(prod)} className="h-6 w-6">
                      <Edit3 className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteProduct(prod.id)} className="h-6 w-6 text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <CardContent className="p-4 flex justify-between items-end">
                  <div>
                    <h3 className="font-black text-lg">{prod.name}</h3>
                    <div className="flex gap-2 mt-1">
                      {prod.variants.map((v, i) => (
                        <span key={i} className="text-[8px] bg-white/5 px-1.5 py-0.5 rounded border border-white/10 text-muted-foreground uppercase">
                          {v.type}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-bold text-muted-foreground uppercase">Stock</div>
                    <div className="text-xl font-black text-highlight">{prod.stock}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {(isAddingProduct || editingProduct) && (
        <ProductFormModal 
          product={editingProduct} 
          categories={categories}
          onClose={() => {
            setIsAddingProduct(false);
            setEditingProduct(null);
          }}
          onSave={(data) => {
            if (editingProduct) updateProduct(editingProduct.id, data);
            else addProduct(data);
            setIsAddingProduct(false);
            setEditingProduct(null);
          }}
        />
      )}
    </div>
  );
}

function ProductFormModal({ product, categories, onClose, onSave }: { 
  product: Product | null, 
  categories: Category[], 
  onClose: () => void, 
  onSave: (data: Omit<Product, 'id'>) => void 
}) {
  const [formData, setFormData] = useState<Omit<Product, 'id'>>(product ? {
    name: product.name,
    categoryId: product.categoryId,
    stock: product.stock,
    variants: product.variants
  } : {
    name: '',
    categoryId: categories[0]?.id || '',
    stock: 0,
    variants: [{ id: 'v-init', type: 'weight', metal: 'gold', purity: 'k22', makingCharge: 0, makingChargeType: 'fixed', gst: 3, hsn: '7113' }]
  });

  const addVariant = () => {
    setFormData({
      ...formData,
      variants: [...formData.variants, { id: Math.random().toString(36).substr(2, 5), type: 'custom', gst: 3, hsn: '7113' }]
    });
  };

  const removeVariant = (id: string) => {
    setFormData({ ...formData, variants: formData.variants.filter(v => v.id !== id) });
  };

  const updateVariant = (id: string, updates: Partial<ProductVariant>) => {
    setFormData({
      ...formData,
      variants: formData.variants.map(v => v.id === id ? { ...v, ...updates } : v)
    });
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-hidden">
      <Card className="w-full max-w-lg glass-card border-none rounded-t-[2rem] sm:rounded-2xl flex flex-col h-[90dvh] sm:h-auto sm:max-h-[85dvh] shadow-2xl relative">
        <header className="p-6 border-b border-border/50 flex justify-between items-center shrink-0">
          <div>
            <h2 className="text-xl font-black uppercase tracking-tight text-highlight">
              {product ? 'Edit Product' : 'New Product'}
            </h2>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Inventory Entry</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-white/10 h-10 w-10">
            <X className="h-6 w-6" />
          </Button>
        </header>

        <ScrollArea className="flex-1 min-h-0">
          <div className="p-6 space-y-8">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Category</Label>
                <Select value={formData.categoryId} onValueChange={(v) => setFormData({...formData, categoryId: v})}>
                  <SelectTrigger className="bg-secondary/40 h-12 border-none ring-offset-background focus:ring-1 focus:ring-highlight/50">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent className="z-[110]">
                    {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Opening Stock</Label>
                <Input 
                  type="number" 
                  value={formData.stock || 0} 
                  onChange={(e) => setFormData({...formData, stock: parseInt(e.target.value) || 0})}
                  className="bg-secondary/40 h-12 border-none font-mono text-lg"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Product Title</Label>
              <Input 
                value={formData.name || ''} 
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="e.g. Traditional Wedding Ring"
                className="bg-secondary/40 h-14 border-none text-xl font-black placeholder:opacity-20"
              />
            </div>

            <Separator className="bg-border/30" />

            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-[10px] uppercase font-black tracking-widest text-accent flex items-center gap-2">
                  <Layers className="h-3 w-3" /> Pricing Variants
                </h3>
                <Button variant="outline" size="sm" onClick={addVariant} className="h-8 text-[9px] font-black uppercase tracking-widest border-accent/30 text-accent hover:bg-accent/10">
                  <Plus className="h-3 w-3 mr-1" /> Add Variant
                </Button>
              </div>

              <div className="space-y-6">
                {formData.variants.map((variant, idx) => (
                  <div key={variant.id} className="p-5 bg-white/[0.03] rounded-2xl border border-white/5 space-y-5 relative group">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Variant #{idx + 1}</span>
                      <Button variant="ghost" size="icon" onClick={() => removeVariant(variant.id)} className="h-8 w-8 text-destructive/50 hover:text-destructive hover:bg-destructive/10 rounded-full">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[9px] uppercase font-bold text-muted-foreground">Billing Type</Label>
                        <Select value={variant.type} onValueChange={(v: ProductVariantType) => updateVariant(variant.id, {type: v})}>
                          <SelectTrigger className="h-10 text-xs bg-background/50 border-none">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="z-[110]">
                            <SelectItem value="weight">By Weight (Gold/Silver)</SelectItem>
                            <SelectItem value="piece">By Piece (Fixed)</SelectItem>
                            <SelectItem value="custom">Custom Calc</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[9px] uppercase font-bold text-muted-foreground">HSN Code</Label>
                        <Input value={variant.hsn || ''} onChange={(e) => updateVariant(variant.id, {hsn: e.target.value})} className="h-10 text-xs bg-background/50 border-none font-mono" />
                      </div>
                    </div>

                    {variant.type === 'weight' && (
                      <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-1">
                        <div className="space-y-2">
                          <Label className="text-[9px] uppercase font-bold text-muted-foreground">Metal Type</Label>
                          <Select value={variant.metal} onValueChange={(v: 'gold'|'silver') => updateVariant(variant.id, {metal: v})}>
                            <SelectTrigger className="h-10 text-xs bg-background/50 border-none">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="z-[110]">
                              <SelectItem value="gold">Gold</SelectItem>
                              <SelectItem value="silver">Silver</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[9px] uppercase font-bold text-muted-foreground">Purity Grade</Label>
                          <Input value={variant.purity || ''} onChange={(e) => updateVariant(variant.id, {purity: e.target.value})} className="h-10 text-xs bg-background/50 border-none font-bold" placeholder="k22 / p999" />
                        </div>
                      </div>
                    )}

                    {variant.type === 'piece' && (
                      <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
                        <Label className="text-[9px] uppercase font-bold text-muted-foreground">Fixed Unit Price (₹)</Label>
                        <Input 
                          type="number" 
                          value={variant.price || ''} 
                          onChange={(e) => updateVariant(variant.id, {price: parseFloat(e.target.value) || 0})} 
                          className="h-12 text-lg font-black bg-background/50 border-none text-highlight" 
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>

        <footer className="p-6 border-t border-border/50 flex gap-4 shrink-0 safe-bottom bg-card/50 backdrop-blur-md">
          <Button variant="outline" className="flex-1 font-bold h-12 uppercase tracking-widest text-xs" onClick={onClose}>
            Discard
          </Button>
          <Button className="flex-[2] bg-highlight text-black hover:bg-highlight/90 font-black h-12 uppercase tracking-widest text-xs shadow-lg shadow-highlight/20" onClick={() => onSave(formData)}>
            <Save className="h-4 w-4 mr-2" /> Save Product
          </Button>
        </footer>
      </Card>
    </div>
  );
}
