
"use client";

import { useState } from 'react';
import { useAppContext, Staff } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, ShieldCheck, User, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useFirestore } from '@/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export function StaffGuard({ children }: { children: React.ReactNode }) {
  const { currentStaff, setCurrentStaff } = useAppContext();
  const db = useFirestore();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const u = username.trim().toLowerCase();
      const p = password.trim();

      // Initial Admin Hardcoded Entry
      if (u === 'admin' && p === 'admin123') {
        const adminStaff: Staff = {
          id: 'admin-initial',
          name: 'Super Admin',
          username: 'admin',
          role: 'admin',
          createdAt: new Date()
        };
        setCurrentStaff(adminStaff);
        toast({ title: "Admin Access Granted", description: "Security clearance verified." });
        setLoading(false);
        return;
      }

      // Check Staff Registry in Firestore
      if (!db) throw new Error("Database not initialized");
      
      const q = query(
        collection(db, 'staff'),
        where('username', '==', u),
        where('password', '==', p)
      );
      
      const snap = await getDocs(q);
      
      if (!snap.empty) {
        const staffData = snap.docs[0].data() as Staff;
        setCurrentStaff(staffData);
        toast({ title: "Staff Login Successful", description: `Welcome back, ${staffData.name}.` });
      } else {
        toast({ variant: "destructive", title: "Invalid Token", description: "Login ID or Password Token mismatch." });
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "System Error", description: "Could not connect to shop registry." });
    } finally {
      setLoading(false);
    }
  };

  if (currentStaff) return <>{children}</>;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md glass-card border-none shadow-2xl rounded-3xl overflow-hidden">
        <CardHeader className="text-center space-y-2 pb-2 bg-primary/10 border-b border-primary/10">
          <div className="flex items-center justify-center gap-1 text-[8px] font-black uppercase tracking-tighter text-highlight italic">
            <Trophy className="h-2 w-2" /> Indian Iconic Award Winner
          </div>
          <CardTitle className="text-4xl font-black tracking-tighter text-primary uppercase">Subhash Jewellers</CardTitle>
          <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest border-y border-white/5 py-1">Staff Terminal Entry</p>
        </CardHeader>
        <CardContent className="pt-8">
          <form onSubmit={handleEntry} className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-black text-muted-foreground ml-1">Unique Login ID</Label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-12 h-14 bg-secondary/20 border-none text-lg font-bold rounded-2xl"
                  placeholder="Employee ID"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-black text-muted-foreground ml-1">Keyword Password Token</Label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-12 h-14 bg-secondary/20 border-none text-lg font-mono rounded-2xl"
                  placeholder="e.g. GOLD1234"
                  required
                />
              </div>
            </div>
            <Button 
              type="submit" 
              className="w-full h-16 bg-highlight text-black hover:bg-highlight/90 font-black uppercase tracking-widest shadow-lg shadow-highlight/20 text-md rounded-2xl"
              disabled={loading}
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "UNLOCK TERMINAL"}
            </Button>
          </form>

          <div className="mt-8 p-4 bg-primary/5 rounded-2xl border border-primary/10 flex items-start gap-4">
            <ShieldCheck className="h-5 w-5 text-primary mt-0.5 shrink-0" />
            <div className="text-[9px] text-muted-foreground uppercase font-bold leading-relaxed">
              Proprietary ERP Access. Unauthorized entry attempts are logged for security audits. Rajasthan Police E-Surveillance Active.
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
