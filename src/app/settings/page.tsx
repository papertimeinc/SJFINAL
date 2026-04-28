
"use client";

import { useState, useMemo } from 'react';
import { useAppContext, Product, Category, RateSource, PURITY_MAP } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Trash2, Edit3, Package, Layers, Save, X, Zap, ListPlus, ShieldCheck, Tag, FileText, ChevronRight } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';

export default function AdminInventoryPage() {
  const { categories, addCategory, deleteCategory, products, addProduct, updateProduct, deleteProduct } = useAppContext();
  
  const [newCatName, setNewCatName] = useState('');
  const [rateSource, setRateSource] = useState<RateSource>('custom');
  const [customRate, setCustomRate] = useState<number>(0);

  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const handleAddCategory = () => {
    if (!newCatName) return;
    addCategory({
      name: newCatName,
      type: 'custom',
      rateSource,
      customRate: rateSource === 'custom' ? customRate : undefined
    });
    setNewCatName('');
    setCustomRate(0);
    toast({ title: "Category Created", description: `Added ${newCatName} to registry.` });
  };

  return (
    <div className="space-y-6 pb-20">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold text-highlight tracking-tight">Inventory registry</h1>
        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Master Product Control Panel</p>
      </header>

      <Tabs defaultValue="products" className="w-full">
        <TabsList className="grid w-full grid-cols-2 glass-card h-12 p-1">
          <TabsTrigger value="products">Items Registry</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="categories" className="space-y-4 pt-4">
          <Card className="glass-card border-none">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] uppercase font-black text-muted-foreground">Manage Grouping</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground">Name</Label>
                    <Input value={newCatName} onChange={(e) => setNewCatName(e.target.value)} className="bg-secondary/20 border-none" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground">Rate Source</Label>
                    <Select value={rateSource} onValueChange={(v: any) => setRateSource(v)}>
                      <SelectTrigger className="bg-secondary/20 border-none">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gold">Gold</SelectItem>
                        <SelectItem value="silver">Silver</SelectItem>
                        <SelectItem value="custom">Custom (Fixed)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {rateSource === 'custom' && (
                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground">Custom Rate (₹)</Label>
                    <Input type="number" value={customRate || ''} onChange={(e) => setCustomRate(parseFloat(e.target.value) || 0)} className="bg-secondary/20 border-none" />
                  </div>
                )}
                <Button onClick={handleAddCategory} className="w-full bg-accent text-accent-foreground font-black uppercase tracking-widest">
                  <Plus className="h-4 w-4 mr-2" /> ADD CATEGORY
                </Button>
              </div>

              <div className="space-y-2">
                {categories.map(cat => (
                  <div key={cat.id} className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5">
                    <div>
                      <span className="font-bold text-sm block">{cat.name}</span>
                      <span className="text-[8px] uppercase font-black text-muted-foreground">Source: {cat.rateSource} {cat.type === 'system' && '(System)'}</span>
                    </div>
                    {cat.type === 'custom' && (
                      <Button variant="ghost" size="icon" onClick={() => deleteCategory(cat.id)} className="text-destructive h-8 w-8 hover:bg-destructive/10">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products" className="space-y-4 pt-4">
          <div className="flex justify-between items-center px-1">
            <h2 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Active Catalog</h2>
            <Button size="sm" onClick={() => setIsAddingProduct(true)} className="bg-highlight text-black hover:bg-highlight/90 font-black h-9">
              <Plus className="h-4 w-4 mr-1.5" /> ADD NEW ITEM
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {products.map(prod => {
              const cat = categories.find(c => c.id === prod.categoryId);
              return (
                <Card key={prod.id} className="glass-card border-none overflow-hidden">
                  <div className="bg-primary/10 px-4 py-2 flex justify-between items-center border-b border-white/5">
                    <span className="text-[9px] font-black uppercase text-accent tracking-widest">
                      {cat?.name} {prod.purity ? `• ${prod.purity}` : ''}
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
                  <CardContent className="p-4">
                    <h3 className="font-black text-lg uppercase leading-tight">{prod.subcategory}</h3>
                    <div className="flex gap-4 mt-2 text-[10px] font-bold text-muted-foreground uppercase">
                      <span>Type: {prod.variantType}</span>
                      <span>{prod.variantType === 'weight' ? `${prod.weight}g` : `₹${prod.price}`}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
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
  const [catId, setCatId] = useState(product?.categoryId || categories[0]?.id || '');
  const [purity, setPurity] = useState(product?.purity || '');
  const [subcategory, setSubcategory] = useState(product?.subcategory || '');
  const [variantType, setVariantType] = useState<'weight' | 'piece'>(product?.variantType || 'weight');
  const [weight, setWeight] = useState(product?.weight || 0);
  const [price, setPrice] = useState(product?.price || 0);
  const [gst, setGst] = useState(product?.gst || 3);
  const [hsn, setHsn] = useState(product?.hsn || '7113');
  const [discount, setDiscount] = useState(product?.discount || { type: 'percent', value: 0 });

  const selectedCat = categories.find(c => c.id === catId);
  const showPurity = selectedCat?.rateSource === 'gold' || selectedCat?.rateSource === 'silver';
  const purityOptions = selectedCat?.rateSource === 'gold' ? ['24K', '22K', '18K'] : ['999', '925', '800'];

  const handleSubmit = () => {
    if (variantType === 'weight' && weight <= 0) {
      toast({ variant: "destructive", title: "Invalid Weight", description: "Weight must be greater than 0." });
      return;
    }
    if (variantType === 'piece' && price <= 0) {
      toast({ variant: "destructive", title: "Invalid Price", description: "Price must be greater than 0." });
      return;
    }
    if (showPurity && !purity) {
      toast({ variant: "destructive", title: "Missing Purity", description: "Purity selection is mandatory." });
      return;
    }

    onSave({
      categoryId: catId,
      purity: showPurity ? purity : undefined,
      subcategory,
      variantType,
      weight: variantType === 'weight' ? weight : undefined,
      price: variantType === 'piece' ? price : undefined,
      gst,
      hsn,
      discount
    });
    toast({ title: "Product Saved", description: "Cloud registry updated successfully." });
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-6">
      <Card className="w-full max-w-xl glass-card border-none rounded-t-[2rem] sm:rounded-3xl flex flex-col h-[90vh] sm:h-auto overflow-hidden">
        <header className="p-6 border-b border-white/5 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-black uppercase text-highlight">{product ? 'Update Item' : 'Create Item'}</h2>
            <p className="text-[10px] font-bold text-muted-foreground uppercase">Minimal UI Workflow</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full"><X className="h-6 w-6" /></Button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Category</Label>
              <Select value={catId} onValueChange={setCatId}>
                <SelectTrigger className="bg-secondary/20 border-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {showPurity && (
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Purity</Label>
                <Select value={purity} onValueChange={setPurity}>
                  <SelectTrigger className="bg-secondary/20 border-none">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {purityOptions.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="space-y-1">
            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Subcategory (Ring, Chain, etc.)</Label>
            <Input value={subcategory} onChange={(e) => setSubcategory(e.target.value)} className="bg-secondary/20 border-none font-bold" />
          </div>

          <Separator className="bg-white/5" />

          <div className="space-y-4">
            <div className="flex gap-4">
              <Button 
                variant={variantType === 'weight' ? 'default' : 'outline'} 
                className="flex-1 font-black uppercase" 
                onClick={() => setVariantType('weight')}
              >By Weight</Button>
              <Button 
                variant={variantType === 'piece' ? 'default' : 'outline'} 
                className="flex-1 font-black uppercase" 
                onClick={() => setVariantType('piece')}
              >By Piece</Button>
            </div>

            {variantType === 'weight' ? (
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Weight (Grams)</Label>
                <Input type="number" value={weight || ''} onChange={(e) => setWeight(parseFloat(e.target.value) || 0)} className="bg-secondary/20 border-none font-mono text-lg" />
              </div>
            ) : (
              <div className="space-y-1">
                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Fixed Price (₹)</Label>
                <Input type="number" value={price || ''} onChange={(e) => setPrice(parseFloat(e.target.value) || 0)} className="bg-secondary/20 border-none font-mono text-lg" />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">GST (%)</Label>
              <Input type="number" value={gst} onChange={(e) => setGst(parseFloat(e.target.value) || 0)} className="bg-secondary/20 border-none font-mono" />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">HSN Code</Label>
              <Input value={hsn} onChange={(e) => setHsn(e.target.value)} className="bg-secondary/20 border-none font-mono" />
            </div>
          </div>

          <div className="p-4 bg-white/5 rounded-2xl space-y-3">
            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Default Discount</Label>
            <div className="grid grid-cols-2 gap-3">
              <Select value={discount.type} onValueChange={(v: any) => setDiscount({...discount, type: v})}>
                <SelectTrigger className="bg-black/20 border-none"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="flat">Flat (₹)</SelectItem>
                  <SelectItem value="percent">Percent (%)</SelectItem>
                </SelectContent>
              </Select>
              <Input type="number" value={discount.value || ''} onChange={(e) => setDiscount({...discount, value: parseFloat(e.target.value) || 0})} className="bg-black/20 border-none" />
            </div>
          </div>
        </div>

        <footer className="p-6 border-t border-white/5 flex gap-3 bg-card safe-bottom">
          <Button variant="outline" className="flex-1 font-bold" onClick={onClose}>CANCEL</Button>
          <Button className="flex-[2] bg-highlight text-black hover:bg-highlight/90 font-black uppercase tracking-widest" onClick={handleSubmit}>
            <Save className="h-4 w-4 mr-2" /> COMMIT ITEM
          </Button>
        </footer>
      </Card>
    </div>
  );
}
