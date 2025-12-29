'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { MessageSquare, Phone, Mail, Calendar } from 'lucide-react';
import { Header } from '@/components/dashboard';
import { Button } from '@/components/ui/button';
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
import { SearchInput } from '@/components/shared/search-input';
import { useSupabase, useActivityLog } from '@/hooks';
import { toast } from 'sonner';
import { INQUIRY_STATUS } from '@/lib/constants';
import type { Inquiry } from '@/types';

export default function InquiriesPage() {
  const supabase = useSupabase();
  const { logActivity } = useActivityLog();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [filteredInquiries, setFilteredInquiries] = useState<Inquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchInquiries();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      setFilteredInquiries(
        inquiries.filter(
          (inq) =>
            inq.name.toLowerCase().includes(query) ||
            inq.phone.includes(query)
        )
      );
    } else {
      setFilteredInquiries(inquiries);
    }
  }, [searchQuery, inquiries]);

  const fetchInquiries = async () => {
    try {
      const { data, error } = await supabase
        .from('inquiries')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInquiries(data || []);
      setFilteredInquiries(data || []);
    } catch (error) {
      console.error('Error fetching inquiries:', error);
      toast.error('Failed to load inquiries');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (inquiry: Inquiry, status: string) => {
    try {
      const { error } = await supabase
        .from('inquiries')
        .update({ status })
        .eq('id', inquiry.id);

      if (error) throw error;
      await logActivity('updated', 'inquiry', inquiry.id, { status });
      toast.success('Status updated');
      fetchInquiries();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Contact',
      cell: (inquiry: Inquiry) => (
        <div>
          <p className="font-medium text-gray-900">{inquiry.name}</p>
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <Phone className="w-3 h-3" />
            {inquiry.phone}
          </div>
          {inquiry.email && (
            <div className="flex items-center gap-1 text-sm text-gray-500">
              <Mail className="w-3 h-3" />
              {inquiry.email}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'service',
      header: 'Service',
      cell: (inquiry: Inquiry) => (
        <span className="text-sm text-gray-600">
          {inquiry.service_interested || '-'}
        </span>
      ),
    },
    {
      key: 'preferred',
      header: 'Preferred Time',
      cell: (inquiry: Inquiry) => (
        <div className="text-sm text-gray-600">
          {inquiry.preferred_date && (
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {format(new Date(inquiry.preferred_date), 'MMM d, yyyy')}
            </div>
          )}
          {inquiry.preferred_time && (
            <span className="capitalize">{inquiry.preferred_time}</span>
          )}
        </div>
      ),
    },
    {
      key: 'message',
      header: 'Message',
      cell: (inquiry: Inquiry) => (
        <p className="text-sm text-gray-600 max-w-xs truncate">
          {inquiry.message || '-'}
        </p>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (inquiry: Inquiry) => {
        const status = INQUIRY_STATUS[inquiry.status as keyof typeof INQUIRY_STATUS];
        return (
          <Select
            value={inquiry.status}
            onValueChange={(value) => handleStatusChange(inquiry, value)}
          >
            <SelectTrigger className="w-[130px] h-8">
              <Badge className={status?.color || 'bg-gray-100'}>
                {status?.label || inquiry.status}
              </Badge>
            </SelectTrigger>
            <SelectContent>
              {Object.entries(INQUIRY_STATUS).map(([key, value]) => (
                <SelectItem key={key} value={key}>
                  {value.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      },
    },
    {
      key: 'date',
      header: 'Received',
      cell: (inquiry: Inquiry) => (
        <span className="text-sm text-gray-500">
          {format(new Date(inquiry.created_at), 'MMM d, yyyy')}
        </span>
      ),
    },
  ];

  const newCount = inquiries.filter((i) => i.status === 'new').length;

  return (
    <>
      <Header title="Inquiries" />
      <div className="p-6">
        <PageHeader
          title="Patient Inquiries"
          description="Manage inquiries from the website contact form"
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by name or phone..."
          />
          {newCount > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-lg border border-blue-200">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-blue-600">
                <strong>{newCount}</strong> new inquiries
              </span>
            </div>
          )}
        </div>

        <DataTable
          columns={columns}
          data={filteredInquiries}
          isLoading={isLoading}
          emptyMessage="No inquiries found"
        />
      </div>
    </>
  );
}
