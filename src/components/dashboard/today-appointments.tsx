'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { Calendar, Clock, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useSupabase } from '@/hooks';
import { APPOINTMENT_STATUS } from '@/lib/constants';
import { getLocalDateString } from '@/lib/date-utils';
import type { Appointment } from '@/types';

export function TodayAppointments() {
  const supabase = useSupabase();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const today = getLocalDateString();
        const { data, error } = await supabase
          .from('appointments')
          .select(`
            *,
            patient:patient_id (name, phone),
            staff:staff_id (name)
          `)
          .eq('date', today)
          .order('start_time', { ascending: true });

        if (error) throw error;
        setAppointments(data || []);
      } catch (error) {
        console.error('Error fetching appointments:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAppointments();
  }, [supabase]);

  return (
    <Card>
      <CardHeader className="pb-2 sm:pb-3 px-3 sm:px-6">
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
          <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-600" />
          <span className="hidden xs:inline">Today&apos;s</span> Appointments
          <Badge variant="secondary" className="ml-auto text-xs">
            {format(new Date(), 'MMM d')}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-3 sm:px-6">
        <ScrollArea className="h-[250px] sm:h-[300px] pr-2 sm:pr-4">
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="p-3 border rounded-lg animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-1/3 mb-2" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p>No appointments scheduled for today</p>
            </div>
          ) : (
            <div className="space-y-3">
              {appointments.map((appointment) => {
                const status = APPOINTMENT_STATUS[appointment.status as keyof typeof APPOINTMENT_STATUS];
                return (
                  <div
                    key={appointment.id}
                    className="p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="font-medium text-gray-900">
                          {(appointment.patient as unknown as { name: string })?.name}
                        </span>
                      </div>
                      <Badge className={status?.color || 'bg-gray-100'}>
                        {status?.label || appointment.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {appointment.start_time.slice(0, 5)} - {appointment.end_time.slice(0, 5)}
                      </div>
                      <span>•</span>
                      <span>{appointment.service_type}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      Dr. {(appointment.staff as unknown as { name: string })?.name}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
