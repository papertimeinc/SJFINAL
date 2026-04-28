
"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';

export type LeadStatus = 'Won' | 'Lost' | 'Pending';

export type Lead = {
  id: string;
  leadNumber: string;
  date: string;
  time: string;
  customerName: string;
  mobile: string;
  need: string;
  quantity: number;
  amount: number;
  cashier: string;
  assignedStaff: {
    receptionist: string;
    consultant: string;
    srSalesman: string;
    jrSalesman: string;
    relationshipManager: string;
    other: string;
  };
  status: LeadStatus;
  justification?: string;
  justificationImages?: string[];
  justifyingStaff?: {
    role: string;
    name: string;
  };
  houseNo?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  country?: string;
  aadhaar?: string;
  pan?: string;
  passport?: string;
  otherId?: string;
};

export type GstType = 'Local' | 'Interstate' | 'Union';

export type ProductVariantType = 'piece' | 'weight' | 'custom';

export type ProductVariant = {
  id: string;
  type: ProductVariantType;
  price?: number;
  metal?: 'gold' | 'silver';
  purity?: string;
  makingCharge?: number;
  makingChargeType?: 'fixed' | 'percent';
  gst: number;
  hsn: string;
  defaultDiscount1?: number;
  defaultDiscount2?: number;
};

export type Product = {
  id: string;
  categoryId: string;
  name: string;
  subcategory?: string;
  isActive: boolean;
  notes?: string;
  stock: number;
  variants: ProductVariant[];
};

export type Category = {
  id: string;
  name: string;
};

export type CartItem = {
  id: string;
  productId: string;
  name: string;
  category: string;
  quantity: number;
  unit: 'grams' | 'pieces';
  baseRate: number;
  discount1: number;
  discount2: number;
  valueAddition: number;
  gstType: GstType;
  hsnCode: string;
  subtotal: number;
  cgst: number;
  sgst: number;
  igst: number;
  utgst: number;
  total: number;
  roundOff: number;
};

export type Rates = {
  gold: {
    k24: number;
    k22: number;
    k20: number;
    k18: number;
    k14: number;
  };
  silver: {
    p999: number;
    p925: number;
    p900: number;
  };
  lastUpdated: string;
  updatedBy: string;
};

export type TransactionDraft = {
  payments: {
    cash: number;
    card: number;
    bank: number;
    upi: number;
  };
  transactionRoundOff: number;
  description: string;
  totalPaid: number;
  balance: number;
  finalPayable: number;
  billingStatus: 'draft' | 'finalized';
  paymentStatus: 'paid' | 'partial' | 'unpaid';
};

export type Transaction = {
  id: string;
  invoiceNo: string;
  date: string;
  time: string;
  customerName: string;
  mobile: string;
  items: CartItem[];
  payment: TransactionDraft;
  totalAmount: number;
  status: 'finalized' | 'cancelled';
};

type AppContextType = {
  leads: Lead[];
  addLead: (lead: Omit<Lead, 'id' | 'leadNumber' | 'date' | 'time'>) => string;
  updateLeadStatus: (id: string, status: LeadStatus, updates?: Partial<Lead>) => void;
  categories: Category[];
  addCategory: (name: string) => void;
  deleteCategory: (id: string) => void;
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => string;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  updateCartItem: (id: string, updates: Partial<CartItem>) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  completeSale: (partyDetails: any) => string;
  rates: Rates;
  updateRates: (rates: Rates) => void;
  draft: TransactionDraft | null;
  setTransactionDraft: (draft: TransactionDraft) => void;
  transactions: Transaction[];
};

const AppContext = createContext<AppContextType | undefined>(undefined);

