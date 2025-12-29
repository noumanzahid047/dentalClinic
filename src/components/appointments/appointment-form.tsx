'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Plus, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PhoneInput } from '@/components/shared/phone-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useSupabase, useActivityLog } from '@/hooks';
import { SERVICES } from '@/lib/constants';
import { toast } from 'sonner';
import type { Appointment, Patient, Staff } from '@/types';

const appointmentSchema = z.object({
  patient_id: z.string().min(1, 'Please select a patient'),
  staff_id: z.string().min(1, 'Please select a doctor'),
  date: z.string().min(1, 'Please select a date'),
  start_time: z.string().min(1, 'Please select start time'),
  end_time: z.string().min(1, 'Please select end time'),
  service_type: z.string().min(1, 'Please select a service'),
  notes: z.string().optional(),
});

type AppointmentFormData = z.infer<typeof appointmentSchema>;

interface AppointmentFormProps {
  appointment?: Appointment;
  onSubmit: (data: AppointmentFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function AppointmentForm({ appointment, onSubmit, onCancel, isLoading }: AppointmentFormProps) {
  const supabase = useSupabase();
  const { logActivity } = useActivityLog();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Staff[]>([]);
  const [isAddPatientOpen, setIsAddPatientOpen] = useState(false);
  const [isAddingPatient, setIsAddingPatient] = useState(false);
  const [newPatient, setNewPatient] = useState({ name: '', phone: '' });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      patient_id: appointment?.patient_id || '',
      staff_id: appointment?.staff_id || '',
      date: appointment?.date || '',
      start_time: appointment?.start_time?.slice(0, 5) || '',
      end_time: appointment?.end_time?.slice(0, 5) || '',
      service_type: appointment?.service_type || '',
      notes: appointment?.notes || '',
    },
  });

  const fetchPatients = async () => {
    const { data } = await supabase.from('patients').select('*').order('name');
    setPatients(data || []);
    return data || [];
  };

  useEffect(() => {
    const fetchData = async () => {
      const [patientsRes, staffRes] = await Promise.all([
        supabase.from('patients').select('*').order('name'),
        supabase.from('staff').select('*').eq('role', 'doctor').eq('is_active', true),
      ]);

      setPatients(patientsRes.data || []);
      setDoctors(staffRes.data || []);
    };

    fetchData();
  }, [supabase]);

  const handleAddPatient = async () => {
    if (!newPatient.name || !newPatient.phone) {
      toast.error('Please enter patient name and phone');
      return;
    }

    setIsAddingPatient(true);
    try {
      const { data, error } = await supabase
        .from('patients')
        .insert({ name: newPatient.name, phone: newPatient.phone })
        .select()
        .single();

      if (error) throw error;

      await logActivity('created', 'patient', data.id, { name: data.name });
      toast.success('Patient added successfully');
      
      // Refresh patients list and select the new patient
      await fetchPatients();
      setValue('patient_id', data.id);
      
      setNewPatient({ name: '', phone: '' });
      setIsAddPatientOpen(false);
    } catch (error) {
      console.error('Error adding patient:', error);
      toast.error('Failed to add patient');
    } finally {
      setIsAddingPatient(false);
    }
  };

  const watchedPatientId = watch('patient_id');
  const watchedStaffId = watch('staff_id');
  const watchedServiceType = watch('service_type');
  const watchedStartTime = watch('start_time');
  const watchedEndTime = watch('end_time');

  // Auto-set end time to 15 minutes after start time
  const addMinutesToTime = (time: string, minutes: number): string => {
    if (!time) return '';
    const [hours, mins] = time.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, mins + minutes, 0, 0);
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  // Watch start_time and auto-update end_time
  useEffect(() => {
    if (watchedStartTime && !appointment) {
      const newEndTime = addMinutesToTime(watchedStartTime, 15);
      if (newEndTime && (!watchedEndTime || watchedEndTime < watchedStartTime)) {
        setValue('end_time', newEndTime);
      }
    }
  }, [watchedStartTime, setValue, appointment, watchedEndTime]);

  // Handle start time change with auto end time
  const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newStartTime = e.target.value;
    setValue('start_time', newStartTime);
    
    // Auto-set end time to 15 minutes later
    if (newStartTime) {
      const newEndTime = addMinutesToTime(newStartTime, 15);
      setValue('end_time', newEndTime);
    }
  };

  return (
    <>
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>
              Patient <span className="text-red-500">*</span>
            </Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 text-xs text-cyan-600 hover:text-cyan-700"
              onClick={() => setIsAddPatientOpen(true)}
            >
              <UserPlus className="w-3 h-3 mr-1" />
              Add New
            </Button>
          </div>
          <Select
            value={watchedPatientId}
            onValueChange={(value) => setValue('patient_id', value)}
          >
            <SelectTrigger className={errors.patient_id ? 'border-red-500' : ''}>
              <SelectValue placeholder="Select patient" />
            </SelectTrigger>
            <SelectContent>
              {patients.length === 0 ? (
                <div className="p-2 text-center text-sm text-gray-500">
                  No patients found.{' '}
                  <button
                    type="button"
                    className="text-cyan-600 hover:underline"
                    onClick={() => setIsAddPatientOpen(true)}
                  >
                    Add one
                  </button>
                </div>
              ) : (
                patients.map((patient) => (
                  <SelectItem key={patient.id} value={patient.id}>
                    {patient.name} - {patient.phone}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          {errors.patient_id && (
            <p className="text-sm text-red-500">{errors.patient_id.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label>
            Doctor <span className="text-red-500">*</span>
          </Label>
          <Select
            value={watchedStaffId}
            onValueChange={(value) => setValue('staff_id', value)}
          >
            <SelectTrigger className={errors.staff_id ? 'border-red-500' : ''}>
              <SelectValue placeholder="Select doctor" />
            </SelectTrigger>
            <SelectContent>
              {doctors.map((doctor) => (
                <SelectItem key={doctor.id} value={doctor.id}>
                  {doctor.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.staff_id && (
            <p className="text-sm text-red-500">{errors.staff_id.message}</p>
          )}
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="date">
            Date <span className="text-red-500">*</span>
          </Label>
          <Input
            id="date"
            type="date"
            {...register('date')}
            className={errors.date ? 'border-red-500' : ''}
          />
          {errors.date && (
            <p className="text-sm text-red-500">{errors.date.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="start_time">
            Start Time <span className="text-red-500">*</span>
          </Label>
          <Input
            id="start_time"
            type="time"
            value={watchedStartTime || ''}
            onChange={handleStartTimeChange}
            className={errors.start_time ? 'border-red-500' : ''}
          />
          {errors.start_time && (
            <p className="text-sm text-red-500">{errors.start_time.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="end_time">
            End Time <span className="text-red-500">*</span>
          </Label>
          <Input
            id="end_time"
            type="time"
            value={watchedEndTime || ''}
            onChange={(e) => setValue('end_time', e.target.value)}
            min={watchedStartTime || undefined}
            className={errors.end_time ? 'border-red-500' : ''}
          />
          {errors.end_time && (
            <p className="text-sm text-red-500">{errors.end_time.message}</p>
          )}
          {watchedStartTime && (
            <p className="text-xs text-gray-500">Default: 15 min after start</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label>
          Service Type <span className="text-red-500">*</span>
        </Label>
        <Select
          value={watchedServiceType}
          onValueChange={(value) => setValue('service_type', value)}
        >
          <SelectTrigger className={errors.service_type ? 'border-red-500' : ''}>
            <SelectValue placeholder="Select service" />
          </SelectTrigger>
          <SelectContent>
            {SERVICES.map((service) => (
              <SelectItem key={service.id} value={service.name}>
                {service.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.service_type && (
          <p className="text-sm text-red-500">{errors.service_type.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          placeholder="Any additional notes..."
          rows={3}
          {...register('notes')}
        />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
          className="bg-gradient-to-r from-cyan-500 to-blue-600"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : appointment ? (
            'Update Appointment'
          ) : (
            'Schedule Appointment'
          )}
        </Button>
      </div>
    </form>

    {/* Add New Patient Dialog */}
    <Dialog open={isAddPatientOpen} onOpenChange={setIsAddPatientOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Patient</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new-patient-name">
              Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="new-patient-name"
              placeholder="Patient name"
              value={newPatient.name}
              onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-patient-phone">
              Phone <span className="text-red-500">*</span>
            </Label>
            <PhoneInput
              id="new-patient-phone"
              value={newPatient.phone}
              onChange={(value) => setNewPatient({ ...newPatient, phone: value })}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setNewPatient({ name: '', phone: '' });
                setIsAddPatientOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleAddPatient}
              disabled={isAddingPatient}
              className="bg-gradient-to-r from-cyan-500 to-blue-600"
            >
              {isAddingPatient ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                'Add Patient'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
}
