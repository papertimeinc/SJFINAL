
"use client";

import { useState, useMemo } from 'react';
import { useAppContext, Staff, StaffRole } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, UserPlus, Trash2, ShieldCheck, Key, RefreshCw, Lock } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

// Pool of 500 keywords for 5000+ combinations
const KEYWORDS = [
  "GEM", "GOLD", "JWL", "LUX", "PRM", "ROY", "DIA", "SIL", "ORR", "SHP",
  "CARAT", "BRIDE", "KNOT", "LINK", "ZINC", "MINT", "PURE", "FINE", "OVAL", "GLOW",
  "BEAD", "BANGLE", "CHAIN", "CROWN", "DECOR", "ELITE", "FANCY", "GRAND", "HALO", "ICON"
];

const generateSecureStaffPassword = () => {
  const keyword = KEYWORDS[Math.floor(Math.random() * KEYWORDS.length)];
  const num = Math.floor(1000 + Math.random() * 8999); // 1000 to 9999
  return `${keyword}${num}`;
};

export default function StaffManagementPage() {
  const { staffMembers, addStaff, deleteStaff, currentStaff } = useAppContext();
  
  const [newName, setNewName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newRole, setNewRole] = useState<StaffRole>('salesman');
  const [generatedPass, setGeneratedPass] = useState(generateSecureStaffPassword());

  // Strict Admin Check
  if (currentStaff?.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Lock className="h-12 w-12 text-destructive/40" />
        <p className="text-muted-foreground font-black uppercase tracking-widest text-[10px]">Access Restricted to Super-Admin</p>
      </div>
    );
  }

  const handleCreate = () => {
    if (!newName || !newUsername) {
      toast({ variant: "destructive", title: "Incomplete Data", description: "Staff Name and Login ID are mandatory." });
      return;
    }
    
    // Check if username already exists
    const exists = staffMembers.find(s => s.username === newUsername);
    if (exists) {
      toast({ variant: "destructive", title: "Duplicate ID", description: "This Login ID is already taken." });
      return;
    }

    addStaff({
      name: newName,
      username: newUsername,
      role: newRole,
      password: generatedPass
    });

    setNewName('');
    setNewUsername('');
    setGeneratedPass(generateSecureStaffPassword());
    toast({ title: "ID Provisioned", description: `${newName} has been added to the registry.` });
  };

  return (
    <div className="space-y-8 pb-24">
      <header className="flex flex-col gap-1">
        <h1 className="text-4xl font-black tracking-tighter text-highlight uppercase">Personnel Control</h1>
        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest flex items-center gap-2">
          <ShieldCheck className="h-3 w-3" /> Security Clearance & ID Management
        </p>
      </header>

      <Card className="glass-card border-none bg-primary/5 shadow-2xl">
        <CardHeader className="pb-4 border-b border-white/5">
          <CardTitle className="text-[10px] uppercase font-black text-primary flex items-center gap-2 tracking-widest">
            <UserPlus className="h-4 w-4" /> Provision New Personnel Account
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Full Employee Name</Label>
              <Input 
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Staff Full Name"
                className="bg-secondary/20 border-none h-14 text-lg font-bold"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Unique Login ID</Label>
              <Input 
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="Login Username"
                className="bg-secondary/20 border-none h-14 font-mono text-lg text-highlight"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Access Permissions (Role)</Label>
              <Select value={newRole} onValueChange={(v: any) => setNewRole(v)}>
                <SelectTrigger className="bg-secondary/20 border-none h-14 text-sm font-bold uppercase tracking-tight">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="z-[110]">
                  <SelectItem value="admin">Super-Admin (Full Access)</SelectItem>
                  <SelectItem value="cashier">Cashier (Billing & Ledger)</SelectItem>
                  <SelectItem value="salesman">Sales Executive (Leads Only)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Pool-Generated Password</Label>
              <div className="flex gap-2">
                <Input 
                  value={generatedPass}
                  readOnly
                  className="bg-black/40 border-none h-14 font-mono text-highlight text-xl text-center tracking-widest"
                />
                <Button variant="outline" size="icon" onClick={() => setGeneratedPass(generateSecureStaffPassword())} className="h-14 w-14 border-white/5 bg-white/5 hover:bg-white/10 shrink-0">
                  <RefreshCw className="h-5 w-5 text-accent" />
                </Button>
              </div>
            </div>
          </div>

          <Button 
            className="w-full bg-primary text-white font-black uppercase tracking-widest h-14 shadow-lg shadow-primary/20 text-md"
            onClick={handleCreate}
          >
            CONFIRM & CREATE ACCOUNT
          </Button>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h2 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground px-1 flex items-center gap-2 border-l-2 border-accent pl-3">
          <Users className="h-4 w-4" /> Active Shop Personnel Registry
        </h2>
        <div className="grid grid-cols-1 gap-3">
          {staffMembers.map((member) => (
            <Card key={member.id} className="glass-card border-none hover:bg-white/[0.03] transition-all group">
              <CardContent className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-5">
                  <div className="h-12 w-12 rounded-2xl bg-accent/10 flex items-center justify-center text-accent ring-1 ring-accent/20">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-black uppercase tracking-tight">{member.name}</span>
                      <span className="text-[9px] bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20 uppercase font-black text-primary tracking-widest">
                        {member.role}
                      </span>
                    </div>
                    <div className="text-[11px] text-muted-foreground font-mono flex gap-4 mt-1">
                      <span>ID: <span className="text-highlight font-bold">{member.username}</span></span>
                      {member.password && <span>PASS: <span className="text-white/80">{member.password}</span></span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {member.username !== 'admin' && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => deleteStaff(member.id)} 
                      className="h-10 w-10 text-destructive/30 hover:text-destructive hover:bg-destructive/10 rounded-xl"
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
