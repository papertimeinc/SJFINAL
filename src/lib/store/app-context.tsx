
"use client";

import React, { createContext, useContext, useState, useMemo, useCallback, useEffect } from 'react';
import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  serverTimestamp,
  query,
  orderBy,
  where,
  getDocs
} from 'firebase/firestore';
import { useFirestore, useCollection, useDoc, useMemoFirebase } from '@/firebase';

export type LeadStatus = 'Won' | 'Lost' | 'Pending';
export type StaffRole = 'admin' | 'cashier' | 'salesman';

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
  isActive: boolean;
  stock: number;
  variants: ProductVariant[];
  subcategory?: string;
  notes?: string;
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
  gold: { k24: number; k22: number; k20: number; k18: number; k14: number; };
  silver: { p999: number; p925: number; p900: number; };
  lastUpdated: string;
  updatedBy: string;
};

export type TransactionDraft = {
  payments: { cash: number; card: number; bank: number; upi: number; };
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

export type Staff = {
  id: string;
  name: string;
  role: StaffRole;
  username: string;
  password?: string;
  createdAt: any;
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
  currentStaff: Staff | null;
  staffMembers: Staff[];
  addStaff: (staff: Omit<Staff, 'id' | 'createdAt'>) => void;
  deleteStaff: (id: string) => void;
  logoutStaff: () => void;
  setCurrentStaff: (staff: Staff) => void;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

// Helper to remove undefined values before sending to Firestore
const sanitizeForFirestore = (obj: any): any => {
  if (Array.isArray(obj)) {
    return obj.map(v => sanitizeForFirestore(v));
  } else if (obj !== null && typeof obj === 'object' && !(obj instanceof Date)) {
    return Object.fromEntries(
      Object.entries(obj)
        .filter(([_, v]) => v !== undefined)
        .map(([k, v]) => [k, sanitizeForFirestore(v)])
    );
  }
  return obj;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const db = useFirestore();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [draft, setDraft] = useState<TransactionDraft | null>(null);
  const [currentStaff, setStaffState] = useState<Staff | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('subhash_staff');
    if (saved) {
      try { setStaffState(JSON.parse(saved)); } catch (e) {}
    }
  }, []);

  const setCurrentStaff = useCallback((staff: Staff) => {
    setStaffState(staff);
    localStorage.setItem('subhash_staff', JSON.stringify(staff));
  }, []);

  const logoutStaff = useCallback(() => {
    setStaffState(null);
    localStorage.removeItem('subhash_staff');
  }, []);

  const leadsQuery = useMemoFirebase(() => 
    db ? query(collection(db, 'leads'), orderBy('createdAt', 'desc')) : null, 
  [db]);
  const { data: leadsData } = useCollection(leadsQuery);
  
  const productsQuery = useMemoFirebase(() => 
    db ? collection(db, 'products') : null, 
  [db]);
  const { data: productsData } = useCollection(productsQuery);

  const categoriesQuery = useMemoFirebase(() => 
    db ? collection(db, 'categories') : null, 
  [db]);
  const { data: categoriesData } = useCollection(categoriesQuery);

  const txQuery = useMemoFirebase(() => 
    db ? query(collection(db, 'transactions'), orderBy('createdAt', 'desc')) : null, 
  [db]);
  const { data: transactionsData } = useCollection(txQuery);

  const ratesRef = useMemoFirebase(() => 
    db ? doc(db, 'daily_rates', 'current') : null, 
  [db]);
  const { data: ratesData } = useDoc(ratesRef);

  const staffQuery = useMemoFirebase(() => 
    db ? collection(db, 'staff') : null, 
  [db]);
  const { data: staffData } = useCollection(staffQuery);

  const leads = useMemo(() => leadsData as Lead[] || [], [leadsData]);
  const products = useMemo(() => productsData as Product[] || [], [productsData]);
  const categories = useMemo(() => categoriesData as Category[] || [], [categoriesData]);
  const transactions = useMemo(() => transactionsData as Transaction[] || [], [transactionsData]);
  const staffMembers = useMemo(() => staffData as Staff[] || [], [staffData]);

  const rates = useMemo(() => (ratesData as any) || {
    gold: { k24: 7500, k22: 6875, k20: 6250, k18: 5625, k14: 4375 },
    silver: { p999: 92, p925: 85, p900: 82 },
    lastUpdated: '',
    updatedBy: 'Admin'
  }, [ratesData]);

  const addLead = useCallback((leadData: any) => {
    if (!db) return '';
    const now = new Date();
    const leadsRef = collection(db, 'leads');
    const newDoc = doc(leadsRef);
    setDoc(newDoc, sanitizeForFirestore({
      ...leadData,
      id: newDoc.id,
      leadNumber: `L-${(leads.length + 1).toString().padStart(4, '0')}`,
      date: now.toLocaleDateString('en-GB'),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      createdAt: serverTimestamp()
    }));
    return newDoc.id;
  }, [db, leads.length]);

  const updateLeadStatus = useCallback((id: string, status: LeadStatus, updates?: Partial<Lead>) => {
    if (!db) return;
    updateDoc(doc(db, 'leads', id), sanitizeForFirestore({ ...updates, status }));
  }, [db]);

  const addCategory = useCallback((name: string) => {
    if (!db) return;
    const catRef = collection(db, 'categories');
    const newDoc = doc(catRef);
    setDoc(newDoc, { id: newDoc.id, name });
  }, [db]);

  const deleteCategory = useCallback((id: string) => {
    if (!db) return;
    deleteDoc(doc(db, 'categories', id));
  }, [db]);

  const addProduct = useCallback((prodData: any) => {
    if (!db) return '';
    const prodRef = collection(db, 'products');
    const newDoc = doc(prodRef);
    setDoc(newDoc, sanitizeForFirestore({ 
      ...prodData, 
      id: newDoc.id,
      notes: prodData.notes || '',
      subcategory: prodData.subcategory || ''
    }));
    return newDoc.id;
  }, [db]);

  const updateProduct = useCallback((id: string, updates: any) => {
    if (!db) return;
    updateDoc(doc(db, 'products', id), sanitizeForFirestore(updates));
  }, [db]);

  const deleteProduct = useCallback((id: string) => {
    if (!db) return;
    deleteDoc(doc(db, 'products', id));
  }, [db]);

  const updateRates = useCallback((newRates: Rates) => {
    if (!db) return;
    const ratesDocRef = doc(db, 'daily_rates', 'current');
    setDoc(ratesDocRef, sanitizeForFirestore({ ...newRates, lastUpdated: new Date().toLocaleString() }));
  }, [db]);

  const completeSale = useCallback((partyDetails: any) => {
    if (!db || !draft) return '';
    const now = new Date();
    const txRef = collection(db, 'transactions');
    const newDoc = doc(txRef);
    const transaction = {
      id: newDoc.id,
      invoiceNo: `INV-${(transactions.length + 1).toString().padStart(5, '0')}`,
      date: now.toLocaleDateString('en-GB'),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      customerName: partyDetails.name,
      mobile: partyDetails.mobile,
      items: [...cart],
      payment: { ...draft },
      totalAmount: draft.finalPayable,
      status: 'finalized',
      createdAt: serverTimestamp()
    };
    setDoc(newDoc, sanitizeForFirestore(transaction));
    setCart([]);
    setDraft(null);
    return newDoc.id;
  }, [db, draft, cart, transactions.length]);

  const addStaff = useCallback((staffData: any) => {
    if (!db) return;
    const staffRef = collection(db, 'staff');
    const newDoc = doc(staffRef);
    setDoc(newDoc, sanitizeForFirestore({
      ...staffData,
      id: newDoc.id,
      createdAt: serverTimestamp()
    }));
  }, [db]);

  const deleteStaff = useCallback((id: string) => {
    if (!db) return;
    deleteDoc(doc(db, 'staff', id));
  }, [db]);

  const contextValue = useMemo(() => ({
    leads, addLead, updateLeadStatus,
    categories, addCategory, deleteCategory,
    products, addProduct, updateProduct, deleteProduct,
    cart, 
    addToCart: (i: any) => setCart(p => [...p, i]),
    updateCartItem: (id: string, u: any) => setCart(p => p.map(i => i.id === id ? { ...i, ...u } : i)),
    removeFromCart: (id: string) => setCart(p => p.filter(i => i.id !== id)),
    clearCart: () => { setCart([]); setDraft(null); },
    completeSale,
    rates, updateRates, draft, 
    setTransactionDraft: (d: any) => setDraft(d),
    transactions,
    currentStaff,
    staffMembers,
    addStaff,
    deleteStaff,
    logoutStaff,
    setCurrentStaff
  }), [leads, categories, products, cart, transactions, rates, draft, currentStaff, staffMembers, addLead, updateLeadStatus, addCategory, deleteCategory, addProduct, updateProduct, deleteProduct, updateRates, completeSale, addStaff, deleteStaff, logoutStaff, setCurrentStaff]);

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
