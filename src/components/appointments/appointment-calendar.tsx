'use client';

import { useState, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { AppointmentForm } from './appointment-form';
import { AppointmentDetails } from './appointment-details';
import { useSupabase, useActivityLog } from '@/hooks';
import { toast } from 'sonner';
import { APPOINTMENT_STATUS } from '@/lib/constants';
import type { Appointment } from '@/types';

export function AppointmentCalendar() {
  const supabase = useSupabase();
  const { logActivity } = useActivityLog();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  useEffect(() => {
    fetchAppointments();
  }, [currentDate]);

  const fetchAppointments = async () => {
    try {
      const start = format(monthStart, 'yyyy-MM-dd');
      const end = format(monthEnd, 'yyyy-MM-dd');

      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          patient:patient_id (name, phone),
          staff:staff_id (name)
        `)
        .gte('date', start)
        .lte('date', end)
        .order('start_time', { ascending: true });

      if (error) throw error;
      setAppointments(data || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getAppointmentsForDay = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return appointments.filter((apt) => apt.date === dateStr);
  };

  const handleSubmit = async (data: Omit<Appointment, 'id' | 'status' | 'created_at' | 'updated_at' | 'patient' | 'staff'>) => {
    setIsSubmitting(true);
    try {
      if (selectedAppointment) {
        const { error } = await supabase
          .from('appointments')
          .update(data)
          .eq('id', selectedAppointment.id);

        if (error) throw error;
        await logActivity('updated', 'appointment', selectedAppointment.id);
        toast.success('Appointment updated');
      } else {
        const { data: newApt, error } = await supabase
          .from('appointments')
          .insert({ ...data, status: 'scheduled' })
          .select()
          .single();

        if (error) throw error;
        await logActivity('created', 'appointment', newApt.id);
        toast.success('Appointment scheduled');
      }

      setIsFormOpen(false);
      setSelectedAppointment(undefined);
      fetchAppointments();
    } catch (error) {
      console.error('Error saving appointment:', error);
      toast.error('Failed to save appointment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (appointmentId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status })
        .eq('id', appointmentId);

      if (error) throw error;
      await logActivity('updated', 'appointment', appointmentId, { status });
      toast.success('Status updated');
      fetchAppointments();
      setIsDetailsOpen(false);
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    }
  };

  const openNewAppointment = (date?: Date) => {
    setSelectedAppointment(undefined);
    setSelectedDate(date || null);
    setIsFormOpen(true);
  };

  const openAppointmentDetails = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setIsDetailsOpen(true);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border p-3 sm:p-6">
      {/* Calendar Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 sm:mb-6">
        <div className="flex items-center gap-2 sm:gap-4">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
            {format(currentDate, 'MMMM yyyy')}
          </h2>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setCurrentDate(subMonths(currentDate, 1))}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-xs sm:text-sm"
              onClick={() => setCurrentDate(new Date())}
            >
              Today
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setCurrentDate(addMonths(currentDate, 1))}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <Button
          onClick={() => openNewAppointment()}
          className="bg-gradient-to-r from-cyan-500 to-blue-600 w-full sm:w-auto"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Appointment
        </Button>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-px bg-gray-200 rounded-lg overflow-hidden overflow-x-auto">
        {/* Day Headers */}
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
          <div key={i} className="bg-gray-50 p-1 sm:p-3 text-center text-xs sm:text-sm font-medium text-gray-500">
            <span className="hidden sm:inline">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i]}</span>
            <span className="sm:hidden">{day}</span>
          </div>
        ))}

        {/* Calendar Days */}
        {days.map((day) => {
          const dayAppointments = getAppointmentsForDay(day);
          const isToday = isSameDay(day, new Date());

          return (
            <div
              key={day.toISOString()}
              className={cn(
                'bg-white min-h-[60px] sm:min-h-[100px] p-1 sm:p-2 cursor-pointer hover:bg-gray-50 transition-colors',
                !isSameMonth(day, currentDate) && 'bg-gray-50'
              )}
              onClick={() => openNewAppointment(day)}
            >
              <div className={cn(
                'w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full text-xs sm:text-sm mb-1',
                isToday && 'bg-cyan-500 text-white font-semibold'
              )}>
                {format(day, 'd')}
              </div>
              <div className="space-y-0.5 sm:space-y-1">
                {dayAppointments.slice(0, 2).map((apt) => {
                  const status = APPOINTMENT_STATUS[apt.status as keyof typeof APPOINTMENT_STATUS];
                  return (
                    <div
                      key={apt.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        openAppointmentDetails(apt);
                      }}
                      className={cn(
                        'text-[10px] sm:text-xs p-0.5 sm:p-1 rounded truncate cursor-pointer',
                        status?.color || 'bg-gray-100'
                      )}
                    >
                      <span className="hidden sm:inline">{apt.start_time.slice(0, 5)} - </span>
                      {(apt.patient as unknown as { name: string })?.name?.split(' ')[0]}
                    </div>
                  );
                })}
                {dayAppointments.length > 2 && (
                  <Badge variant="secondary" className="text-[10px] sm:text-xs px-1">
                    +{dayAppointments.length - 2}
                  </Badge>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* New/Edit Appointment Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedAppointment ? 'Edit Appointment' : 'Schedule New Appointment'}
            </DialogTitle>
          </DialogHeader>
          <AppointmentForm
            appointment={selectedAppointment}
            onSubmit={handleSubmit}
            onCancel={() => setIsFormOpen(false)}
            isLoading={isSubmitting}
          />
        </DialogContent>
      </Dialog>

      {/* Appointment Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Appointment Details</DialogTitle>
          </DialogHeader>
          {selectedAppointment && (
            <AppointmentDetails
              appointment={selectedAppointment}
              onStatusChange={handleStatusChange}
              onEdit={() => {
                setIsDetailsOpen(false);
                setIsFormOpen(true);
              }}
              onClose={() => setIsDetailsOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
