'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Plus, Edit, Trash2, FileText } from 'lucide-react';
import { Header } from '@/components/dashboard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import type { TreatmentPlan, Patient, Staff } from '@/types';

const statusColors: Record<string, string> = {
  planned: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-yellow-100 text-yellow-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function TreatmentsPage() {
  const supabase = useSupabase();
  const { logActivity } = useActivityLog();
  const [treatments, setTreatments] = useState<TreatmentPlan[]>([]);
  const [filteredTreatments, setFilteredTreatments] = useState<TreatmentPlan[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Staff[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedTreatment, setSelectedTreatment] = useState<TreatmentPlan | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    patient_id: '',
    staff_id: '',
    title: '',
    description: '',
    status: 'planned' as TreatmentPlan['status'],
    estimated_cost: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      setFilteredTreatments(
        treatments.filter(
          (t) =>
            t.title.toLowerCase().includes(query) ||
            (t.patient as unknown as { name: string })?.name?.toLowerCase().includes(query)
        )
      );
    } else {
      setFilteredTreatments(treatments);
    }
  }, [searchQuery, treatments]);

  const fetchData = async () => {
    try {
      const [treatmentsRes, patientsRes, staffRes] = await Promise.all([
        supabase.from('treatment_plans').select(`*, patient:patient_id (name, phone), staff:staff_id (name)`).order('created_at', { ascending: false }),
        supabase.from('patients').select('*').order('name'),
        supabase.from('staff').select('*').eq('role', 'doctor').eq('is_active', true),
      ]);

      setTreatments(treatmentsRes.data || []);
      setFilteredTreatments(treatmentsRes.data || []);
      setPatients(patientsRes.data || []);
      setDoctors(staffRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const data = {
        ...formData,
        estimated_cost: formData.estimated_cost ? parseFloat(formData.estimated_cost) : null,
      };

      if (selectedTreatment) {
        const { error } = await supabase
          .from('treatment_plans')
          .update(data)
          .eq('id', selectedTreatment.id);

        if (error) throw error;
        await logActivity('updated', 'treatment', selectedTreatment.id);
        toast.success('Treatment plan updated');
      } else {
        const { data: newTreatment, error } = await supabase
          .from('treatment_plans')
          .insert(data)
          .select()
          .single();

        if (error) throw error;
        await logActivity('created', 'treatment', newTreatment.id);
        toast.success('Treatment plan created');
      }

      setIsDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error saving treatment:', error);
      toast.error('Failed to save treatment plan');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (treatment: TreatmentPlan) => {
    if (!confirm('Are you sure you want to delete this treatment plan?')) return;

    try {
      const { error } = await supabase
        .from('treatment_plans')
        .delete()
        .eq('id', treatment.id);

      if (error) throw error;
      await logActivity('deleted', 'treatment', treatment.id);
      toast.success('Treatment plan deleted');
      fetchData();
    } catch (error) {
      console.error('Error deleting treatment:', error);
      toast.error('Failed to delete treatment plan');
    }
  };

  const openEditDialog = (treatment: TreatmentPlan) => {
    setSelectedTreatment(treatment);
    setFormData({
      patient_id: treatment.patient_id,
      staff_id: treatment.staff_id,
      title: treatment.title,
      description: treatment.description,
      status: treatment.status,
      estimated_cost: treatment.estimated_cost?.toString() || '',
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setSelectedTreatment(undefined);
    setFormData({
      patient_id: '',
      staff_id: '',
      title: '',
      description: '',
      status: 'planned',
      estimated_cost: '',
    });
  };

  const columns = [
    {
      key: 'patient',
      header: 'Patient',
      cell: (treatment: TreatmentPlan) => (
        <div>
          <p className="font-medium text-gray-900">
            {(treatment.patient as unknown as { name: string })?.name}
          </p>
          <p className="text-sm text-gray-500">
            {(treatment.patient as unknown as { phone: string })?.phone}
          </p>
        </div>
      ),
    },
    {
      key: 'title',
      header: 'Treatment',
      cell: (treatment: TreatmentPlan) => (
        <div>
          <p className="font-medium text-gray-900">{treatment.title}</p>
          <p className="text-sm text-gray-500 truncate max-w-xs">{treatment.description}</p>
        </div>
      ),
    },
    {
      key: 'doctor',
      header: 'Doctor',
      cell: (treatment: TreatmentPlan) => (
        <span className="text-sm text-gray-600">
          Dr. {(treatment.staff as unknown as { name: string })?.name}
        </span>
      ),
    },
    {
      key: 'cost',
      header: 'Est. Cost',
      cell: (treatment: TreatmentPlan) => (
        <span className="font-medium">
          {treatment.estimated_cost ? `Rs ${treatment.estimated_cost.toLocaleString()}` : '-'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (treatment: TreatmentPlan) => (
        <Badge className={statusColors[treatment.status] || 'bg-gray-100'}>
          {treatment.status.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      key: 'date',
      header: 'Created',
      cell: (treatment: TreatmentPlan) => (
        <span className="text-sm text-gray-500">
          {format(new Date(treatment.created_at), 'MMM d, yyyy')}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (treatment: TreatmentPlan) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">•••</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => openEditDialog(treatment)}>
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleDelete(treatment)} className="text-red-600">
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
      <Header title="Treatment Plans" />
      <div className="p-6">
        <PageHeader
          title="Treatment Plans"
          description="Manage patient treatment plans"
          action={{
            label: 'Add Treatment',
            icon: Plus,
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
            placeholder="Search treatments..."
          />
        </div>

        <DataTable
          columns={columns}
          data={filteredTreatments}
          isLoading={isLoading}
          emptyMessage="No treatment plans found"
        />

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {selectedTreatment ? 'Edit Treatment Plan' : 'New Treatment Plan'}
              </DialogTitle>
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
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Treatment title"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Treatment details..."
                  rows={3}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => setFormData({ ...formData, status: value as TreatmentPlan['status'] })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="planned">Planned</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="estimated_cost">Estimated Cost (Rs)</Label>
                  <Input
                    id="estimated_cost"
                    type="number"
                    value={formData.estimated_cost}
                    onChange={(e) => setFormData({ ...formData, estimated_cost: e.target.value })}
                    placeholder="0"
                  />
                </div>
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
                  {isSubmitting ? 'Saving...' : selectedTreatment ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
