
"use client";

import React, { createContext, useContext, useState } from 'react';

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
  // New Party Details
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

export type CartItem = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: 'grams' | 'pieces';
  baseRate: number;
  discount1: number; // percentage
  discount2: number; // percentage
  valueAddition: number; // percentage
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

type AppContextType = {
  leads: Lead[];
  addLead: (lead: Omit<Lead, 'id' | 'leadNumber' | 'date' | 'time'>) => string;
  updateLeadStatus: (id: string, status: LeadStatus, updates?: Partial<Lead>) => void;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  updateCartItem: (id: string, updates: Partial<CartItem>) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  rates: Rates;
  updateRates: (rates: Rates) => void;
  draft: TransactionDraft | null;
  setTransactionDraft: (draft: TransactionDraft) => void;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

const INITIAL_LEADS: Lead[] = [
  {
    id: '1',
    leadNumber: 'L-0001',
    date: '10/24/2023',
    time: '10:30 AM',
    customerName: 'Rajesh Kumar',
    mobile: '9876543210',
    need: 'Gold Wedding Ring',
    quantity: 1,
    amount: 45000,
    cashier: 'Anita',
    assignedStaff: {
      receptionist: 'Meera',
      consultant: 'Amit',
      srSalesman: 'Suresh',
      jrSalesman: 'Rahul',
      relationshipManager: 'Priya',
      other: 'None'
    },
    status: 'Won'
  },
  {
    id: '2',
    leadNumber: 'L-0002',
    date: '10/24/2023',
    time: '11:15 AM',
    customerName: 'Suman Devi',
    mobile: '9988776655',
    need: 'Silver Anklets',
    quantity: 2,
    amount: 12000,
    cashier: 'Anita',
    assignedStaff: {
      receptionist: 'Anjali',
      consultant: 'Sanjay',
      srSalesman: 'Vikram',
      jrSalesman: 'Sameer',
      relationshipManager: 'Nisha',
      other: 'None'
    },
    status: 'Lost',
    justification: 'Price too high compared to local competitor.'
  }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [rates, setRates] = useState<Rates>({
    gold: {
      k24: 7500,
      k22: 6875,
      k20: 6250,
      k18: 5625,
      k14: 4375,
    },
    silver: {
      p999: 92,
      p925: 85,
      p900: 82,
    },
    lastUpdated: new Date().toLocaleString(),
    updatedBy: 'Admin'
  });
  const [draft, setDraft] = useState<TransactionDraft | null>(null);

  const addLead = (leadData: Omit<Lead, 'id' | 'leadNumber' | 'date' | 'time'>) => {
    const now = new Date();
    const id = Math.random().toString(36).substr(2, 9);
    const newLead: Lead = {
      ...leadData,
      id,
      leadNumber: `L-${(leads.length + 1).toString().padStart(4, '0')}`,
      date: now.toLocaleDateString(),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setLeads([newLead, ...leads]);
    return id;
  };

  const updateLeadStatus = (id: string, status: LeadStatus, updates?: Partial<Lead>) => {
    setLeads(leads.map(l => l.id === id ? { ...l, ...updates, status } : l));
  };

  const addToCart = (item: CartItem) => {
    setCart([...cart, { ...item, roundOff: 0 }]);
  };

  const updateCartItem = (id: string, updates: Partial<CartItem>) => {
    setCart(cart.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
    setDraft(null);
  };

  const updateRates = (newRates: Rates) => setRates({
    ...newRates,
    lastUpdated: new Date().toLocaleString()
  });

  const setTransactionDraft = (newDraft: TransactionDraft) => setDraft(newDraft);

  return (
    <AppContext.Provider value={{
      leads,
      addLead,
      updateLeadStatus,
      cart,
      addToCart,
      updateCartItem,
      removeFromCart,
      clearCart,
      rates,
      updateRates,
      draft,
      setTransactionDraft
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};
