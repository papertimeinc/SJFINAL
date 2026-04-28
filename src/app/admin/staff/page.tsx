
"use client";

import { useState, useMemo } from 'react';
import { useAppContext, Staff, StaffRole } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, UserPlus, Trash2, ShieldCheck, Key, RefreshCw } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

// Seeded random words for password generation
const WORDS = ["GEM", "GOLD", "JWL", "LUX", "PRM", "ROY", "DIA", "SIL", "ORR", "SHP"];
const generateRandomPassword = () => {
  const word = WORDS[Math.floor(Math.random() * WORDS.length)];
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${word}${num}`;
};

export default function StaffManagementPage() {
  const { staffMembers, addStaff, deleteStaff, currentStaff } = useAppContext();
  
  const [newName, setNewName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newRole, setNewRole] = useState<StaffRole>('salesman');
  const [generatedPass, setGeneratedPass] = useState(generateRandomPassword());

  if (currentStaff?.role !== 'admin') {
    return <div className="p-10 text-center text-muted-foreground italic">Restricted to Admin Only</div>;
  }

  const handleCreate = () => {
    if (!newName || !newUsername) {
      toast({ variant: "destructive", title: "Missing Fields", description: "Name and Username are required." });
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
    setGeneratedPass(generateRandomPassword());
    toast({ title: "Staff Created", description: `Account for ${newName} is live.` });
  };

  return (
    <div className="space-y-6 pb-20">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-highlight">Staff Control</h1>
        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Employee IDs & Permissions</p>
      </header>

      <Card className="glass-card border-none bg-primary/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-[10px] uppercase font-black text-primary flex items-center gap-2">
            <UserPlus className="h-3.5 w-3.5" /> Provision New Account
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Full Name</Label>
              <Input 
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Staff Name"
                className="bg-secondary/20 border-none h-11"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Username / ID</Label>
              <Input 
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="Login ID"
                className="bg-secondary/20 border-none h-11 font-mono"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Access Role</Label>
              <Select value={newRole} onValueChange={(v: any) => setNewRole(v)}>
                <SelectTrigger className="bg-secondary/20 border-none h-11 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Administrator</SelectItem>
                  <SelectItem value="cashier">Cashier / Billing</SelectItem>
                  <SelectItem value="salesman">Sales Executive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground">Random Password</Label>
              <div className="flex gap-2">
                <Input 
                  value={generatedPass}
                  readOnly
                  className="bg-secondary/20 border-none h-11 font-mono text-highlight text-sm"
                />
                <Button variant="ghost" size="icon" onClick={() => setGeneratedPass(generateRandomPassword())} className="h-11 w-11 hover:bg-white/5">
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <Button 
            className="w-full bg-primary text-white font-black uppercase h-12 shadow-lg shadow-primary/20"
            onClick={handleCreate}
          >
            CREATE ACCOUNT
          </Button>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-[10px] uppercase font-black tracking-widest text-muted-foreground px-1 flex items-center gap-2">
          <Users className="h-3 w-3" /> Active Personnel Registry
        </h2>
        <div className="space-y-2">
          {staffMembers.map((member) => (
            <Card key={member.id} className="glass-card border-none hover:bg-white/5 transition-colors">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black">{member.name}</span>
                      <span className="text-[8px] bg-white/5 px-2 py-0.5 rounded border border-white/10 uppercase font-black text-muted-foreground">
                        {member.role}
                      </span>
                    </div>
                    <div className="text-[10px] text-muted-foreground font-mono">ID: {member.username}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {member.role !== 'admin' && (
                    <Button variant="ghost" size="icon" onClick={() => deleteStaff(member.id)} className="h-9 w-9 text-destructive/40 hover:text-destructive hover:bg-destructive/10">
                      <Trash2 className="h-4 w-4" />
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
