
"use client";

import { useState, useMemo } from 'react';
import { useAppContext, Transaction } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Search, 
  Calendar, 
  ChevronRight, 
  FileText, 
  Download, 
  Receipt, 
  TrendingUp, 
  Wallet,
  Landmark,
  CreditCard,
  Banknote
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { useRouter } from 'next/navigation';

export default function SalesLedgerPage() {
  const router = useRouter();
  const { transactions } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => 
      tx.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.mobile.includes(searchTerm)
    );
  }, [transactions, searchTerm]);

  const summary = useMemo(() => {
    return transactions.reduce((acc, tx) => ({
      total: acc.total + tx.totalAmount,
      cash: acc.cash + tx.payment.payments.cash,
      upi: acc.upi + tx.payment.payments.upi,
      card: acc.card + tx.payment.payments.card,
      bank: acc.bank + tx.payment.payments.bank,
    }), { total: 0, cash: 0, upi: 0, card: 0, bank: 0 });
  }, [transactions]);

  return (
    <div className="space-y-6 pb-20">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-highlight">Sales Ledger</h1>
        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Financial Records & Audit</p>
      </header>

      {/* Financial Summary Dashboard */}
      <section className="grid grid-cols-2 gap-3">
        <Card className="glass-card border-none bg-primary/10 col-span-2">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-black text-muted-foreground flex items-center gap-1">
                <TrendingUp className="h-3 w-3 text-accent" /> Total Revenue
              </span>
              <div className="text-2xl font-black text-highlight">₹{summary.total.toLocaleString()}</div>
            </div>
            <div className="text-right">
              <Badge variant="outline" className="text-[10px] border-accent/20 text-accent">{transactions.length} INVOICES</Badge>
            </div>
          </CardContent>
        </Card>

        <SummaryTile icon={Banknote} label="Cash" amount={summary.cash} color="text-green-400" />
        <SummaryTile icon={Wallet} label="UPI" amount={summary.upi} color="text-accent" />
        <SummaryTile icon={CreditCard} label="Card" amount={summary.card} color="text-blue-400" />
        <SummaryTile icon={Landmark} label="Bank" amount={summary.bank} color="text-purple-400" />
      </section>

      {/* Search and Filters */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search by Invoice, Name or Mobile..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 h-12 glass-card border-none"
        />
      </div>

      {/* Ledger Entries */}
      <section className="space-y-3">
        <h2 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground px-1">Recent Transactions</h2>
        <div className="space-y-2">
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-20 bg-card/20 rounded-xl border border-dashed border-white/10 italic text-muted-foreground text-xs">
              No transactions found matching your search.
            </div>
          ) : (
            filteredTransactions.map((tx) => (
              <Card 
                key={tx.id} 
                className="glass-card border-none hover:bg-white/5 transition-colors cursor-pointer group active:scale-[0.98]"
                onClick={() => setSelectedTx(tx)}
              >
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                      <Receipt className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black">{tx.customerName}</span>
                        <Badge variant="outline" className="text-[8px] h-4 py-0 border-highlight/30 text-highlight">{tx.invoiceNo}</Badge>
                      </div>
                      <div className="flex gap-2 text-[10px] text-muted-foreground font-medium">
                        <span className="flex items-center gap-1"><Calendar className="h-2 w-2" /> {tx.date}</span>
                        <span>{tx.time}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    <div className="text-sm font-black text-highlight">₹{tx.totalAmount.toLocaleString()}</div>
                    <ChevronRight className="h-3 w-3 text-muted-foreground opacity-30" />
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </section>

      {/* Invoice Detail Dialog */}
      <Dialog open={!!selectedTx} onOpenChange={() => setSelectedTx(null)}>
        <DialogContent className="max-w-lg w-[95%] glass-card p-0 overflow-hidden border-none rounded-2xl">
          {selectedTx && (
            <>
              <DialogHeader className="p-6 bg-accent/10 border-b border-accent/20">
                <div className="flex justify-between items-start">
                  <div>
                    <DialogTitle className="text-lg font-black uppercase tracking-tighter">Tax Invoice</DialogTitle>
                    <p className="text-[10px] font-bold text-accent uppercase">{selectedTx.invoiceNo}</p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-accent"
                    onClick={() => window.open(`/invoice/${selectedTx.id}`, '_blank')}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </DialogHeader>

              <ScrollArea className="max-h-[70vh]">
                <div className="p-6 space-y-6">
                  {/* Party Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-[8px] uppercase font-black text-muted-foreground block mb-1">Customer Details</Label>
                      <div className="text-xs font-bold">{selectedTx.customerName}</div>
                      <div className="text-[10px] text-muted-foreground">{selectedTx.mobile}</div>
                    </div>
                    <div className="text-right">
                      <Label className="text-[8px] uppercase font-black text-muted-foreground block mb-1">Date & Time</Label>
                      <div className="text-xs font-bold">{selectedTx.date}</div>
                      <div className="text-[10px] text-muted-foreground">{selectedTx.time}</div>
                    </div>
                  </div>

                  {/* Items Table */}
                  <div className="space-y-2">
                    <Label className="text-[8px] uppercase font-black text-muted-foreground block">Items List</Label>
                    <div className="rounded-lg border border-white/5 overflow-hidden">
                      <Table>
                        <TableHeader className="bg-white/5">
                          <TableRow className="hover:bg-transparent border-none">
                            <TableHead className="h-8 text-[8px] font-black uppercase px-2">Desc</TableHead>
                            <TableHead className="h-8 text-[8px] font-black uppercase px-2 text-center">Qty</TableHead>
                            <TableHead className="h-8 text-[8px] font-black uppercase px-2 text-right">Total</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {selectedTx.items.map((item, i) => (
                            <TableRow key={i} className="hover:bg-transparent border-white/5">
                              <TableCell className="py-2 px-2">
                                <div className="text-[10px] font-bold">{item.name}</div>
                                <div className="text-[8px] text-muted-foreground">HSN: {item.hsnCode}</div>
                              </TableCell>
                              <TableCell className="py-2 px-2 text-center text-[10px]">{item.quantity}{item.unit === 'grams' ? 'g' : 'p'}</TableCell>
                              <TableCell className="py-2 px-2 text-right text-[10px] font-mono">₹{Math.round(item.total).toLocaleString()}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>

                  {/* Payment Breakdown */}
                  <div className="space-y-3">
                    <Label className="text-[8px] uppercase font-black text-muted-foreground block">Payment Summary</Label>
                    <div className="bg-zinc-900/50 p-4 rounded-xl space-y-2 border border-white/5">
                      <PaymentRow label="Cash" value={selectedTx.payment.payments.cash} />
                      <PaymentRow label="UPI" value={selectedTx.payment.payments.upi} />
                      <PaymentRow label="Card" value={selectedTx.payment.payments.card} />
                      <PaymentRow label="Bank" value={selectedTx.payment.payments.bank} />
                      <Separator className="bg-white/5 my-2" />
                      <div className="flex justify-between items-center pt-1">
                        <span className="text-xs font-black uppercase tracking-wider">Net Amount</span>
                        <span className="text-lg font-black text-highlight">₹{selectedTx.totalAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollArea>
              
              <div className="p-4 bg-card border-t border-white/5">
                <Button className="w-full bg-highlight text-black font-black uppercase tracking-widest text-xs h-12" onClick={() => setSelectedTx(null)}>
                  CLOSE RECORD
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SummaryTile({ icon: Icon, label, amount, color }: { icon: any, label: string, amount: number, color: string }) {
  return (
    <Card className="glass-card border-none bg-zinc-900/40">
      <CardContent className="p-3 flex items-center gap-3">
        <div className={cn("p-1.5 rounded-lg bg-white/5", color)}>
          <Icon className="h-3 w-3" />
        </div>
        <div className="min-w-0">
          <div className="text-[8px] uppercase font-black text-muted-foreground truncate">{label}</div>
          <div className="text-xs font-bold truncate">₹{amount.toLocaleString()}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function PaymentRow({ label, value }: { label: string, value: number }) {
  if (value === 0) return null;
  return (
    <div className="flex justify-between items-center text-[10px]">
      <span className="text-muted-foreground uppercase font-bold">{label}</span>
      <span className="font-mono">₹{value.toLocaleString()}</span>
    </div>
  );
}
