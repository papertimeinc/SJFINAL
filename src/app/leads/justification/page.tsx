
"use client";

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronLeft, Camera, Image as ImageIcon, X, Save, AlertCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';

const STAFF_DATA = {
  'Receptionist': ['Meera', 'Anjali', 'Kiran'],
  'Consultant': ['Amit', 'Sanjay', 'Raj'],
  'Sr Salesman': ['Suresh', 'Vikram', 'Mahesh'],
  'Jr Salesman': ['Rahul', 'Sameer', 'Vijay'],
  'Relationship Manager': ['Priya', 'Nisha', 'Ritu'],
};

export default function LostLeadJustificationPage() {
  const router = useRouter();
  const { leads, updateLeadStatus } = useAppContext();

  const [selectedLeadId, setSelectedLeadId] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [selectedStaff, setSelectedStaff] = useState<string>('');
  const [images, setImages] = useState<string[]>([]);
  const [description, setDescription] = useState<string>('');

  const lostLeads = useMemo(() => leads.filter(l => l.status === 'Lost'), [leads]);
  const currentLead = useMemo(() => leads.find(l => l.id === selectedLeadId), [leads, selectedLeadId]);
  const staffOptions = useMemo(() => selectedRole ? STAFF_DATA[selectedRole as keyof typeof STAFF_DATA] : [], [selectedRole]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newImages: string[] = [];
    const promises = Array.from(files).map(file => {
      return new Promise<void>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          newImages.push(reader.result as string);
          resolve();
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(promises).then(() => {
      setImages(prev => [...prev, ...newImages]);
      toast({ title: "Images Added", description: `${newImages.length} images ready for upload.` });
    });
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpdate = () => {
    if (!selectedLeadId) {
      toast({ variant: "destructive", title: "Error", description: "Please select a lost lead." });
      return;
    }
    if (!selectedRole || !selectedStaff) {
      toast({ variant: "destructive", title: "Error", description: "Please select staff details." });
      return;
    }
    if (images.length === 0) {
      toast({ variant: "destructive", title: "Error", description: "At least one image is required for justification." });
      return;
    }

    updateLeadStatus(selectedLeadId, 'Lost', {
      justification: description,
      justificationImages: images,
      justifyingStaff: {
        role: selectedRole,
        name: selectedStaff,
      }
    });

    toast({
      title: "Justification Saved",
      description: "Evidence has been linked to the lead record.",
    });
    router.push('/leads');
  };

  return (
    <div className="fixed inset-0 bg-background flex flex-col overflow-hidden safe-bottom">
      <header className="px-4 py-3 border-b border-border bg-card flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-8 w-8">
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-lg font-bold">Lost Lead Justification</h1>
      </header>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-6 pb-24">
          
          {/* Section: Lead Selection */}
          <section className="space-y-3">
            <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">1. Select Lost Lead</Label>
            <Select onValueChange={setSelectedLeadId} value={selectedLeadId}>
              <SelectTrigger className="bg-secondary/20 h-12 border-none">
                <SelectValue placeholder="Choose a lead..." />
              </SelectTrigger>
              <SelectContent>
                {lostLeads.map(lead => (
                  <SelectItem key={lead.id} value={lead.id} className="text-xs">
                    {lead.leadNumber} - {lead.customerName} ({lead.time})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {currentLead && (
              <div className="p-3 bg-accent/10 rounded-lg text-[10px] text-accent font-bold flex gap-4">
                <span>Date: {currentLead.date}</span>
                <span>Requirement: {currentLead.need}</span>
              </div>
            )}
          </section>

          {/* Section: Staff Selection */}
          <section className="space-y-3">
            <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">2. Reporting Staff</Label>
            <div className="grid grid-cols-2 gap-3">
              <Select onValueChange={(v) => { setSelectedRole(v); setSelectedStaff(''); }} value={selectedRole}>
                <SelectTrigger className="bg-secondary/20 h-10 border-none text-xs">
                  <SelectValue placeholder="Select Role" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(STAFF_DATA).map(role => (
                    <SelectItem key={role} value={role} className="text-xs">{role}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select onValueChange={setSelectedStaff} value={selectedStaff} disabled={!selectedRole}>
                <SelectTrigger className="bg-secondary/20 h-10 border-none text-xs">
                  <SelectValue placeholder="Select Name" />
                </SelectTrigger>
                <SelectContent>
                  {staffOptions.map(name => (
                    <SelectItem key={name} value={name} className="text-xs">{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </section>

          {/* Section: Image Upload */}
          <section className="space-y-3">
            <div className="flex justify-between items-center">
              <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">3. Evidence Images *</Label>
              <span className="text-[10px] font-bold text-accent">{images.length} ADDED</span>
            </div>
            
            <div className="grid grid-cols-3 gap-3">
              <label className="aspect-square rounded-xl border-2 border-dashed border-muted-foreground/30 flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-white/5 active:scale-95 transition-all">
                <Camera className="h-6 w-6 text-muted-foreground" />
                <span className="text-[8px] font-black uppercase">Capture</span>
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageUpload} multiple />
              </label>
              
              <label className="aspect-square rounded-xl border-2 border-dashed border-muted-foreground/30 flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-white/5 active:scale-95 transition-all">
                <ImageIcon className="h-6 w-6 text-muted-foreground" />
                <span className="text-[8px] font-black uppercase">Gallery</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} multiple />
              </label>

              {images.map((img, idx) => (
                <div key={idx} className="relative aspect-square rounded-xl overflow-hidden group">
                  <img src={img} alt="Evidence" className="w-full h-full object-cover" />
                  <button 
                    onClick={() => removeImage(idx)}
                    className="absolute top-1 right-1 bg-destructive p-1 rounded-full shadow-lg"
                  >
                    <X className="h-3 w-3 text-white" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Section: Description */}
          <section className="space-y-3">
            <Label className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">4. Additional Context</Label>
            <Textarea 
              placeholder="Explain the reason for loss (optional)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-secondary/20 min-h-[100px] border-none text-sm"
            />
          </section>

          {images.length === 0 && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex gap-2 items-center text-destructive text-[10px] font-bold">
              <AlertCircle className="h-4 w-4" />
              UPLOAD AT LEAST ONE IMAGE TO CONTINUE
            </div>
          )}
        </div>
      </ScrollArea>

      <footer className="p-3 bg-card border-t border-border flex gap-3 z-50">
        <Button variant="outline" className="flex-1 font-bold h-12" onClick={() => router.back()}>
          EXIT
        </Button>
        <Button 
          className="flex-[2] bg-highlight text-black hover:bg-highlight/90 font-black h-12 shadow-lg shadow-highlight/20"
          onClick={handleUpdate}
        >
          UPDATE JUSTIFICATION <Save className="ml-2 h-4 w-4" />
        </Button>
      </footer>
    </div>
  );
}
