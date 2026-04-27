"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Save, ChevronLeft } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { ScrollArea } from '@/components/ui/scroll-area';

const STAFF_DATA = {
  receptionists: ['Meera', 'Anjali', 'Kiran'],
  consultants: ['Amit', 'Sanjay', 'Raj'],
  srSalesmen: ['Suresh', 'Vikram', 'Mahesh'],
  jrSalesmen: ['Rahul', 'Sameer', 'Vijay'],
  relationshipManagers: ['Priya', 'Nisha', 'Ritu'],
  pos: Array.from({ length: 10 }, (_, i) => `POS ${i + 1}`),
};

const leadSchema = z.object({
  customerName: z.string().min(2, "Required"),
  mobile: z.string().regex(/^[0-9]{10}$/, "10 digit number required"),
  need: z.string().min(1, "Required"),
  receptionist: z.string().min(1, "Required"),
  consultant: z.string().min(1, "Required"),
  srSalesman: z.string().min(1, "Required"),
  jrSalesman: z.string().min(1, "Required"),
  relationshipManager: z.string().min(1, "Required"),
  pos: z.string().min(1, "Required"),
});

type LeadFormValues = z.infer<typeof leadSchema>;

export default function NewLeadPage() {
  const router = useRouter();
  const { addLead, leads } = useAppContext();
  const [mounted, setMounted] = useState(false);
  
  const [dateTime, setDateTime] = useState({
    date: '',
    time: '',
    serial: ''
  });

  useEffect(() => {
    setMounted(true);
    const now = new Date();
    setDateTime({
      date: now.toLocaleDateString('en-GB'),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      serial: `L-${(leads.length + 1).toString().padStart(4, '0')}`
    });
  }, [leads.length]);

  const form = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      customerName: '',
      mobile: '',
      need: '',
      receptionist: 'Meera',
      consultant: 'Amit',
      srSalesman: 'Suresh',
      jrSalesman: 'Rahul',
      relationshipManager: 'Priya',
      pos: 'POS 1',
    },
  });

  function onSubmit(values: LeadFormValues) {
    addLead({
      customerName: values.customerName,
      mobile: values.mobile,
      need: values.need,
      quantity: 1,
      amount: 0,
      cashier: values.pos,
      status: 'Pending',
      assignedStaff: {
        receptionist: values.receptionist,
        consultant: values.consultant,
        srSalesman: values.srSalesman,
        jrSalesman: values.jrSalesman,
        relationshipManager: values.relationshipManager,
        other: 'None',
      },
    });
    router.push('/leads');
  }

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 bg-background flex flex-col overflow-hidden z-[60]">
      {/* Header - Fixed */}
      <header className="bg-card border-b border-border/50 px-4 py-3 flex justify-between items-center text-[10px] font-bold text-muted-foreground uppercase tracking-widest shrink-0">
        <div className="flex gap-4">
          <span>Date: <span className="text-foreground">{dateTime.date}</span></span>
          <span>Time: <span className="text-foreground">{dateTime.time}</span></span>
        </div>
        <span>Serial: <span className="text-highlight">{dateTime.serial}</span></span>
      </header>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1 flex flex-col overflow-hidden">
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-6 pb-10">
              {/* Field 1: Need / Requirement */}
              <FormField
                control={form.control}
                name="need"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Need / Requirement</FormLabel>
                    <FormControl>
                      <Textarea 
                        {...field} 
                        className="min-h-[80px] text-sm bg-secondary/20 border-none focus-visible:ring-highlight/50"
                        placeholder="What is the customer looking for?"
                      />
                    </FormControl>
                    <FormMessage className="text-[10px]" />
                  </FormItem>
                )}
              />

              <div className="space-y-4">
                <h3 className="text-[10px] uppercase font-black tracking-widest text-highlight">Staff & Station Allocation</h3>
                <div className="grid grid-cols-2 gap-x-3 gap-y-4">
                  <StaffSelect form={form} name="receptionist" label="Receptionist" options={STAFF_DATA.receptionists} />
                  <StaffSelect form={form} name="consultant" label="Consultant" options={STAFF_DATA.consultants} />
                  <StaffSelect form={form} name="srSalesman" label="Sr. Salesman" options={STAFF_DATA.srSalesmen} />
                  <StaffSelect form={form} name="jrSalesman" label="Jr. Salesman" options={STAFF_DATA.jrSalesmen} />
                  <StaffSelect form={form} name="relationshipManager" label="Rel. Manager" options={STAFF_DATA.relationshipManagers} />
                  <StaffSelect form={form} name="pos" label="POS Terminal" options={STAFF_DATA.pos} />
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <h3 className="text-[10px] uppercase font-black tracking-widest text-accent">Customer Information</h3>
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="customerName"
                    render={({ field }) => (
                      <FormItem className="space-y-1.5">
                        <FormLabel className="text-[10px] uppercase font-bold text-muted-foreground">Full Name</FormLabel>
                        <FormControl>
                          <Input {...field} className="h-11 text-sm bg-secondary/20 border-none font-bold" placeholder="e.g. Rahul Sharma" />
                        </FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="mobile"
                    render={({ field }) => (
                      <FormItem className="space-y-1.5">
                        <FormLabel className="text-[10px] uppercase font-bold text-muted-foreground">Mobile Number</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            type="tel" 
                            className="h-11 text-sm font-mono bg-secondary/20 border-none" 
                            placeholder="10-digit number" 
                          />
                        </FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>
          </ScrollArea>

          {/* Footer Nav - Pin to Bottom */}
          <footer className="p-4 bg-card border-t border-border flex gap-3 z-50 shrink-0 safe-bottom">
            <Button 
              type="button" 
              variant="outline" 
              className="flex-1 h-12 font-bold uppercase tracking-widest text-xs" 
              onClick={() => router.back()}
            >
              <X className="mr-2 h-4 w-4" /> Exit
            </Button>
            <Button 
              type="submit" 
              className="flex-[2] h-12 bg-highlight text-black hover:bg-highlight/90 font-black uppercase tracking-widest text-sm shadow-lg shadow-highlight/20"
            >
              <Save className="mr-2 h-5 w-5" /> Save Lead
            </Button>
          </footer>
        </form>
      </Form>
    </div>
  );
}

function StaffSelect({ form, name, label, options }: { form: any, name: string, label: string, options: string[] }) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="space-y-1">
          <FormLabel className="text-[9px] uppercase font-black text-muted-foreground truncate block">{label}</FormLabel>
          <Select onValueChange={field.onChange} defaultValue={field.value}>
            <FormControl>
              <SelectTrigger className="h-9 text-xs bg-secondary/20 border-none ring-offset-background focus:ring-1 focus:ring-highlight/30">
                <SelectValue placeholder={`Select ${label}`} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {options.map(opt => (
                <SelectItem key={opt} value={opt} className="text-xs">{opt}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormItem>
      )}
    />
  );
}
