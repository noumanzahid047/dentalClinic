import { Header } from '@/components/dashboard';
import { ExpenseList } from '@/components/expenses';

export default function ExpensesPage() {
  return (
    <>
      <Header title="Expenses" />
      <div className="p-6">
        <ExpenseList />
      </div>
    </>
  );
}
