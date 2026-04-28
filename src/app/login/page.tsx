"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, ShieldCheck, User, Lock } from 'lucide-react';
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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Ensure Firebase services are hydrated before proceeding
    if (!auth || !db) {
      toast({ 
        variant: "destructive", 
        title: "System Loading", 
        description: "Please wait a moment for the secure connection to initialize." 
      });
      return;
    }

    setLoading(true);

    try {
      // 1. Check for Hardcoded Initial Admin
      if (username === 'admin' && password === 'admin123') {
        const userCredential = await signInAnonymously(auth);
        const uid = userCredential.user.uid;
        
        // Ensure admin doc exists
        await setDoc(doc(db, 'staff', uid), {
          id: uid,
          name: 'Main Admin',
          role: 'admin',
          username: 'admin',
          createdAt: new Date()
        }, { merge: true });

        router.push('/');
        toast({ title: "Welcome Admin", description: "Login successful." });
        return;
      }

      // 2. Check Staff Collection
      const staffQuery = query(
        collection(db, 'staff'), 
        where('username', '==', username), 
        where('password', '==', password)
      );
      const querySnapshot = await getDocs(staffQuery);

      if (!querySnapshot.empty) {
        // Staff found - Sign in anonymously as a "session"
        await signInAnonymously(auth);
        router.push('/');
        toast({ title: `Welcome ${username}`, description: "Login successful." });
      } else {
        toast({ 
          variant: "destructive", 
          title: "Auth Failed", 
          description: "Invalid username or password." 
        });
      }
    } catch (error: any) {
      // Errors are handled centrally; displaying a helpful toast for the user
      toast({ 
        variant: "destructive", 
        title: "Error", 
        description: "An unexpected error occurred during authentication." 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md glass-card border-none">
        <CardHeader className="text-center space-y-2">
          <div className="flex items-center justify-center gap-1 text-[8px] font-black uppercase tracking-tighter text-highlight italic">
            <Trophy className="h-2 w-2" /> Indian Iconic Award Winner
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight text-primary">Subhash Jewellers</CardTitle>
          <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Staff Portal Login</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Username / ID</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-10 h-12 bg-secondary/20 border-none"
                  placeholder="e.g. admin"
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 h-12 bg-secondary/20 border-none"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>
            <Button 
              type="submit" 
              className="w-full h-12 bg-highlight text-black hover:bg-highlight/90 font-black uppercase tracking-widest shadow-lg shadow-highlight/20"
              disabled={loading}
            >
              {loading ? "Authenticating..." : "Enter Shop Floor"}
            </Button>
          </form>
          <div className="mt-6 p-3 bg-primary/5 rounded-lg border border-primary/10 flex items-start gap-3">
            <ShieldCheck className="h-4 w-4 text-primary mt-0.5" />
            <div className="text-[9px] text-muted-foreground uppercase font-bold leading-relaxed">
              Restricted Access. Unauthorized entry attempts are logged for security audits. Rajasthan Police E-Surveillance Active.
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
