"use client";

import { useRouter } from 'next/navigation';
import { useAppContext, LeadStatus } from '@/lib/store/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronLeft, Save, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const leadSchema = z.object({
  customerName: z.string().min(2, "Required"),
  mobile: z.string().min(10, "Invalid mobile"),
  need: z.string().min(1, "Required"),
  quantity: z.coerce.number().min(1),
  amount: z.coerce.number().min(0),
  cashier: z.string().min(1, "Required"),
  status: z.enum(['Won', 'Lost', 'Pending'] as const),
  justification: z.string().optional(),
  staff: z.object({
    receptionist: z.string().min(1, "Required"),
    consultant: z.string().min(1, "Required"),
    srSalesman: z.string().min(1, "Required"),
    jrSalesman: z.string().min(1, "Required"),
    relationshipManager: z.string().min(1, "Required"),
    other: z.string().optional().default('None'),
  }),
});

export default function NewLeadPage() {
  const router = useRouter();
  const { addLead } = useAppContext();

  const form = useForm<z.infer<typeof leadSchema>>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      customerName: '',
      mobile: '',
      need: '',
      quantity: 1,
      amount: 0,
      cashier: 'Anita',
      status: 'Pending',
      justification: '',
      staff: {
        receptionist: 'Meera',
        consultant: 'Amit',
        srSalesman: 'Suresh',
        jrSalesman: 'Rahul',
        relationshipManager: 'Priya',
        other: 'None',
      },
    },
  });

  function onSubmit(values: z.infer<typeof leadSchema>) {
    addLead({
      customerName: values.customerName,
      mobile: values.mobile,
      need: values.need,
      quantity: values.quantity,
      amount: values.amount,
      cashier: values.cashier,
      status: values.status,
      justification: values.justification,
      assignedStaff: {
        receptionist: values.staff.receptionist,
        consultant: values.staff.consultant,
        srSalesman: values.staff.srSalesman,
        jrSalesman: values.staff.jrSalesman,
        relationshipManager: values.staff.relationshipManager,
        other: values.staff.other,
      },
    });
    router.push('/leads');
  }

  const watchStatus = form.watch('status');

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <h1 className="text-2xl font-bold">New Lead Entry</h1>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pb-24">
          <Card className="glass-card">
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground">Basic Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 px-4 pb-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="customerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase">Customer Name</FormLabel>
                      <FormControl><Input className="h-9 text-sm" {...field} /></FormControl>
                      <FormMessage className="text-[10px]" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="mobile"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase">Mobile</FormLabel>
                      <FormControl><Input className="h-9 text-sm" {...field} /></FormControl>
                      <FormMessage className="text-[10px]" />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="need"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] uppercase">Requirement</FormLabel>
                    <FormControl><Input className="h-9 text-sm" placeholder="e.g. Gold Necklace" {...field} /></FormControl>
                    <FormMessage className="text-[10px]" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-3 gap-3">
                <FormField
                  control={form.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase">Qty</FormLabel>
                      <FormControl><Input type="number" className="h-9 text-sm" {...field} /></FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel className="text-[10px] uppercase">Est. Amount (₹)</FormLabel>
                      <FormControl><Input type="number" className="h-9 text-sm font-mono" {...field} /></FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="cashier"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase">Cashier</FormLabel>
                      <FormControl><Input className="h-9 text-sm" {...field} /></FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase">Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-9 text-sm">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Pending">Pending</SelectItem>
                          <SelectItem value="Won">Won</SelectItem>
                          <SelectItem value="Lost">Lost</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </div>

              {watchStatus === 'Lost' && (
                <FormField
                  control={form.control}
                  name="justification"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase">Loss Justification</FormLabel>
                      <FormControl><Input className="h-9 text-sm border-red-500/30" placeholder="Why was the lead lost?" {...field} /></FormControl>
                    </FormItem>
                  )}
                />
              )}
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground">Staff Assignment</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-x-4 gap-y-3 px-4 pb-4">
              <StaffFormField form={form} name="staff.receptionist" label="Receptionist" />
              <StaffFormField form={form} name="staff.consultant" label="Consultant" />
              <StaffFormField form={form} name="staff.srSalesman" label="Sr Salesman" />
              <StaffFormField form={form} name="staff.jrSalesman" label="Jr Salesman" />
              <StaffFormField form={form} name="staff.relationshipManager" label="RM" />
              <StaffFormField form={form} name="staff.other" label="Other" />
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button type="button" variant="outline" className="flex-1" onClick={() => router.back()}>
              <X className="mr-2 h-4 w-4" /> Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-highlight text-black hover:bg-highlight/90 font-bold">
              <Save className="mr-2 h-4 w-4" /> Save Lead
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

function StaffFormField({ form, name, label }: { form: any, name: string, label: string }) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-[9px] uppercase font-bold text-muted-foreground">{label}</FormLabel>
          <FormControl><Input className="h-8 text-xs bg-secondary/20" {...field} /></FormControl>
        </FormItem>
      )}
    />
  );
}
