'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { ArrowLeft, Printer, Download } from 'lucide-react';
import { Header } from '@/components/dashboard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSupabase } from '@/hooks';
import { toast } from 'sonner';
import { CLINIC_INFO } from '@/lib/constants';
import type { Invoice, Patient } from '@/types';

export default function InvoiceViewPage() {
  const params = useParams();
  const router = useRouter();
  const supabase = useSupabase();
  const printRef = useRef<HTMLDivElement>(null);
  const invoiceId = params.id as string;

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (invoiceId) {
      fetchInvoice();
    }
  }, [invoiceId]);

  const fetchInvoice = async () => {
    try {
      const { data, error } = await supabase
        .from('invoices')
        .select('*, patient:patient_id(*)')
        .eq('id', invoiceId)
        .single();

      if (error) throw error;

      setInvoice(data);
      setPatient(data.patient as Patient);
    } catch (error) {
      console.error('Error fetching invoice:', error);
      toast.error('Failed to load invoice');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('Please allow popups to print');
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice ${invoice?.invoice_number}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: system-ui, -apple-system, sans-serif; padding: 40px; color: #1f2937; }
            .header { display: flex; justify-content: space-between; margin-bottom: 40px; }
            .clinic-name { font-size: 24px; font-weight: bold; color: #0891b2; }
            .clinic-info { font-size: 12px; color: #6b7280; margin-top: 8px; }
            .invoice-title { font-size: 28px; font-weight: bold; text-align: right; }
            .invoice-number { font-size: 14px; color: #6b7280; }
            .section { margin-bottom: 30px; }
            .section-title { font-size: 12px; color: #6b7280; margin-bottom: 4px; text-transform: uppercase; }
            .section-content { font-size: 14px; }
            .items-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            .items-table th { background: #f3f4f6; padding: 12px; text-align: left; font-size: 12px; text-transform: uppercase; }
            .items-table td { padding: 12px; border-bottom: 1px solid #e5e7eb; }
            .items-table .amount { text-align: right; }
            .totals { margin-top: 20px; margin-left: auto; width: 250px; }
            .totals-row { display: flex; justify-content: space-between; padding: 8px 0; }
            .totals-row.total { border-top: 2px solid #1f2937; font-weight: bold; font-size: 18px; }
            .status { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
            .status.paid { background: #dcfce7; color: #166534; }
            .status.pending { background: #fef3c7; color: #92400e; }
            .status.cancelled { background: #fee2e2; color: #991b1b; }
            .footer { margin-top: 60px; text-align: center; color: #9ca3af; font-size: 12px; }
            @media print { body { padding: 20px; } }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  if (isLoading) {
    return (
      <>
        <Header title="Invoice" />
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-48" />
            <div className="h-64 bg-gray-200 rounded" />
          </div>
        </div>
      </>
    );
  }

  if (!invoice) {
    return (
      <>
        <Header title="Invoice Not Found" />
        <div className="p-6 text-center">
          <p className="text-gray-500 mb-4">Invoice not found</p>
          <Button onClick={() => router.push('/dashboard/invoices')}>
            Back to Invoices
          </Button>
        </div>
      </>
    );
  }

  const statusClass = 
    invoice.status === 'paid' ? 'paid' :
    invoice.status === 'cancelled' ? 'cancelled' : 'pending';

  return (
    <>
      <Header title="Invoice Details" />
      <div className="p-3 sm:p-6">
        {/* Actions */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={() => router.push('/dashboard/invoices')}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Invoices
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrint} className="gap-2">
              <Printer className="w-4 h-4" />
              Print
            </Button>
          </div>
        </div>

        {/* Invoice Preview */}
        <div className="bg-white rounded-xl shadow-sm border p-6 sm:p-10">
          <div ref={printRef}>
            {/* Header */}
            <div className="header flex flex-col sm:flex-row justify-between gap-6 mb-10">
              <div>
                <h1 className="clinic-name text-2xl font-bold text-cyan-600">{CLINIC_INFO.name}</h1>
                <div className="clinic-info text-sm text-gray-500 mt-2 space-y-1">
                  <p>{CLINIC_INFO.address}</p>
                  <p>{CLINIC_INFO.phone}</p>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <h2 className="invoice-title text-3xl font-bold text-gray-900">INVOICE</h2>
                <p className="invoice-number text-gray-500 mt-1">#{invoice.invoice_number}</p>
                <span className={`status ${statusClass} inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${
                  invoice.status === 'paid' ? 'bg-green-100 text-green-800' :
                  invoice.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {invoice.status.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Bill To & Date */}
            <div className="grid sm:grid-cols-2 gap-6 mb-8">
              <div className="section">
                <p className="section-title text-xs text-gray-500 uppercase mb-1">Bill To</p>
                <div className="section-content">
                  <p className="font-semibold text-gray-900">{patient?.name}</p>
                  <p className="text-gray-600">{patient?.phone}</p>
                  {patient?.email && <p className="text-gray-600">{patient?.email}</p>}
                  {patient?.address && <p className="text-gray-600">{patient?.address}</p>}
                </div>
              </div>
              <div className="section text-left sm:text-right">
                <div className="mb-4">
                  <p className="section-title text-xs text-gray-500 uppercase mb-1">Invoice Date</p>
                  <p className="section-content font-medium">
                    {format(new Date(invoice.created_at), 'MMMM d, yyyy')}
                  </p>
                </div>
                {invoice.due_date && (
                  <div>
                    <p className="section-title text-xs text-gray-500 uppercase mb-1">Due Date</p>
                    <p className="section-content font-medium">
                      {format(new Date(invoice.due_date), 'MMMM d, yyyy')}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Items Table */}
            <table className="items-table w-full mb-8">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left p-3 text-xs text-gray-500 uppercase">Description</th>
                  <th className="text-center p-3 text-xs text-gray-500 uppercase">Qty</th>
                  <th className="text-right p-3 text-xs text-gray-500 uppercase">Unit Price</th>
                  <th className="text-right p-3 text-xs text-gray-500 uppercase">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items?.map((item, index) => (
                  <tr key={index} className="border-b">
                    <td className="p-3">{item.description}</td>
                    <td className="p-3 text-center">{item.quantity}</td>
                    <td className="p-3 text-right">Rs {item.unit_price?.toLocaleString()}</td>
                    <td className="p-3 text-right font-medium">Rs {item.total?.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="totals ml-auto w-full sm:w-64">
              <div className="totals-row flex justify-between py-2">
                <span className="text-gray-600">Subtotal</span>
                <span>Rs {invoice.subtotal?.toLocaleString()}</span>
              </div>
              {(invoice.discount ?? 0) > 0 && (
                <div className="totals-row flex justify-between py-2">
                  <span className="text-gray-600">Discount</span>
                  <span className="text-red-500">- Rs {invoice.discount?.toLocaleString()}</span>
                </div>
              )}
              {(invoice.tax ?? 0) > 0 && (
                <div className="totals-row flex justify-between py-2">
                  <span className="text-gray-600">Tax</span>
                  <span>Rs {invoice.tax?.toLocaleString()}</span>
                </div>
              )}
              <div className="totals-row total flex justify-between py-3 border-t-2 border-gray-900">
                <span className="font-bold text-lg">Total</span>
                <span className="font-bold text-lg text-cyan-600">Rs {invoice.total?.toLocaleString()}</span>
              </div>
              {invoice.paid_amount > 0 && invoice.status !== 'paid' && (
                <>
                  <div className="totals-row flex justify-between py-2">
                    <span className="text-gray-600">Paid</span>
                    <span className="text-green-600">Rs {invoice.paid_amount?.toLocaleString()}</span>
                  </div>
                  <div className="totals-row flex justify-between py-2">
                    <span className="text-gray-600">Balance Due</span>
                    <span className="font-semibold text-red-600">
                      Rs {(invoice.total - invoice.paid_amount)?.toLocaleString()}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Notes */}
            {invoice.notes && (
              <div className="mt-8 pt-6 border-t">
                <p className="text-xs text-gray-500 uppercase mb-2">Notes</p>
                <p className="text-gray-600 text-sm">{invoice.notes}</p>
              </div>
            )}

            {/* Footer */}
            <div className="footer mt-12 pt-6 border-t text-center text-gray-400 text-sm">
              <p>Thank you for choosing {CLINIC_INFO.name}</p>
              <p className="mt-1">{CLINIC_INFO.address} • {CLINIC_INFO.phone}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
