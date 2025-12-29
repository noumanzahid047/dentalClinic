'use client';

import { format } from 'date-fns';
import { Calendar, Clock, User, Stethoscope, Edit, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { APPOINTMENT_STATUS } from '@/lib/constants';
import type { Appointment } from '@/types';

interface AppointmentDetailsProps {
  appointment: Appointment;
  onStatusChange: (appointmentId: string, status: string) => void;
  onEdit: () => void;
  onClose: () => void;
}

export function AppointmentDetails({
  appointment,
  onStatusChange,
  onEdit,
  onClose,
}: AppointmentDetailsProps) {
  const status = APPOINTMENT_STATUS[appointment.status as keyof typeof APPOINTMENT_STATUS];
  const patient = appointment.patient as unknown as { name: string; phone: string };
  const staff = appointment.staff as unknown as { name: string };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Badge className={status?.color || 'bg-gray-100'}>
          {status?.label || appointment.status}
        </Badge>
        <Button variant="ghost" size="sm" onClick={onEdit}>
          <Edit className="w-4 h-4 mr-1" />
          Edit
        </Button>
      </div>

      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <User className="w-5 h-5 text-gray-400 mt-0.5" />
          <div>
            <p className="font-medium text-gray-900">{patient?.name}</p>
            <p className="text-sm text-gray-500">{patient?.phone}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-gray-400" />
          <p className="text-gray-700">
            {format(new Date(appointment.date), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 text-gray-400" />
          <p className="text-gray-700">
            {appointment.start_time.slice(0, 5)} - {appointment.end_time.slice(0, 5)}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Stethoscope className="w-5 h-5 text-gray-400" />
          <p className="text-gray-700">{appointment.service_type}</p>
        </div>

        <div className="flex items-center gap-3">
          <User className="w-5 h-5 text-gray-400" />
          <p className="text-gray-700">Dr. {staff?.name}</p>
        </div>

        {appointment.notes && (
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
            <p className="text-gray-600 text-sm">{appointment.notes}</p>
          </div>
        )}
      </div>

      <Separator />

      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-700">Update Status</p>
        <Select
          value={appointment.status}
          onValueChange={(value) => onStatusChange(appointment.id, value)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(APPOINTMENT_STATUS).map(([key, value]) => (
              <SelectItem key={key} value={key}>
                {value.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-end">
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  );
}
