'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { Plus, Eye, Edit, Trash2, Receipt, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DataTable } from '@/components/shared/data-table';
import { PageHeader } from '@/components/shared/page-header';
import { SearchInput } from '@/components/shared/search-input';
import { InvoiceForm } from './invoice-form';
import { useSupabase, useActivityLog } from '@/hooks';
import { toast } from 'sonner';
import { INVOICE_STATUS } from '@/lib/constants';
import type { Invoice } from '@/types';

export function InvoiceList() {
  const router = useRouter();
  const supabase = useSupabase();
  const { logActivity } = useActivityLog();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchInvoices();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      setFilteredInvoices(
        invoices.filter(
          (inv) =>
            inv.invoice_number.toLowerCase().includes(query) ||
            (inv.patient as unknown as { name: string })?.name?.toLowerCase().includes(query)
        )
      );
    } else {
      setFilteredInvoices(invoices);
    }
  }, [searchQuery, invoices]);

  const fetchInvoices = async () => {
    try {
      const { data, error } = await supabase
        .from('invoices')
        .select(`*, patient:patient_id (name, phone)`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInvoices(data || []);
      setFilteredInvoices(data || []);
    } catch (error) {
      console.error('Error fetching invoices:', error);
      toast.error('Failed to load invoices');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (data: { patient_id: string; items: { description: string; quantity: number; unit_price: number }[]; discount: number; notes?: string; subtotal: number; total: number }) => {
    setIsSubmitting(true);
    try {
      if (selectedInvoice) {
        const { error } = await supabase
          .from('invoices')
          .update(data)
          .eq('id', selectedInvoice.id);

        if (error) throw error;
        await logActivity('updated', 'invoice', selectedInvoice.id);
        toast.success('Invoice updated');
      } else {
        const { data: newInvoice, error } = await supabase
          .from('invoices')
          .insert({ ...data, status: 'draft', paid_amount: 0 })
          .select()
          .single();

        if (error) throw error;
        await logActivity('created', 'invoice', newInvoice.id);
        toast.success('Invoice created');
      }

      setIsDialogOpen(false);
      setSelectedInvoice(undefined);
      fetchInvoices();
    } catch (error) {
      console.error('Error saving invoice:', error);
      toast.error('Failed to save invoice');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (invoice: Invoice, status: string) => {
    try {
      const updates: Record<string, unknown> = { status };
      if (status === 'paid') {
        updates.paid_amount = invoice.total;
      }

      const { error } = await supabase
        .from('invoices')
        .update(updates)
        .eq('id', invoice.id);

      if (error) throw error;
      await logActivity('updated', 'invoice', invoice.id, { status });
      toast.success('Status updated');
      fetchInvoices();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (invoice: Invoice) => {
    if (!confirm('Are you sure you want to delete this invoice?')) return;

    try {
      const { error } = await supabase
        .from('invoices')
        .delete()
        .eq('id', invoice.id);

      if (error) throw error;
      await logActivity('deleted', 'invoice', invoice.id);
      toast.success('Invoice deleted');
      fetchInvoices();
    } catch (error) {
      console.error('Error deleting invoice:', error);
      toast.error('Failed to delete invoice');
    }
  };

  const columns = [
    {
      key: 'invoice_number',
      header: 'Invoice #',
      cell: (invoice: Invoice) => (
        <span className="font-medium text-gray-900">{invoice.invoice_number}</span>
      ),
    },
    {
      key: 'patient',
      header: 'Patient',
      cell: (invoice: Invoice) => (
        <div>
          <p className="font-medium text-gray-900">
            {(invoice.patient as unknown as { name: string })?.name}
          </p>
          <p className="text-sm text-gray-500">
            {(invoice.patient as unknown as { phone: string })?.phone}
          </p>
        </div>
      ),
    },
    {
      key: 'total',
      header: 'Amount',
      cell: (invoice: Invoice) => (
        <span className="font-medium">Rs {invoice.total.toLocaleString()}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (invoice: Invoice) => {
        const status = INVOICE_STATUS[invoice.status as keyof typeof INVOICE_STATUS];
        return (
          <Badge className={status?.color || 'bg-gray-100'}>
            {status?.label || invoice.status}
          </Badge>
        );
      },
    },
    {
      key: 'date',
      header: 'Date',
      cell: (invoice: Invoice) => (
        <span className="text-sm text-gray-500">
          {format(new Date(invoice.created_at), 'MMM d, yyyy')}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (invoice: Invoice) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">•••</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => router.push(`/dashboard/invoices/${invoice.id}`)}>
              <Eye className="w-4 h-4 mr-2" />
              View / Print
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleStatusChange(invoice, 'paid')}>
              Mark as Paid
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => {
              setSelectedInvoice(invoice);
              setIsDialogOpen(true);
            }}>
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleDelete(invoice)} className="text-red-600">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      className: 'w-[50px]',
    },
  ];

  const totalRevenue = filteredInvoices
    .filter((inv) => inv.status === 'paid')
    .reduce((sum, inv) => sum + inv.total, 0);

  return (
    <div>
      <PageHeader
        title="Invoices"
        description="Manage patient billing and invoices"
        action={{
          label: 'Create Invoice',
          icon: Plus,
          onClick: () => {
            setSelectedInvoice(undefined);
            setIsDialogOpen(true);
          },
        }}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search invoices..."
        />
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border">
          <Receipt className="w-5 h-5 text-green-600" />
          <span className="text-sm text-gray-500">Collected:</span>
          <span className="font-semibold text-green-600">
            Rs {totalRevenue.toLocaleString()}
          </span>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredInvoices}
        isLoading={isLoading}
        emptyMessage="No invoices found"
        onRowClick={(invoice) => router.push(`/dashboard/invoices/${invoice.id}`)}
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedInvoice ? 'Edit Invoice' : 'Create New Invoice'}
            </DialogTitle>
          </DialogHeader>
          <InvoiceForm
            invoice={selectedInvoice}
            onSubmit={handleSubmit}
            onCancel={() => setIsDialogOpen(false)}
            isLoading={isSubmitting}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
