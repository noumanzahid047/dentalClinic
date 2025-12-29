'use client';

import { useState, useEffect } from 'react';
import { format, formatDistanceToNow } from 'date-fns';
import { Activity, Filter } from 'lucide-react';
import { Header } from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DataTable } from '@/components/shared/data-table';
import { PageHeader } from '@/components/shared/page-header';
import { useSupabase } from '@/hooks';
import { toast } from 'sonner';
import type { ActivityLog } from '@/types';

const actionColors: Record<string, string> = {
  created: 'bg-green-100 text-green-700',
  updated: 'bg-blue-100 text-blue-700',
  deleted: 'bg-red-100 text-red-700',
};

const entityTypes = [
  { value: 'all', label: 'All Types' },
  { value: 'patient', label: 'Patients' },
  { value: 'appointment', label: 'Appointments' },
  { value: 'treatment', label: 'Treatments' },
  { value: 'prescription', label: 'Prescriptions' },
  { value: 'invoice', label: 'Invoices' },
  { value: 'expense', label: 'Expenses' },
  { value: 'staff', label: 'Staff' },
  { value: 'inquiry', label: 'Inquiries' },
];

export default function ActivityPage() {
  const supabase = useSupabase();
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [filteredActivities, setFilteredActivities] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [entityFilter, setEntityFilter] = useState('all');

  useEffect(() => {
    fetchActivities();
  }, []);

  useEffect(() => {
    if (entityFilter === 'all') {
      setFilteredActivities(activities);
    } else {
      setFilteredActivities(activities.filter((a) => a.entity_type === entityFilter));
    }
  }, [entityFilter, activities]);

  const fetchActivities = async () => {
    try {
      const { data, error } = await supabase
        .from('activity_logs')
        .select(`*, staff:staff_id (name, email)`)
        .order('created_at', { ascending: false })
        .limit(500);

      if (error) throw error;
      setActivities(data || []);
      setFilteredActivities(data || []);
    } catch (error) {
      console.error('Error fetching activities:', error);
      toast.error('Failed to load activity log');
    } finally {
      setIsLoading(false);
    }
  };

  const getActionColor = (action: string) => {
    if (action.toLowerCase().includes('created')) return actionColors.created;
    if (action.toLowerCase().includes('updated')) return actionColors.updated;
    if (action.toLowerCase().includes('deleted')) return actionColors.deleted;
    return 'bg-gray-100 text-gray-700';
  };

  const columns = [
    {
      key: 'timestamp',
      header: 'Time',
      cell: (activity: ActivityLog) => (
        <div>
          <p className="text-sm text-gray-900">
            {format(new Date(activity.created_at), 'MMM d, yyyy')}
          </p>
          <p className="text-xs text-gray-500">
            {format(new Date(activity.created_at), 'h:mm a')}
          </p>
        </div>
      ),
    },
    {
      key: 'user',
      header: 'User',
      cell: (activity: ActivityLog) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white text-xs font-medium">
            {(activity.staff as unknown as { name: string })?.name?.charAt(0) || '?'}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">
              {(activity.staff as unknown as { name: string })?.name || 'Unknown'}
            </p>
            <p className="text-xs text-gray-500">
              {(activity.staff as unknown as { email: string })?.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      cell: (activity: ActivityLog) => (
        <Badge className={getActionColor(activity.action)}>
          {activity.action}
        </Badge>
      ),
    },
    {
      key: 'entity',
      header: 'Entity',
      cell: (activity: ActivityLog) => (
        <div>
          <Badge variant="outline" className="capitalize">
            {activity.entity_type}
          </Badge>
        </div>
      ),
    },
    {
      key: 'details',
      header: 'Details',
      cell: (activity: ActivityLog) => (
        <p className="text-sm text-gray-600 max-w-xs truncate">
          {activity.details ? JSON.stringify(activity.details) : '-'}
        </p>
      ),
    },
    {
      key: 'relative',
      header: '',
      cell: (activity: ActivityLog) => (
        <span className="text-xs text-gray-400">
          {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
        </span>
      ),
    },
  ];

  return (
    <>
      <Header title="Activity Log" />
      <div className="p-6">
        <PageHeader
          title="Activity Log"
          description="Track all system activities and changes"
        />

        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <Select value={entityFilter} onValueChange={setEntityFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                {entityTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="text-sm text-gray-500">
            Showing {filteredActivities.length} activities
          </div>
        </div>

        <DataTable
          columns={columns}
          data={filteredActivities}
          isLoading={isLoading}
          emptyMessage="No activity logs found"
        />
      </div>
    </>
  );
}
