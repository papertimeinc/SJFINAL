"use client";

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useAppContext } from '@/lib/store/app-context';
import { Gem, Calculator, Sparkles } from 'lucide-react';
import { generateCustomJewelryPriceSuggestion } from '@/ai/flows/generate-custom-jewelry-price-suggestion';
import { toast } from '@/hooks/use-toast';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  selectedCategory: string;
  selectedItem: string;
};

export function ItemCalculatorPopup({ isOpen, onClose, selectedCategory, selectedItem }: Props) {
  const { rates, addToCart } = useAppContext();
  
  const [unit, setUnit] = useState<'grams' | 'pieces'>('grams');
  const [baseRate, setBaseRate] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [discount1, setDiscount1] = useState<number>(0);
  const [discount2, setDiscount2] = useState<number>(0);
  const [valueAddition, setValueAddition] = useState<number>(0);
  const [isAIActive, setIsAIActive] = useState(false);

  // Set initial base rate based on category
  useEffect(() => {
    if (selectedCategory === 'Gold') setBaseRate(rates.gold);
    else if (selectedCategory === 'Silver') setBaseRate(rates.silver);
    else setBaseRate(0);
  }, [selectedCategory, rates]);

  const calculate = () => {
    // Business Logic: ((base_rate - discount1 - discount2) * quantity) + value_addition
    const rateAfterDiscount = baseRate - discount1 - discount2;
    const subtotal = (rateAfterDiscount * quantity) + valueAddition;
    
    // GST = 3% (1.5% CGST + 1.5% SGST)
    const gstAmount = subtotal * 0.03;
    const cgst = gstAmount / 2;
    const sgst = gstAmount / 2;
    const total = subtotal + gstAmount;

    return { subtotal, cgst, sgst, total };
  };

  const { subtotal, cgst, sgst, total } = calculate();

  const handleAdd = () => {
    const itemData = {
      id: Math.random().toString(36).substr(2, 9),
      name: selectedItem,
      category: selectedCategory,
      quantity,
      unit,
      baseRate,
      discount1,
      discount2,
      valueAddition,
      hsnCode: selectedCategory === 'Silver' ? '7114' : '7113',
      subtotal,
      cgst,
      sgst,
      total
    };
    addToCart(itemData);
    onClose();
  };

  const handleAISuggestion = async () => {
    setIsAIActive(true);
    try {
      const result = await generateCustomJewelryPriceSuggestion({
        material: selectedCategory,
        weight: quantity,
        unit: unit,
        craftsmanshipComplexity: 'moderate',
        designDescription: `A fine custom ${selectedItem} in ${selectedCategory}`,
        currentGoldRatePerGram: rates.gold,
        currentSilverRatePerGram: rates.silver,
        marketTrendFactor: 1.05
      });

      if (result) {
        setBaseRate(result.detailedBreakdown.baseMaterialCost / quantity);
        setValueAddition(result.detailedBreakdown.craftsmanshipCharge + result.detailedBreakdown.designPremium);
        toast({
          title: "AI Suggestion Applied",
          description: "Calculated based on market trends and craftsmanship.",
        });
      }
    } catch (e) {
      toast({
        variant: "destructive",
        title: "AI Offline",
        description: "Could not fetch smart pricing suggestion.",
      });
    } finally {
      setIsAIActive(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md w-[95%] glass-card p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Gem className="h-5 w-5 text-accent" />
            Pricing: {selectedItem}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="flex gap-4 items-center justify-between bg-secondary/30 p-3 rounded-lg">
            <Label className="text-xs uppercase font-bold text-muted-foreground">Type</Label>
            <RadioGroup 
              value={unit} 
              onValueChange={(v: any) => setUnit(v)} 
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="grams" id="grams" />
                <Label htmlFor="grams">Weight (g)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="pieces" id="pieces" />
                <Label htmlFor="pieces">Piece (pcs)</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Base Rate (₹)</Label>
              <Input 
                type="number" 
                value={baseRate} 
                onChange={(e) => setBaseRate(Number(e.target.value))} 
                className="font-mono text-highlight"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{unit === 'grams' ? 'Weight (g)' : 'Quantity'}</Label>
              <Input 
                type="number" 
                value={quantity} 
                onChange={(e) => setQuantity(Number(e.target.value))} 
                className="font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Discount 1 (₹)</Label>
              <Input 
                type="number" 
                value={discount1} 
                onChange={(e) => setDiscount1(Number(e.target.value))} 
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Discount 2 (₹)</Label>
              <Input 
                type="number" 
                value={discount2} 
                onChange={(e) => setDiscount2(Number(e.target.value))} 
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Value Addition / Making (₹)</Label>
            <Input 
              type="number" 
              value={valueAddition} 
              onChange={(e) => setValueAddition(Number(e.target.value))} 
            />
          </div>

          <Button 
            variant="outline" 
            className="w-full border-accent/30 hover:bg-accent/10"
            onClick={handleAISuggestion}
            disabled={isAIActive}
          >
            {isAIActive ? "Thinking..." : <><Sparkles className="mr-2 h-4 w-4 text-accent" /> Use Smart AI Pricing</>}
          </Button>

          <div className="mt-4 p-4 rounded-xl bg-primary/20 border border-primary/30 space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground uppercase font-bold">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>CGST (1.5%)</span>
              <span>₹{cgst.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>SGST (1.5%)</span>
              <span>₹{sgst.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-primary/20">
              <span className="text-sm font-bold uppercase text-accent">Final Total</span>
              <span className="text-xl font-black text-highlight">₹{Math.round(total).toLocaleString()}</span>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-row gap-3 pt-4">
          <Button variant="outline" onClick={onClose} className="flex-1">Discard</Button>
          <Button onClick={handleAdd} className="flex-1 bg-accent hover:bg-accent/90">Add to Bill</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
