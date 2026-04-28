
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, ShieldCheck, User, Lock, AlertCircle } from 'lucide-react';
import { signInAnonymously } from 'firebase/auth';
import { useAuth, useFirestore } from '@/firebase';
import { collection, query, where, getDocs, setDoc, doc } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const db = useFirestore();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // Wait for Firebase to hydrate
  useEffect(() => {
    if (auth && db) {
      setIsReady(true);
    }
  }, [auth, db]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isReady || !auth || !db) {
      toast({ 
        variant: "destructive", 
        title: "Connection Pending", 
        description: "Establishing secure shop tunnel. Please try again in 2 seconds." 
      });
      return;
    }

    setLoading(true);

    try {
      // 1. Check for Hardcoded Initial Admin
      if (username.toLowerCase() === 'admin' && password === 'admin123') {
        const userCredential = await signInAnonymously(auth);
        const uid = userCredential.user.uid;
        
        // Provision the admin record if missing
        await setDoc(doc(db, 'staff', uid), {
          id: uid,
          name: 'Principal Admin',
          role: 'admin',
          username: 'admin',
          createdAt: new Date()
        }, { merge: true });

        toast({ title: "Admin Access Granted", description: "Terminal unlocked." });
        router.push('/');
        return;
      }

      // 2. Check Live Staff Registry
      const staffQuery = query(
        collection(db, 'staff'), 
        where('username', '==', username), 
        where('password', '==', password)
      );
      const querySnapshot = await getDocs(staffQuery);

      if (!querySnapshot.empty) {
        await signInAnonymously(auth);
        toast({ title: "Staff Login Successful", description: `Welcome back, ${username}.` });
        router.push('/');
      } else {
        toast({ 
          variant: "destructive", 
          title: "Invalid Credentials", 
          description: "ID or Password does not match shop records." 
        });
      }
    } catch (error: any) {
      toast({ 
        variant: "destructive", 
        title: "Security Error", 
        description: "Failed to connect to shop floor server." 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background selection:bg-primary selection:text-white">
      <Card className="w-full max-w-md glass-card border-none shadow-2xl">
        <CardHeader className="text-center space-y-2 pb-2">
          <div className="flex items-center justify-center gap-1 text-[8px] font-black uppercase tracking-tighter text-highlight italic">
            <Trophy className="h-2 w-2" /> Indian Iconic Award Winner
          </div>
          <CardTitle className="text-4xl font-black tracking-tighter text-primary uppercase">Subhash Jewellers</CardTitle>
          <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest border-y border-white/5 py-1">Staff Terminal Login</p>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Username / ID</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-10 h-14 bg-secondary/20 border-none text-lg font-bold"
                  placeholder="e.g. admin"
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 h-14 bg-secondary/20 border-none text-lg font-mono"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>
            <Button 
              type="submit" 
              className="w-full h-14 bg-highlight text-black hover:bg-highlight/90 font-black uppercase tracking-widest shadow-lg shadow-highlight/20 text-md"
              disabled={loading || !isReady}
            >
              {!isReady ? "Initializing..." : loading ? "Unlocking..." : "Enter Shop Floor"}
            </Button>
          </form>

          {!isReady && (
            <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-accent animate-pulse font-black uppercase">
              <AlertCircle className="h-3 w-3" /> Encrypting Session...
            </div>
          )}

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
