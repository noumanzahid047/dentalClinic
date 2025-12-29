'use client';

import { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';
import { Plus, Upload, Eye, Trash2, FileText, Download } from 'lucide-react';
import { Header } from '@/components/dashboard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DataTable } from '@/components/shared/data-table';
import { PageHeader } from '@/components/shared/page-header';
import { SearchInput } from '@/components/shared/search-input';
import { useSupabase, useActivityLog } from '@/hooks';
import { toast } from 'sonner';
import type { Prescription, Patient, Staff } from '@/types';

export default function PrescriptionsPage() {
  const supabase = useSupabase();
  const { logActivity } = useActivityLog();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [filteredPrescriptions, setFilteredPrescriptions] = useState<Prescription[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Staff[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    patient_id: '',
    staff_id: '',
    notes: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      setFilteredPrescriptions(
        prescriptions.filter(
          (p) =>
            (p.patient as unknown as { name: string })?.name?.toLowerCase().includes(query) ||
            p.file_name.toLowerCase().includes(query)
        )
      );
    } else {
      setFilteredPrescriptions(prescriptions);
    }
  }, [searchQuery, prescriptions]);

  const fetchData = async () => {
    try {
      const [prescriptionsRes, patientsRes, staffRes] = await Promise.all([
        supabase.from('prescriptions').select(`*, patient:patient_id (name, phone), staff:staff_id (name)`).order('created_at', { ascending: false }),
        supabase.from('patients').select('*').order('name'),
        supabase.from('staff').select('*').eq('role', 'doctor').eq('is_active', true),
      ]);

      setPrescriptions(prescriptionsRes.data || []);
      setFilteredPrescriptions(prescriptionsRes.data || []);
      setPatients(patientsRes.data || []);
      setDoctors(staffRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error('Please select a file to upload');
      return;
    }
    if (!formData.patient_id || !formData.staff_id) {
      toast.error('Please select patient and doctor');
      return;
    }

    setIsSubmitting(true);

    try {
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `prescriptions/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('prescriptions')
        .upload(filePath, selectedFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('prescriptions')
        .getPublicUrl(filePath);

      const { data: newPrescription, error } = await supabase
        .from('prescriptions')
        .insert({
          patient_id: formData.patient_id,
          staff_id: formData.staff_id,
          file_url: publicUrl,
          file_name: selectedFile.name,
          notes: formData.notes || null,
        })
        .select()
        .single();

      if (error) throw error;
      await logActivity('created', 'prescription', newPrescription.id);
      toast.success('Prescription uploaded');

      setIsDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error uploading prescription:', error);
      toast.error('Failed to upload prescription');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (prescription: Prescription) => {
    if (!confirm('Are you sure you want to delete this prescription?')) return;

    try {
      const { error } = await supabase
        .from('prescriptions')
        .delete()
        .eq('id', prescription.id);

      if (error) throw error;
      await logActivity('deleted', 'prescription', prescription.id);
      toast.success('Prescription deleted');
      fetchData();
    } catch (error) {
      console.error('Error deleting prescription:', error);
      toast.error('Failed to delete prescription');
    }
  };

  const resetForm = () => {
    setFormData({ patient_id: '', staff_id: '', notes: '' });
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const columns = [
    {
      key: 'patient',
      header: 'Patient',
      cell: (prescription: Prescription) => (
        <div>
          <p className="font-medium text-gray-900">
            {(prescription.patient as unknown as { name: string })?.name}
          </p>
          <p className="text-sm text-gray-500">
            {(prescription.patient as unknown as { phone: string })?.phone}
          </p>
        </div>
      ),
    },
    {
      key: 'file',
      header: 'File',
      cell: (prescription: Prescription) => (
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-600 truncate max-w-[200px]">
            {prescription.file_name}
          </span>
        </div>
      ),
    },
    {
      key: 'doctor',
      header: 'Prescribed By',
      cell: (prescription: Prescription) => (
        <span className="text-sm text-gray-600">
          Dr. {(prescription.staff as unknown as { name: string })?.name}
        </span>
      ),
    },
    {
      key: 'notes',
      header: 'Notes',
      cell: (prescription: Prescription) => (
        <p className="text-sm text-gray-500 truncate max-w-xs">
          {prescription.notes || '-'}
        </p>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      cell: (prescription: Prescription) => (
        <span className="text-sm text-gray-500">
          {format(new Date(prescription.created_at), 'MMM d, yyyy')}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (prescription: Prescription) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">•••</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <a href={prescription.file_url} target="_blank" rel="noopener noreferrer">
                <Eye className="w-4 h-4 mr-2" />
                View
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a href={prescription.file_url} download={prescription.file_name}>
                <Download className="w-4 h-4 mr-2" />
                Download
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleDelete(prescription)} className="text-red-600">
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
    <>
      <Header title="Prescriptions" />
      <div className="p-6">
        <PageHeader
          title="Prescriptions"
          description="Upload and manage patient prescriptions"
          action={{
            label: 'Upload Prescription',
            icon: Upload,
            onClick: () => {
              resetForm();
              setIsDialogOpen(true);
            },
          }}
        />

        <div className="mb-4">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search prescriptions..."
          />
        </div>

        <DataTable
          columns={columns}
          data={filteredPrescriptions}
          isLoading={isLoading}
          emptyMessage="No prescriptions found"
        />

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Upload Prescription</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Patient</Label>
                  <Select
                    value={formData.patient_id}
                    onValueChange={(value) => setFormData({ ...formData, patient_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select patient" />
                    </SelectTrigger>
                    <SelectContent>
                      {patients.map((patient) => (
                        <SelectItem key={patient.id} value={patient.id}>
                          {patient.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Doctor</Label>
                  <Select
                    value={formData.staff_id}
                    onValueChange={(value) => setFormData({ ...formData, staff_id: value })}
                  >
                    <SelectTrigger>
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
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="file">Prescription File (PDF/Image)</Label>
                <Input
                  id="file"
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  required
                />
                {selectedFile && (
                  <p className="text-sm text-gray-500">Selected: {selectedFile.name}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Any additional notes..."
                  rows={2}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-cyan-500 to-blue-600"
                >
                  {isSubmitting ? 'Uploading...' : 'Upload'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
