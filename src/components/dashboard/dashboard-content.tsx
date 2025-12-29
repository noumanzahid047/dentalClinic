'use client';

import { useEffect, useState } from 'react';
import { Users, Calendar, Receipt, Wallet, MessageSquare, TrendingUp } from 'lucide-react';
import { useSupabase } from '@/hooks';
import { getLocalDateString, getFirstDayOfMonth } from '@/lib/date-utils';
import { StatsCard, RecentActivity } from '@/components/dashboard';
import { TodayAppointments } from './today-appointments';

interface DashboardStats {
  totalPatients: number;
  todayAppointments: number;
  pendingInquiries: number;
  monthlyRevenue: number;
  monthlyExpenses: number;
  unpaidInvoices: number;
}

export function DashboardContent() {
  const supabase = useSupabase();
  const [stats, setStats] = useState<DashboardStats>({
    totalPatients: 0,
    todayAppointments: 0,
    pendingInquiries: 0,
    monthlyRevenue: 0,
    monthlyExpenses: 0,
    unpaidInvoices: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const today = getLocalDateString();
        const startOfMonth = getFirstDayOfMonth();

        const [
          patientsRes,
          appointmentsRes,
          inquiriesRes,
          invoicesRes,
          expensesRes,
        ] = await Promise.all([
          supabase.from('patients').select('id', { count: 'exact', head: true }),
          supabase.from('appointments').select('id', { count: 'exact', head: true }).eq('date', today),
          supabase.from('inquiries').select('id', { count: 'exact', head: true }).eq('status', 'new'),
          supabase.from('invoices').select('total, status, paid_amount').gte('created_at', startOfMonth),
          supabase.from('expenses').select('amount').gte('date', startOfMonth),
        ]);

        const monthlyRevenue = invoicesRes.data?.reduce((sum, inv) => sum + (inv.paid_amount || 0), 0) || 0;
        const monthlyExpenses = expensesRes.data?.reduce((sum, exp) => sum + (exp.amount || 0), 0) || 0;
        const unpaidInvoices = invoicesRes.data?.filter(inv => inv.status !== 'paid' && inv.status !== 'cancelled').length || 0;

        setStats({
          totalPatients: patientsRes.count || 0,
          todayAppointments: appointmentsRes.count || 0,
          pendingInquiries: inquiriesRes.count || 0,
          monthlyRevenue,
          monthlyExpenses,
          unpaidInvoices,
        });
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [supabase]);

  if (isLoading) {
    return (
      <div className="p-3 sm:p-6">
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4 mb-4 sm:mb-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border animate-pulse">
              <div className="h-3 sm:h-4 bg-gray-200 rounded w-16 sm:w-20 mb-2" />
              <div className="h-6 sm:h-8 bg-gray-200 rounded w-12 sm:w-16" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4 mb-4 sm:mb-6">
        <StatsCard
          title="Patients"
          value={stats.totalPatients}
          icon={Users}
        />
        <StatsCard
          title="Today"
          value={stats.todayAppointments}
          icon={Calendar}
        />
        <StatsCard
          title="Inquiries"
          value={stats.pendingInquiries}
          icon={MessageSquare}
        />
        <StatsCard
          title="Revenue"
          value={`Rs ${stats.monthlyRevenue.toLocaleString()}`}
          icon={TrendingUp}
        />
        <StatsCard
          title="Expenses"
          value={`Rs ${stats.monthlyExpenses.toLocaleString()}`}
          icon={Wallet}
        />
        <StatsCard
          title="Unpaid"
          value={stats.unpaidInvoices}
          icon={Receipt}
        />
      </div>

      {/* Content Grid */}
      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
        <TodayAppointments />
        <RecentActivity />
      </div>
    </div>
  );
}
