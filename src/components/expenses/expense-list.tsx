'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Plus, Edit, Trash2, Wallet } from 'lucide-react';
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
import { ExpenseForm } from './expense-form';
import { useSupabase, useActivityLog } from '@/hooks';
import { toast } from 'sonner';
import type { Expense } from '@/types';

export function ExpenseList() {
  const supabase = useSupabase();
  const { logActivity } = useActivityLog();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filteredExpenses, setFilteredExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchExpenses();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      setFilteredExpenses(
        expenses.filter(
          (e) =>
            e.category.toLowerCase().includes(query) ||
            e.description.toLowerCase().includes(query)
        )
      );
    } else {
      setFilteredExpenses(expenses);
    }
  }, [searchQuery, expenses]);

  const fetchExpenses = async () => {
    try {
      const { data, error } = await supabase
        .from('expenses')
        .select(`*, staff:staff_id (name)`)
        .order('date', { ascending: false });

      if (error) throw error;
      setExpenses(data || []);
      setFilteredExpenses(data || []);
    } catch (error) {
      console.error('Error fetching expenses:', error);
      toast.error('Failed to load expenses');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (data: { category: string; description: string; amount: number; date: string }) => {
    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      if (selectedExpense) {
        const { error } = await supabase
          .from('expenses')
          .update(data)
          .eq('id', selectedExpense.id);

        if (error) throw error;
        await logActivity('updated', 'expense', selectedExpense.id, { category: data.category });
        toast.success('Expense updated');
      } else {
        const { data: newExpense, error } = await supabase
          .from('expenses')
          .insert({ ...data, staff_id: user.id })
          .select()
          .single();

        if (error) throw error;
        await logActivity('created', 'expense', newExpense.id, { category: data.category });
        toast.success('Expense added');
      }

      setIsDialogOpen(false);
      setSelectedExpense(undefined);
      fetchExpenses();
    } catch (error) {
      console.error('Error saving expense:', error);
      toast.error('Failed to save expense');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (expense: Expense) => {
    if (!confirm('Are you sure you want to delete this expense?')) return;

    try {
      const { error } = await supabase
        .from('expenses')
        .delete()
        .eq('id', expense.id);

      if (error) throw error;
      await logActivity('deleted', 'expense', expense.id, { category: expense.category });
      toast.success('Expense deleted');
      fetchExpenses();
    } catch (error) {
      console.error('Error deleting expense:', error);
      toast.error('Failed to delete expense');
    }
  };

  const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  const columns = [
    {
      key: 'date',
      header: 'Date',
      cell: (expense: Expense) => (
        <span className="text-sm text-gray-600">
          {format(new Date(expense.date), 'MMM d, yyyy')}
        </span>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      cell: (expense: Expense) => (
        <Badge variant="secondary">{expense.category}</Badge>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      cell: (expense: Expense) => (
        <p className="text-sm text-gray-700 max-w-xs truncate">{expense.description}</p>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      cell: (expense: Expense) => (
        <span className="font-medium text-gray-900">
          Rs {expense.amount.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'staff',
      header: 'Added By',
      cell: (expense: Expense) => (
        <span className="text-sm text-gray-500">
          {(expense.staff as unknown as { name: string })?.name || '-'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (expense: Expense) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">•••</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => {
              setSelectedExpense(expense);
              setIsDialogOpen(true);
            }}>
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleDelete(expense)} className="text-red-600">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      className: 'w-[50px]',
    },
  ];

  return (
    <div>
      <PageHeader
        title="Expenses"
        description="Track daily and miscellaneous expenses"
        action={{
          label: 'Add Expense',
          icon: Plus,
          onClick: () => {
            setSelectedExpense(undefined);
            setIsDialogOpen(true);
          },
        }}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search expenses..."
        />
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border">
          <Wallet className="w-5 h-5 text-cyan-600" />
          <span className="text-sm text-gray-500">Total:</span>
          <span className="font-semibold text-gray-900">
            Rs {totalExpenses.toLocaleString()}
          </span>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredExpenses}
        isLoading={isLoading}
        emptyMessage="No expenses found"
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {selectedExpense ? 'Edit Expense' : 'Add New Expense'}
            </DialogTitle>
          </DialogHeader>
          <ExpenseForm
            expense={selectedExpense}
            onSubmit={handleSubmit}
            onCancel={() => setIsDialogOpen(false)}
            isLoading={isSubmitting}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