const INITIAL_CATEGORIES: Category[] = [
  { id: 'c1', name: 'Gold' },
  { id: 'c2', name: 'Silver' },
  { id: 'c3', name: 'Artificial' },
];

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    categoryId: 'c1',
    name: 'Standard Ring',
    isActive: true,
    stock: 10,
    variants: [
      { id: 'v1', type: 'weight', metal: 'gold', purity: 'k22', makingCharge: 500, makingChargeType: 'fixed', gst: 3, hsn: '7113' },
    ]
  },
  {
    id: 'p2',
    categoryId: 'c2',
    name: 'Heavy Payal',
    isActive: true,
    stock: 5,
    variants: [
      { id: 'v3', type: 'weight', metal: 'silver', purity: 'p999', makingCharge: 10, makingChargeType: 'percent', gst: 3, hsn: '7114' }
    ]
  }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [rates, setRates] = useState<Rates>({
    gold: { k24: 7500, k22: 6875, k20: 6250, k18: 5625, k14: 4375 },
    silver: { p999: 92, p925: 85, p900: 82 },
    lastUpdated: '',
    updatedBy: 'Admin'
  });
  const [draft, setDraft] = useState<TransactionDraft | null>(null);

  useEffect(() => {
    setRates(prev => ({
      ...prev,
      lastUpdated: new Date().toLocaleString()
    }));
  }, []);

  const addLead = useCallback((leadData: Omit<Lead, 'id' | 'leadNumber' | 'date' | 'time'>) => {
    const now = new Date();
    const id = Math.random().toString(36).substr(2, 9);
    const newLead: Lead = {
      ...leadData,
      id,
      leadNumber: `L-${(leads.length + 1).toString().padStart(4, '0')}`,
      date: now.toLocaleDateString(),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setLeads(prev => [newLead, ...prev]);
    return id;
  }, [leads.length]);

  const updateLeadStatus = useCallback((id: string, status: LeadStatus, updates?: Partial<Lead>) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, ...updates, status } : l));
  }, []);

  const addCategory = useCallback((name: string) => {
    setCategories(prev => [...prev, { id: Math.random().toString(36).substr(2, 9), name }]);
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  }, []);

  const addProduct = useCallback((prodData: Omit<Product, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    setProducts(prev => [...prev, { ...prodData, id }]);
    return id;
  }, []);

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  }, []);

  const addToCart = useCallback((item: CartItem) => {
    setCart(prev => [...prev, item]);
  }, []);

  const updateCartItem = useCallback((id: string, updates: Partial<CartItem>) => {
    setCart(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setDraft(null);
  }, []);

  const completeSale = useCallback((partyDetails: any) => {
    if (!draft) return '';

    const now = new Date();
    const transactionId = Math.random().toString(36).substr(2, 9);
    const transaction: Transaction = {
      id: transactionId,
      invoiceNo: `INV-${(transactions.length + 1).toString().padStart(5, '0')}`,
      date: now.toLocaleDateString(),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      customerName: partyDetails.name,
      mobile: partyDetails.mobile,
      items: [...cart],
      payment: { ...draft },
      totalAmount: draft.finalPayable,
      status: 'finalized',
    };

    setTransactions(prev => [transaction, ...prev]);

    setProducts(prev => prev.map(prod => {
      const cartItemsForThisProd = cart.filter(ci => ci.productId === prod.id);
      if (cartItemsForThisProd.length > 0) {
        const totalQtySold = cartItemsForThisProd.reduce((acc, ci) => acc + (ci.unit === 'pieces' ? ci.quantity : 1), 0);
        return { ...prod, stock: Math.max(0, prod.stock - Math.ceil(totalQtySold)) };
      }
      return prod;
    }));
    
    clearCart();
    return transactionId;
  }, [draft, cart, transactions.length, clearCart]);

  const updateRates = useCallback((newRates: Rates) => {
    setRates({ ...newRates, lastUpdated: new Date().toLocaleString() });
  }, []);

  const setTransactionDraft = useCallback((newDraft: TransactionDraft) => {
    setDraft(newDraft);
  }, []);

  const contextValue = useMemo(() => ({
    leads, addLead, updateLeadStatus,
    categories, addCategory, deleteCategory,
    products, addProduct, updateProduct, deleteProduct,
    cart, addToCart, updateCartItem, removeFromCart, clearCart, completeSale,
    rates, updateRates, draft, setTransactionDraft,
    transactions
  }), [
    leads, addLead, updateLeadStatus,
    categories, addCategory, deleteCategory,
    products, addProduct, updateProduct, deleteProduct,
    cart, addToCart, updateCartItem, removeFromCart, clearCart, completeSale,
    rates, updateRates, draft, setTransactionDraft,
    transactions
  ]);

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};
