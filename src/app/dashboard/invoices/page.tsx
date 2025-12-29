import { Header } from '@/components/dashboard';
import { InvoiceList } from '@/components/invoices';

export default function InvoicesPage() {
  return (
    <>
      <Header title="Invoices" />
      <div className="p-3 sm:p-6">
        <InvoiceList />
      </div>
    </>
  );
}
