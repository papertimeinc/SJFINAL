
"use client";

import { useState, useMemo } from 'react';
import { useAppContext, Product, Category, ProductVariant, ProductVariantType } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Trash2, Edit3, Package, Layers, Save, X, Zap, ListPlus, ShieldCheck, Tag, FileText, ChevronRight } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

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
    subcategory: product.subcategory || '',
    isActive: product.isActive,
    notes: product.notes || '',
    stock: product.stock,
    variants: product.variants
  } : {
    name: '',
    categoryId: categories[0]?.id || '',
    subcategory: '',
    isActive: true,
    notes: '',
    stock: 0,
    variants: []
  });

  const [bulkInput, setBulkInput] = useState('');
  const [bulkType, setBulkType] = useState<ProductVariantType>('weight');
  const [globalGst, setGlobalGst] = useState('3');
  const [globalHsn, setGlobalHsn] = useState('7113');
  const [globalD1, setGlobalD1] = useState('0');
  const [globalD2, setGlobalD2] = useState('0');

  const handleBulkAdd = () => {
    const rawValues = bulkInput.split(',').map(v => v.trim()).filter(v => v !== '');
    if (rawValues.length === 0) return;

    const newVariants: ProductVariant[] = rawValues.map(val => ({
      id: Math.random().toString(36).substr(2, 5),
      type: bulkType,
      price: bulkType === 'piece' ? parseFloat(val) : undefined,
      metal: bulkType === 'weight' ? (formData.categoryId === 'c2' ? 'silver' : 'gold') : undefined,
      purity: bulkType === 'weight' ? (formData.categoryId === 'c2' ? 'p999' : 'k22') : undefined,
      gst: parseFloat(globalGst),
      hsn: globalHsn,
      defaultDiscount1: parseFloat(globalD1),
      defaultDiscount2: parseFloat(globalD2)
    }));

    setFormData({
      ...formData,
      variants: [...formData.variants, ...newVariants]
    });
    setBulkInput('');
    toast({ title: "Variants Generated", description: `Added ${newVariants.length} new billable options.` });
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
      <Card className="w-full max-w-xl glass-card border-none rounded-t-[2.5rem] sm:rounded-3xl flex flex-col h-[94dvh] sm:h-auto sm:max-h-[90dvh] shadow-2xl relative border-t border-white/10">
        <header className="p-6 border-b border-white/5 flex justify-between items-center shrink-0">
          <div>
            <h2 className="text-xl font-black uppercase tracking-tight text-highlight">
              {product ? 'Modify Record' : 'Create Product'}
            </h2>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Subhash Jewellers ERP</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-white/10 h-10 w-10">
            <X className="h-6 w-6" />
          </Button>
        </header>

        <ScrollArea className="flex-1 min-h-0">
          <div className="p-6 space-y-8 pb-10">
            
            {/* 1. Basic Information */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Tag className="h-4 w-4 text-accent" />
                <h3 className="text-[10px] uppercase font-black tracking-widest text-accent">1. Basic Information</h3>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Product Title *</Label>
                  <Input 
                    value={formData.name || ''} 
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g. Traditional Bridal Set"
                    className="bg-secondary/40 h-14 border-none text-xl font-black placeholder:opacity-20 uppercase"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Category</Label>
                    <Select value={formData.categoryId} onValueChange={(v) => setFormData({...formData, categoryId: v})}>
                      <SelectTrigger className="bg-secondary/40 h-12 border-none text-sm">
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent className="z-[110]">
                        {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Subcategory</Label>
                    <Input 
                      value={formData.subcategory || ''} 
                      onChange={(e) => setFormData({...formData, subcategory: e.target.value})}
                      placeholder="e.g. Necklace"
                      className="bg-secondary/40 h-12 border-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                  <div className="space-y-0.5">
                    <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Inventory Status</Label>
                    <p className="text-[10px] text-muted-foreground">Enable to make available in billing</p>
                  </div>
                  <Switch 
                    checked={formData.isActive}
                    onCheckedChange={(v) => setFormData({...formData, isActive: v})}
                  />
                </div>
              </div>
            </section>

            <Separator className="bg-white/5" />

            {/* 2. Product Type & Variant Definition */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-4 w-4 text-highlight" />
                <h3 className="text-[10px] uppercase font-black tracking-widest text-highlight">2. Variant Definition</h3>
              </div>

              <div className="p-4 bg-highlight/5 rounded-2xl border border-highlight/20 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-[9px] uppercase font-bold text-muted-foreground">Selection Type</Label>
                    <Select value={bulkType} onValueChange={(v: any) => setBulkType(v)}>
                      <SelectTrigger className="bg-black/20 border-none h-10 text-[10px] font-black uppercase">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="z-[110]">
                        <SelectItem value="weight">By Weight (g)</SelectItem>
                        <SelectItem value="piece">By Piece (₹)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[9px] uppercase font-bold text-muted-foreground">Add Options (Comma List)</Label>
                    <div className="flex gap-2">
                      <Input 
                        placeholder={bulkType === 'weight' ? "e.g. 1, 2, 5" : "e.g. 1100, 2000"} 
                        value={bulkInput}
                        onChange={(e) => setBulkInput(e.target.value)}
                        className="flex-1 bg-black/20 border-none h-10 font-mono text-xs"
                      />
                      <Button onClick={handleBulkAdd} size="sm" className="bg-highlight text-black hover:bg-highlight/80 font-black h-10">
                        <ListPlus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* List of Configured Variants */}
              <div className="space-y-3">
                {formData.variants.map((variant, idx) => (
                  <div key={variant.id} className="p-3 bg-white/5 rounded-xl border border-white/5 flex justify-between items-center group">
                    <div className="flex items-center gap-4">
                      <div className="h-8 w-8 rounded bg-zinc-800 flex items-center justify-center">
                        {variant.type === 'weight' ? <Zap className="h-4 w-4 text-accent" /> : <Package className="h-4 w-4 text-blue-400" />}
                      </div>
                      <div>
                        <div className="text-[10px] font-black uppercase text-muted-foreground">Variant #{idx + 1}</div>
                        <div className="text-xs font-bold">
                          {variant.type === 'weight' ? `${variant.purity} Gold / Silver` : `Fixed ₹${variant.price}`}
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => removeVariant(variant.id)} className="h-8 w-8 text-destructive/40 hover:text-destructive hover:bg-destructive/10">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </section>

            <Separator className="bg-white/5" />

            {/* 3. Tax & Pricing Defaults */}
            <section className="grid grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <ShieldCheck className="h-4 w-4 text-blue-400" />
                  <h3 className="text-[10px] uppercase font-black tracking-widest text-blue-400">3. Tax Config</h3>
                </div>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-[9px] uppercase font-bold text-muted-foreground">GST Percentage</Label>
                    <Select value={globalGst} onValueChange={setGlobalGst}>
                      <SelectTrigger className="h-10 text-xs bg-secondary/20 border-none">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="z-[110]">
                        <SelectItem value="3">3% (Jewelry)</SelectItem>
                        <SelectItem value="1.5">1.5%</SelectItem>
                        <SelectItem value="5">5%</SelectItem>
                        <SelectItem value="12">12%</SelectItem>
                        <SelectItem value="18">18%</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[9px] uppercase font-bold text-muted-foreground">HSN Code</Label>
                    <Input value={globalHsn} onChange={(e) => setGlobalHsn(e.target.value)} className="h-10 text-xs bg-secondary/20 border-none font-mono" />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Tag className="h-4 w-4 text-green-400" />
                  <h3 className="text-[10px] uppercase font-black tracking-widest text-green-400">4. Default Discounts</h3>
                </div>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-[9px] uppercase font-bold text-muted-foreground">Level 1 (%)</Label>
                    <Input type="number" value={globalD1} onChange={(e) => setGlobalD1(e.target.value)} className="h-10 text-xs bg-secondary/20 border-none font-mono" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[9px] uppercase font-bold text-muted-foreground">Level 2 (%)</Label>
                    <Input type="number" value={globalD2} onChange={(e) => setGlobalD2(e.target.value)} className="h-10 text-xs bg-secondary/20 border-none font-mono" />
                  </div>
                </div>
              </div>
            </section>

            <Separator className="bg-white/5" />

            {/* 5. Additional Settings */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <h3 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">5. Additional Settings</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-[9px] uppercase font-bold text-muted-foreground">Opening Stock</Label>
                  <Input 
                    type="number" 
                    value={formData.stock || 0} 
                    onChange={(e) => setFormData({...formData, stock: parseInt(e.target.value) || 0})}
                    className="bg-secondary/20 h-10 border-none font-mono text-highlight"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[9px] uppercase font-bold text-muted-foreground">Internal Notes</Label>
                <Textarea 
                  value={formData.notes || ''} 
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="e.g. Handle with care, unique antique finish"
                  className="bg-secondary/20 border-none text-xs min-h-[60px]"
                />
              </div>
            </section>
          </div>
        </ScrollArea>

        <footer className="p-6 border-t border-white/5 flex gap-4 shrink-0 safe-bottom bg-card/80 backdrop-blur-xl">
          <Button variant="outline" className="flex-1 font-bold h-12 uppercase tracking-widest text-[10px]" onClick={onClose}>
            Discard
          </Button>
          <Button 
            className="flex-[2] bg-highlight text-black hover:bg-highlight/90 font-black h-12 uppercase tracking-widest text-xs shadow-lg shadow-highlight/20" 
            onClick={() => {
              if (!formData.name) {
                toast({ variant: "destructive", title: "Missing Name", description: "Product Title is required." });
                return;
              }
              if (formData.variants.length === 0) {
                toast({ variant: "destructive", title: "No Variants", description: "Define at least one weight or price option." });
                return;
              }
              onSave(formData);
            }}
          >
            <Save className="h-4 w-4 mr-2" /> COMMIT INVENTORY
          </Button>
        </footer>
      </Card>
    </div>
  );
}
