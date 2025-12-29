'use client';

import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useSupabase } from '@/hooks';
import type { Invoice, Patient } from '@/types';

const invoiceItemSchema = z.object({
  description: z.string().min(1, 'Description required'),
  quantity: z.number().min(1),
  unit_price: z.number().min(0),
});

const invoiceSchema = z.object({
  patient_id: z.string().min(1, 'Please select a patient'),
  items: z.array(invoiceItemSchema).min(1, 'Add at least one item'),
  discount: z.number().min(0),
  notes: z.string().optional(),
});

type InvoiceFormData = {
  patient_id: string;
  items: { description: string; quantity: number; unit_price: number }[];
  discount: number;
  notes?: string;
};

interface InvoiceFormProps {
  invoice?: Invoice;
  onSubmit: (data: InvoiceFormData & { subtotal: number; total: number }) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function InvoiceForm({ invoice, onSubmit, onCancel, isLoading }: InvoiceFormProps) {
  const supabase = useSupabase();
  const [patients, setPatients] = useState<Patient[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      patient_id: invoice?.patient_id || '',
      items: invoice?.items || [{ description: '', quantity: 1, unit_price: 0 }],
      discount: invoice?.discount || 0,
      notes: invoice?.notes || '',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  useEffect(() => {
    const fetchPatients = async () => {
      const { data } = await supabase.from('patients').select('*').order('name');
      setPatients(data || []);
    };
    fetchPatients();
  }, [supabase]);

  const watchedItems = watch('items');
  const watchedDiscount = watch('discount') || 0;
  const watchedPatientId = watch('patient_id');

  const subtotal = watchedItems?.reduce((sum, item) => {
    return sum + (item.quantity || 0) * (item.unit_price || 0);
  }, 0) || 0;

  const total = Math.max(0, subtotal - watchedDiscount);

  const handleFormSubmit = (data: InvoiceFormData) => {
    const itemsWithTotal = data.items.map(item => ({
      ...item,
      id: crypto.randomUUID(),
      total: item.quantity * item.unit_price,
    }));
    onSubmit({ ...data, items: itemsWithTotal, subtotal, total });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label>Patient <span className="text-red-500">*</span></Label>
        <Select
          value={watchedPatientId}
          onValueChange={(value) => setValue('patient_id', value)}
        >
          <SelectTrigger className={errors.patient_id ? 'border-red-500' : ''}>
            <SelectValue placeholder="Select patient" />
          </SelectTrigger>
          <SelectContent>
            {patients.map((patient) => (
              <SelectItem key={patient.id} value={patient.id}>
                {patient.name} - {patient.phone}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.patient_id && (
          <p className="text-sm text-red-500">{errors.patient_id.message}</p>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Items <span className="text-red-500">*</span></Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ description: '', quantity: 1, unit_price: 0 })}
          >
            <Plus className="w-4 h-4 mr-1" /> Add Item
          </Button>
        </div>

        <div className="space-y-3">
          {fields.map((field, index) => {
            const itemTotal = (watchedItems?.[index]?.quantity || 0) * (watchedItems?.[index]?.unit_price || 0);
            return (
              <div key={field.id} className="bg-gray-50 rounded-lg p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Item {index + 1}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-cyan-600">
                      Rs {itemTotal.toLocaleString()}
                    </span>
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => remove(index)}
                        className="h-7 w-7 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Input
                    placeholder="Description (e.g., Consultation, Cleaning)"
                    {...register(`items.${index}.description`)}
                    className={errors.items?.[index]?.description ? 'border-red-500' : ''}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs text-gray-500">Quantity</Label>
                      <Input
                        type="number"
                        min="1"
                        placeholder="1"
                        {...register(`items.${index}.quantity`)}
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">Unit Price (Rs)</Label>
                      <Input
                        type="number"
                        min="0"
                        placeholder="0"
                        {...register(`items.${index}.unit_price`)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {errors.items && (
          <p className="text-sm text-red-500">{errors.items.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="discount">Discount (Rs)</Label>
          <Input
            id="discount"
            type="number"
            placeholder="0"
            {...register('discount')}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="notes">Notes</Label>
          <Input
            id="notes"
            placeholder="Optional notes"
            {...register('notes')}
          />
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Subtotal</span>
          <span>Rs {subtotal.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Discount</span>
          <span className="text-red-500">- Rs {watchedDiscount.toLocaleString()}</span>
        </div>
        <div className="flex justify-between font-semibold text-lg border-t pt-2">
          <span>Total</span>
          <span className="text-cyan-600">Rs {total.toLocaleString()}</span>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
          className="bg-gradient-to-r from-cyan-500 to-blue-600"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : invoice ? (
            'Update Invoice'
          ) : (
            'Create Invoice'
          )}
        </Button>
      </div>
    </form>
  );
}
