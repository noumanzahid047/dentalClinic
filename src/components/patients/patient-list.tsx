'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { Plus, Phone, Mail, Eye, Edit, Trash2 } from 'lucide-react';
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
import { PatientForm } from './patient-form';
import { useSupabase, useActivityLog } from '@/hooks';
import { toast } from 'sonner';
import type { Patient } from '@/types';

export function PatientList() {
  const router = useRouter();
  const supabase = useSupabase();
  const { logActivity } = useActivityLog();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      setFilteredPatients(
        patients.filter(
          (p) =>
            p.name.toLowerCase().includes(query) ||
            p.phone.includes(query)
        )
      );
    } else {
      setFilteredPatients(patients);
    }
  }, [searchQuery, patients]);

  const fetchPatients = async () => {
    try {
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPatients(data || []);
      setFilteredPatients(data || []);
    } catch (error) {
      console.error('Error fetching patients:', error);
      toast.error('Failed to load patients');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (data: Omit<Patient, 'id' | 'created_at' | 'updated_at'>) => {
    setIsSubmitting(true);
    try {
      if (selectedPatient) {
        const { error } = await supabase
          .from('patients')
          .update(data)
          .eq('id', selectedPatient.id);

        if (error) throw error;
        await logActivity('updated', 'patient', selectedPatient.id, { name: data.name });
        toast.success('Patient updated successfully');
      } else {
        const { data: newPatient, error } = await supabase
          .from('patients')
          .insert(data)
          .select()
          .single();

        if (error) throw error;
        await logActivity('created', 'patient', newPatient.id, { name: data.name });
        toast.success('Patient added successfully');
      }

      setIsDialogOpen(false);
      setSelectedPatient(undefined);
      fetchPatients();
    } catch (error) {
      console.error('Error saving patient:', error);
      toast.error('Failed to save patient');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (patient: Patient) => {
    if (!confirm(`Are you sure you want to delete ${patient.name}?`)) return;

    try {
      const { error } = await supabase
        .from('patients')
        .delete()
        .eq('id', patient.id);

      if (error) throw error;
      await logActivity('deleted', 'patient', patient.id, { name: patient.name });
      toast.success('Patient deleted successfully');
      fetchPatients();
    } catch (error) {
      console.error('Error deleting patient:', error);
      toast.error('Failed to delete patient');
    }
  };

  const openEditDialog = (patient: Patient) => {
    setSelectedPatient(patient);
    setIsDialogOpen(true);
  };

  const openNewDialog = () => {
    setSelectedPatient(undefined);
    setIsDialogOpen(true);
  };

  const columns = [
    {
      key: 'name',
      header: 'Patient',
      cell: (patient: Patient) => (
        <div>
          <p className="font-medium text-gray-900">{patient.name}</p>
          {patient.gender && (
            <Badge variant="secondary" className="text-xs mt-1">
              {patient.gender}
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      cell: (patient: Patient) => (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-sm">
            <Phone className="w-3.5 h-3.5 text-gray-400" />
            {patient.phone}
          </div>
          {patient.email && (
            <div className="flex items-center gap-1.5 text-sm text-gray-500">
              <Mail className="w-3.5 h-3.5 text-gray-400" />
              {patient.email}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'dob',
      header: 'Date of Birth',
      cell: (patient: Patient) => (
        <span className="text-sm text-gray-600">
          {patient.date_of_birth
            ? format(new Date(patient.date_of_birth), 'MMM d, yyyy')
            : '-'}
        </span>
      ),
    },
    {
      key: 'created',
      header: 'Registered',
      cell: (patient: Patient) => (
        <span className="text-sm text-gray-500">
          {format(new Date(patient.created_at), 'MMM d, yyyy')}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (patient: Patient) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              •••
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => router.push(`/dashboard/patients/${patient.id}`)}>
              <Eye className="w-4 h-4 mr-2" />
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => openEditDialog(patient)}>
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleDelete(patient)}
              className="text-red-600"
            >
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
        title="Patients"
        description="Manage patient records and information"
        action={{
          label: 'Add Patient',
          icon: Plus,
          onClick: openNewDialog,
        }}
      />

      <div className="mb-4">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by name or phone..."
        />
      </div>

      <DataTable
        columns={columns}
        data={filteredPatients}
        isLoading={isLoading}
        emptyMessage="No patients found"
        onRowClick={(patient) => router.push(`/dashboard/patients/${patient.id}`)}
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedPatient ? 'Edit Patient' : 'Add New Patient'}
            </DialogTitle>
          </DialogHeader>
          <PatientForm
            patient={selectedPatient}
            onSubmit={handleSubmit}
            onCancel={() => setIsDialogOpen(false)}
            isLoading={isSubmitting}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
