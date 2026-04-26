
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const STAFF_DATA = {
  receptionists: ['Meera', 'Anjali', 'Kiran'],
  consultants: ['Amit', 'Sanjay', 'Raj'],
  srSalesmen: ['Suresh', 'Vikram', 'Mahesh'],
  jrSalesmen: ['Rahul', 'Sameer', 'Vijay'],
  relationshipManagers: ['Priya', 'Nisha', 'Ritu'],
  pos: ['Anita', 'Sunita', 'Kavita'],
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
      pos: 'Anita',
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
    <div className="fixed inset-0 bg-background flex flex-col overflow-hidden safe-bottom">
      {/* Header - Fixed, Compact */}
      <header className="bg-card border-b border-border/50 px-4 py-2 flex justify-between items-center text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">
        <div className="flex gap-4">
          <span>Date: <span className="text-foreground">{dateTime.date}</span></span>
          <span>Time: <span className="text-foreground">{dateTime.time}</span></span>
        </div>
        <span>Serial: <span className="text-highlight">{dateTime.serial}</span></span>
      </header>

      {/* Main Form Area */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex-1 flex flex-col p-3 gap-3">
          
          {/* Field 1: Need / Requirement */}
          <FormField
            control={form.control}
            name="need"
            render={({ field }) => (
              <FormItem className="space-y-1">
                <FormLabel className="text-[10px] uppercase font-bold text-muted-foreground">Need / Requirement</FormLabel>
                <FormControl>
                  <Textarea 
                    {...field} 
                    className="min-h-[50px] max-h-[60px] text-sm resize-none bg-secondary/20"
                    placeholder="Describe requirement..."
                  />
                </FormControl>
                <FormMessage className="text-[10px]" />
              </FormItem>
            )}
          />

          {/* Field Group 2: Staff Dropdowns (2-column grid) */}
          <div className="grid grid-cols-2 gap-x-3 gap-y-2">
            <StaffSelect form={form} name="receptionist" label="Receptionist" options={STAFF_DATA.receptionists} />
            <StaffSelect form={form} name="consultant" label="Consultant" options={STAFF_DATA.consultants} />
            <StaffSelect form={form} name="srSalesman" label="Sr. Salesman" options={STAFF_DATA.srSalesmen} />
            <StaffSelect form={form} name="jrSalesman" label="Jr. Salesman" options={STAFF_DATA.jrSalesmen} />
            <StaffSelect form={form} name="relationshipManager" label="Rel. Manager" options={STAFF_DATA.relationshipManagers} />
            <StaffSelect form={form} name="pos" label="POS" options={STAFF_DATA.pos} />
          </div>

          {/* Field Group 3: Customer Details */}
          <div className="space-y-2 pt-1">
            <FormField
              control={form.control}
              name="customerName"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-[10px] uppercase font-bold text-muted-foreground">Customer Name</FormLabel>
                  <FormControl>
                    <Input {...field} className="h-9 text-sm bg-secondary/20" placeholder="Full name" />
                  </FormControl>
                  <FormMessage className="text-[10px]" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="mobile"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-[10px] uppercase font-bold text-muted-foreground">Mobile Number</FormLabel>
                  <FormControl>
                    <Input 
                      {...field} 
                      type="tel" 
                      className="h-9 text-sm font-mono bg-secondary/20" 
                      placeholder="10-digit mobile" 
                    />
                  </FormControl>
                  <FormMessage className="text-[10px]" />
                </FormItem>
              )}
            />
          </div>

          {/* Footer - Fixed Bottom */}
          <div className="mt-auto flex gap-3 pb-2 pt-2">
            <Button 
              type="button" 
              variant="outline" 
              className="flex-1 h-12 border-muted-foreground/30 font-bold" 
              onClick={() => router.back()}
            >
              <X className="mr-2 h-4 w-4" /> EXIT
            </Button>
            <Button 
              type="submit" 
              className="flex-1 h-12 bg-highlight text-black hover:bg-highlight/90 font-black text-lg"
            >
              <Save className="mr-2 h-5 w-5" /> SAVE
            </Button>
          </div>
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
          <FormLabel className="text-[9px] uppercase font-bold text-muted-foreground truncate block">{label}</FormLabel>
          <Select onValueChange={field.onChange} defaultValue={field.value}>
            <FormControl>
              <SelectTrigger className="h-8 text-xs bg-secondary/20 border-border/50">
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
