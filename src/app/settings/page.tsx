
"use client";

import { useState, useMemo } from 'react';
import { useAppContext, Product, Category, ProductVariant, ProductVariantType } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Trash2, Edit3, Package, Layers, Save, X, Zap, ListPlus } from 'lucide-react';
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
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold text-highlight tracking-tight">Inventory Registry</h1>
        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Master Product Control Panel</p>
      </header>

      <Tabs defaultValue="products" className="w-full">
        <TabsList className="grid w-full grid-cols-2 glass-card h-12 p-1">
          <TabsTrigger value="products" className="data-[state=active]:bg-primary data-[state=active]:text-white">Products & Items</TabsTrigger>
          <TabsTrigger value="categories" className="data-[state=active]:bg-primary data-[state=active]:text-white">Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="categories" className="space-y-4 pt-4">
          <Card className="glass-card border-none">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] uppercase font-black text-muted-foreground">Manage Grouping</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input 
                  placeholder="New Category Name" 
                  value={newCatName} 
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="bg-secondary/20 border-none h-11"
                />
                <Button onClick={handleAddCategory} className="bg-accent text-accent-foreground h-11">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-2">
                {categories.map(cat => (
                  <div key={cat.id} className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5">
                    <span className="font-bold text-sm">{cat.name}</span>
                    <Button variant="ghost" size="icon" onClick={() => deleteCategory(cat.id)} className="text-destructive h-8 w-8 hover:bg-destructive/10">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products" className="space-y-4 pt-4">
          <div className="flex justify-between items-center px-1">
            <h2 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Product Ledger</h2>
            <Button size="sm" onClick={() => setIsAddingProduct(true)} className="bg-highlight text-black hover:bg-highlight/90 font-black h-9 px-4">
              <Plus className="h-4 w-4 mr-1.5" /> ADD NEW ITEM
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {products.map(prod => (
              <Card key={prod.id} className="glass-card border-none overflow-hidden hover:bg-white/[0.03] transition-colors">
                <div className="bg-primary/10 px-4 py-2 flex justify-between items-center border-b border-white/5">
                  <span className="text-[9px] font-black uppercase text-accent tracking-widest">
                    {categories.find(c => c.id === prod.categoryId)?.name || 'Misc'}
                  </span>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => setEditingProduct(prod)} className="h-7 w-7 text-muted-foreground hover:text-white">
                      <Edit3 className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteProduct(prod.id)} className="h-7 w-7 text-destructive/50 hover:text-destructive hover:bg-destructive/10">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <CardContent className="p-4 flex justify-between items-end">
                  <div className="space-y-2">
                    <h3 className="font-black text-lg leading-tight uppercase">{prod.name}</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {prod.variants.map((v, i) => (
                        <span key={i} className="text-[8px] bg-white/5 px-2 py-0.5 rounded-full border border-white/10 text-muted-foreground font-bold uppercase">
                          {v.type === 'weight' ? `${v.purity}` : 'Fixed'}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none">Stock</div>
                    <div className="text-2xl font-black text-highlight">{prod.stock}</div>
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
    variants: [{ id: Math.random().toString(36).substr(2, 5), type: 'weight', metal: 'gold', purity: 'k22', makingCharge: 0, makingChargeType: 'fixed', gst: 3, hsn: '7113' }]
  });

  const [bulkInput, setBulkInput] = useState('');
  const [bulkType, setBulkType] = useState<ProductVariantType>('weight');

  const addVariant = () => {
    setFormData({
      ...formData,
      variants: [...formData.variants, { id: Math.random().toString(36).substr(2, 5), type: 'weight', metal: 'gold', purity: 'k22', gst: 3, hsn: '7113' }]
    });
  };

  const handleBulkAdd = () => {
    const rawValues = bulkInput.split(',').map(v => v.trim()).filter(v => v !== '');
    if (rawValues.length === 0) return;

    const newVariants: ProductVariant[] = rawValues.map(val => ({
      id: Math.random().toString(36).substr(2, 5),
      type: bulkType,
      price: bulkType === 'piece' ? parseFloat(val) : undefined,
      metal: bulkType === 'weight' ? 'gold' : undefined,
      purity: bulkType === 'weight' ? 'k22' : undefined,
      gst: 3,
      hsn: '7113'
    }));

    setFormData({
      ...formData,
      variants: [...formData.variants, ...newVariants]
    });
    setBulkInput('');
    toast({ title: "Variants Generated", description: `Added ${newVariants.length} new options.` });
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
      <Card className="w-full max-w-lg glass-card border-none rounded-t-[2.5rem] sm:rounded-3xl flex flex-col h-[92dvh] sm:h-auto sm:max-h-[85dvh] shadow-2xl relative border-t border-white/10">
        <header className="p-6 border-b border-white/5 flex justify-between items-center shrink-0">
          <div>
            <h2 className="text-xl font-black uppercase tracking-tight text-highlight">
              {product ? 'Edit Entry' : 'New Inventory'}
            </h2>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Master Product File</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-white/10 h-10 w-10">
            <X className="h-6 w-6" />
          </Button>
        </header>

        <ScrollArea className="flex-1 min-h-0">
          <div className="p-6 space-y-8">
            {/* Core Details */}
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Category</Label>
                  <Select value={formData.categoryId} onValueChange={(v) => setFormData({...formData, categoryId: v})}>
                    <SelectTrigger className="bg-secondary/40 h-12 border-none ring-offset-background focus:ring-1 focus:ring-highlight/50 text-sm">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent className="z-[110]">
                      {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Opening Stock</Label>
                  <Input 
                    type="number" 
                    value={formData.stock || 0} 
                    onChange={(e) => setFormData({...formData, stock: parseInt(e.target.value) || 0})}
                    className="bg-secondary/40 h-12 border-none font-mono text-lg text-highlight"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Product Title</Label>
                <Input 
                  value={formData.name || ''} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g. Traditional Wedding Ring"
                  className="bg-secondary/40 h-14 border-none text-xl font-black placeholder:opacity-20 uppercase"
                />
              </div>
            </div>

            <Separator className="bg-white/5" />

            {/* Bulk Generator - High Efficiency Logic */}
            <div className="p-4 bg-highlight/5 rounded-2xl border border-highlight/20 space-y-4">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-highlight" />
                <h3 className="text-[10px] uppercase font-black tracking-widest text-highlight">Quick Variant Generator</h3>
              </div>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Select value={bulkType} onValueChange={(v: any) => setBulkType(v)}>
                    <SelectTrigger className="w-32 bg-black/20 border-none h-10 text-[10px] font-black uppercase">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="z-[110]">
                      <SelectItem value="weight">BY WEIGHT</SelectItem>
                      <SelectItem value="piece">BY PIECE</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input 
                    placeholder={bulkType === 'weight' ? "Weights (e.g. 1, 2, 5)" : "Prices (e.g. 1100, 2000)"} 
                    value={bulkInput}
                    onChange={(e) => setBulkInput(e.target.value)}
                    className="flex-1 bg-black/20 border-none h-10 font-mono text-xs"
                  />
                  <Button onClick={handleBulkAdd} size="sm" className="bg-highlight text-black hover:bg-highlight/80 font-black h-10">
                    <ListPlus className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-[9px] text-muted-foreground italic px-1">Comma separated values generate individual billable items instantly.</p>
              </div>
            </div>

            {/* Manual Variant List */}
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-[10px] uppercase font-black tracking-widest text-accent flex items-center gap-2">
                  <Layers className="h-3 w-3" /> Configured Variants ({formData.variants.length})
                </h3>
                <Button variant="outline" size="sm" onClick={addVariant} className="h-8 text-[9px] font-black uppercase tracking-widest border-accent/30 text-accent hover:bg-accent/10">
                  <Plus className="h-3 w-3 mr-1.5" /> MANUAL ADD
                </Button>
              </div>

              <div className="space-y-4">
                {formData.variants.map((variant, idx) => (
                  <div key={variant.id} className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-4 relative group">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Variant Entry #{idx + 1}</span>
                      <Button variant="ghost" size="icon" onClick={() => removeVariant(variant.id)} className="h-7 w-7 text-destructive/50 hover:text-destructive hover:bg-destructive/10 rounded-full">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label className="text-[9px] uppercase font-bold text-muted-foreground">Type</Label>
                        <Select value={variant.type} onValueChange={(v: ProductVariantType) => updateVariant(variant.id, {type: v})}>
                          <SelectTrigger className="h-9 text-xs bg-background/50 border-none">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="z-[110]">
                            <SelectItem value="weight">By Weight</SelectItem>
                            <SelectItem value="piece">By Piece</SelectItem>
                            <SelectItem value="custom">Custom</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[9px] uppercase font-bold text-muted-foreground">HSN Code</Label>
                        <Input value={variant.hsn || ''} onChange={(e) => updateVariant(variant.id, {hsn: e.target.value})} className="h-9 text-xs bg-background/50 border-none font-mono" />
                      </div>
                    </div>

                    {variant.type === 'weight' && (
                      <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-1 duration-200">
                        <div className="space-y-1.5">
                          <Label className="text-[9px] uppercase font-bold text-muted-foreground">Metal</Label>
                          <Select value={variant.metal} onValueChange={(v: 'gold'|'silver') => updateVariant(variant.id, {metal: v})}>
                            <SelectTrigger className="h-9 text-xs bg-background/50 border-none">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="z-[110]">
                              <SelectItem value="gold">Gold</SelectItem>
                              <SelectItem value="silver">Silver</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-[9px] uppercase font-bold text-muted-foreground">Purity Grade</Label>
                          <Input value={variant.purity || ''} onChange={(e) => updateVariant(variant.id, {purity: e.target.value})} className="h-9 text-xs bg-background/50 border-none font-bold" placeholder="k22 / p999" />
                        </div>
                      </div>
                    )}

                    {variant.type === 'piece' && (
                      <div className="space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-200">
                        <Label className="text-[9px] uppercase font-bold text-muted-foreground">Fixed Value (₹)</Label>
                        <Input 
                          type="number" 
                          value={variant.price || ''} 
                          onChange={(e) => updateVariant(variant.id, {price: parseFloat(e.target.value) || 0})} 
                          className="h-10 text-lg font-black bg-background/50 border-none text-highlight text-right" 
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>

        <footer className="p-6 border-t border-white/5 flex gap-4 shrink-0 safe-bottom bg-card/80 backdrop-blur-xl">
          <Button variant="outline" className="flex-1 font-bold h-12 uppercase tracking-widest text-[10px]" onClick={onClose}>
            Discard
          </Button>
          <Button className="flex-[2] bg-highlight text-black hover:bg-highlight/90 font-black h-12 uppercase tracking-widest text-xs shadow-lg shadow-highlight/20" onClick={() => onSave(formData)}>
            <Save className="h-4 w-4 mr-2" /> COMMIT INVENTORY
          </Button>
        </footer>
      </Card>
    </div>
  );
}
