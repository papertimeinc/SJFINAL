"use client";

import { useState, useMemo } from 'react';
import { useAppContext, Transaction } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Search, 
  User, 
  ChevronLeft, 
  Phone, 
  History, 
  TrendingUp, 
  ChevronRight,
  UserCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useRouter } from 'next/navigation';

type PartySummary = {
  name: string;
  mobile: string;
  totalSpent: number;
  billCount: number;
  lastVisit: string;
  transactions: Transaction[];
};

export default function PartyLedgerPage() {
  const router = useRouter();
  const { transactions } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedParty, setSelectedParty] = useState<PartySummary | null>(null);

  const parties = useMemo(() => {
    const partyMap = new Map<string, PartySummary>();

    transactions.forEach(tx => {
      const existing = partyMap.get(tx.mobile);
      if (existing) {
        existing.totalSpent += tx.totalAmount;
        existing.billCount += 1;
        existing.transactions.push(tx);
        // Compare dates (very basic string compare for simplicity in this MVP)
        if (tx.date > existing.lastVisit) existing.lastVisit = tx.date;
      } else {
        partyMap.set(tx.mobile, {
          name: tx.customerName,
          mobile: tx.mobile,
          totalSpent: tx.totalAmount,
          billCount: 1,
          lastVisit: tx.date,
          transactions: [tx]
        });
      }
    });

    return Array.from(partyMap.values());
  }, [transactions]);

  const filteredParties = useMemo(() => {
    return parties.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.mobile.includes(searchTerm)
    ).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [parties, searchTerm]);

  return (
    <div className="space-y-6 pb-20">
      <header className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.push('/')} className="h-10 w-10">
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-highlight">Party Registry</h1>
          <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Lifetime Customer Records</p>
        </div>
      </header>

      {/* Overview Stats */}
      <section className="grid grid-cols-2 gap-3">
        <Card className="glass-card border-none bg-primary/10">
          <CardContent className="p-4">
            <UserCheck className="h-4 w-4 text-accent mb-2" />
            <div className="text-2xl font-black text-white">{parties.length}</div>
            <div className="text-[9px] uppercase font-bold text-muted-foreground">Unique Parties</div>
          </CardContent>
        </Card>
        <Card className="glass-card border-none bg-highlight/5">
          <CardContent className="p-4">
            <TrendingUp className="h-4 w-4 text-highlight mb-2" />
            <div className="text-2xl font-black text-highlight">₹{(parties.reduce((acc, p) => acc + p.totalSpent, 0)).toLocaleString()}</div>
            <div className="text-[9px] uppercase font-bold text-muted-foreground">Total Party Value</div>
          </CardContent>
        </Card>
      </section>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search party by name or mobile..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 h-12 glass-card border-none shadow-lg"
        />
      </div>

      {/* Party List */}
      <section className="space-y-3">
        <h2 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground px-1">Customer Directory</h2>
        <div className="space-y-2">
          {filteredParties.length === 0 ? (
            <div className="text-center py-20 bg-card/20 rounded-xl border border-dashed border-white/10 italic text-muted-foreground text-xs">
              No party records found.
            </div>
          ) : (
            filteredParties.map((party) => (
              <Card 
                key={party.mobile} 
                className="glass-card border-none hover:bg-white/5 transition-colors cursor-pointer group active:scale-[0.98]"
                onClick={() => setSelectedParty(party)}
              >
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                      <User className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-black">{party.name}</div>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-medium">
                        <Phone className="h-2 w-2" /> {party.mobile}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-black text-highlight">₹{party.totalSpent.toLocaleString()}</div>
                    <Badge variant="outline" className="text-[8px] h-4 py-0 border-white/10 text-muted-foreground">
                      {party.billCount} BILLS
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </section>

      {/* Party History Dialog */}
      <Dialog open={!!selectedParty} onOpenChange={() => setSelectedParty(null)}>
        <DialogContent className="max-w-lg w-[95%] glass-card p-0 overflow-hidden border-none rounded-2xl">
          {selectedParty && (
            <>
              <DialogHeader className="p-6 bg-accent/10 border-b border-accent/20">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-full bg-accent/20 flex items-center justify-center text-accent ring-4 ring-accent/10">
                    <User className="h-8 w-8" />
                  </div>
                  <div>
                    <DialogTitle className="text-xl font-black uppercase tracking-tighter">{selectedParty.name}</DialogTitle>
                    <p className="text-[10px] font-bold text-accent uppercase flex items-center gap-1">
                      <Phone className="h-2 w-2" /> {selectedParty.mobile}
                    </p>
                  </div>
                </div>
              </DialogHeader>

              <ScrollArea className="max-h-[60vh]">
                <div className="p-6 space-y-6">
                  {/* Stats Overview */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-zinc-900/50 rounded-xl border border-white/5">
                      <Label className="text-[8px] uppercase font-black text-muted-foreground block mb-1">Total Lifetime Spend</Label>
                      <div className="text-lg font-black text-highlight">₹{selectedParty.totalSpent.toLocaleString()}</div>
                    </div>
                    <div className="p-3 bg-zinc-900/50 rounded-xl border border-white/5 text-right">
                      <Label className="text-[8px] uppercase font-black text-muted-foreground block mb-1">Last Transaction</Label>
                      <div className="text-lg font-black">{selectedParty.lastVisit}</div>
                    </div>
                  </div>

                  {/* Transaction History */}
                  <div className="space-y-3">
                    <h3 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground flex items-center gap-1">
                      <History className="h-3 w-3" /> Billing History
                    </h3>
                    <div className="space-y-2">
                      {selectedParty.transactions.sort((a,b) => b.date.localeCompare(a.date)).map((tx) => (
                        <div key={tx.id} className="p-3 rounded-lg border border-white/5 bg-white/5 flex justify-between items-center">
                          <div>
                            <div className="text-[10px] font-black">{tx.invoiceNo}</div>
                            <div className="text-[8px] text-muted-foreground">{tx.date} • {tx.time}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-xs font-bold text-accent">₹{tx.totalAmount.toLocaleString()}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </ScrollArea>
              
              <div className="p-4 bg-card border-t border-white/5">
                <Button className="w-full bg-highlight text-black font-black uppercase tracking-widest text-xs h-12" onClick={() => setSelectedParty(null)}>
                  CLOSE PROFILE
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}