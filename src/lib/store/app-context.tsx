"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Lead = {
  id: string;
  leadNumber: string;
  date: string;
  time: string;
  customerName: string;
  mobile: string;
  need: string;
  assignedStaff: {
    receptionist?: string;
    consultant?: string;
    srSalesman?: string;
    jrSalesman?: string;
    relationshipManager?: string;
  };
  status: 'All' | 'Won' | 'Lost';
};

export type CartItem = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: 'grams' | 'pieces';
  baseRate: number;
  discount1: number;
  discount2: number;
  valueAddition: number;
  hsnCode: string;
  subtotal: number;
  cgst: number;
  sgst: number;
  total: number;
};

export type Rates = {
  gold: number;
  silver: number;
};

type AppContextType = {
  leads: Lead[];
  addLead: (lead: Omit<Lead, 'id' | 'leadNumber' | 'date' | 'time'>) => void;
  updateLeadStatus: (id: string, status: Lead['status']) => void;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  rates: Rates;
  updateRates: (rates: Rates) => void;
  currentLead: Lead | null;
  setCurrentLead: (lead: Lead | null) => void;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [rates, setRates] = useState<Rates>({ gold: 7500, silver: 92 });
  const [currentLead, setCurrentLead] = useState<Lead | null>(null);

  const addLead = (leadData: Omit<Lead, 'id' | 'leadNumber' | 'date' | 'time'>) => {
    const now = new Date();
    const newLead: Lead = {
      ...leadData,
      id: Math.random().toString(36).substr(2, 9),
      leadNumber: `L-${(leads.length + 1).toString().padStart(4, '0')}`,
      date: now.toLocaleDateString(),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'All',
    };
    setLeads([newLead, ...leads]);
  };

  const updateLeadStatus = (id: string, status: Lead['status']) => {
    setLeads(leads.map(l => l.id === id ? { ...l, status } : l));
  };

  const addToCart = (item: CartItem) => {
    setCart([...cart, item]);
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const clearCart = () => setCart([]);

  const updateRates = (newRates: Rates) => setRates(newRates);

  return (
    <AppContext.Provider value={{
      leads,
      addLead,
      updateLeadStatus,
      cart,
      addToCart,
      removeFromCart,
      clearCart,
      rates,
      updateRates,
      currentLead,
      setCurrentLead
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