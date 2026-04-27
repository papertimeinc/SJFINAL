
"use client";

import { useState } from 'react';
import { useAppContext, Product, Category, ProductVariant, ProductVariantType } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Trash2, Edit3, Package, Layers, Info, Save } from 'lucide-react';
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
                      <Trash2 className="h-3 w-3" />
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
  const [formData, setFormData] = useState<Omit<Product, 'id'>>(product || {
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
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <Card className="w-full max-w-lg glass-card border-none rounded-t-2xl sm:rounded-2xl flex flex-col max-h-[90vh]">
        <header className="p-4 border-b border-border/50 flex justify-between items-center">
          <h2 className="text-lg font-black uppercase tracking-tight">{product ? 'Edit Product' : 'Add New Product'}</h2>
          <Button variant="ghost" size="icon" onClick={onClose}><Trash2 className="h-4 w-4" /></Button>
        </header>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Category</Label>
                <Select value={formData.categoryId} onValueChange={(v) => setFormData({...formData, categoryId: v})}>
                  <SelectTrigger className="bg-secondary/20 h-10 border-none">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Initial Stock</Label>
                <Input 
                  type="number" 
                  value={formData.stock || 0} 
                  onChange={(e) => setFormData({...formData, stock: parseInt(e.target.value) || 0})}
                  className="bg-secondary/20 h-10 border-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Product Name</Label>
              <Input 
                value={formData.name || ''} 
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="e.g. Traditional Wedding Ring"
                className="bg-secondary/20 h-12 border-none text-lg font-bold"
              />
            </div>

            <Separator className="bg-border/30" />

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-[10px] uppercase font-black tracking-widest text-accent">Pricing Variants</h3>
                <Button variant="outline" size="sm" onClick={addVariant} className="h-7 text-[8px] font-black">
                  ADD VARIANT
                </Button>
              </div>

              <div className="space-y-4">
                {formData.variants.map((variant, idx) => (
                  <div key={variant.id} className="p-4 bg-secondary/10 rounded-xl border border-border/20 space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-muted-foreground">#V{idx + 1}</span>
                      <Button variant="ghost" size="icon" onClick={() => removeVariant(variant.id)} className="h-6 w-6 text-destructive">
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-[8px] uppercase font-bold text-muted-foreground">Type</Label>
                        <Select value={variant.type} onValueChange={(v: ProductVariantType) => updateVariant(variant.id, {type: v})}>
                          <SelectTrigger className="h-8 text-xs bg-background/50">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="weight">By Weight</SelectItem>
                            <SelectItem value="piece">By Piece</SelectItem>
                            <SelectItem value="custom">Custom</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[8px] uppercase font-bold text-muted-foreground">HSN Code</Label>
                        <Input value={variant.hsn || ''} onChange={(e) => updateVariant(variant.id, {hsn: e.target.value})} className="h-8 text-xs bg-background/50" />
                      </div>
                    </div>

                    {variant.type === 'weight' && (
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label className="text-[8px] uppercase font-bold text-muted-foreground">Metal</Label>
                          <Select value={variant.metal} onValueChange={(v: 'gold'|'silver') => updateVariant(variant.id, {metal: v})}>
                            <SelectTrigger className="h-8 text-xs bg-background/50">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="gold">Gold</SelectItem>
                              <SelectItem value="silver">Silver</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[8px] uppercase font-bold text-muted-foreground">Purity</Label>
                          <Input value={variant.purity || ''} onChange={(e) => updateVariant(variant.id, {purity: e.target.value})} className="h-8 text-xs bg-background/50" placeholder="k22 / p999" />
                        </div>
                      </div>
                    )}

                    {variant.type === 'piece' && (
                      <div className="space-y-1">
                        <Label className="text-[8px] uppercase font-bold text-muted-foreground">Fixed Price (₹)</Label>
                        <Input type="number" value={variant.price || ''} onChange={(e) => updateVariant(variant.id, {price: parseFloat(e.target.value) || 0})} className="h-8 text-xs bg-background/50" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>

        <footer className="p-4 border-t border-border/50 flex gap-3">
          <Button variant="outline" className="flex-1 font-bold" onClick={onClose}>DISCARD</Button>
          <Button className="flex-[2] bg-highlight text-black hover:bg-highlight/90 font-black" onClick={() => onSave(formData)}>
            <Save className="h-4 w-4 mr-2" /> SAVE CHANGES
          </Button>
        </footer>
      </Card>
    </div>
  );
}
