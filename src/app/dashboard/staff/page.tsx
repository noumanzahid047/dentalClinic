'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Plus, Edit, Trash2, UserCog, Loader2, Eye, EyeOff } from 'lucide-react';
import { Header } from '@/components/dashboard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PhoneInput } from '@/components/shared/phone-input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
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
import { useSupabase, useActivityLog } from '@/hooks';
import { toast } from 'sonner';
import type { Staff } from '@/types';

const roleColors: Record<string, string> = {
  doctor: 'bg-blue-100 text-blue-800',
  receptionist: 'bg-green-100 text-green-800',
  manager: 'bg-purple-100 text-purple-800',
  admin: 'bg-red-100 text-red-800',
};

export default function StaffPage() {
  const supabase = useSupabase();
  const { logActivity } = useActivityLog();
  const [staff, setStaff] = useState<Staff[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'receptionist' as Staff['role'],
    specialization: '',
    qualification: '',
  });
  const [newStaffData, setNewStaffData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'receptionist' as Staff['role'],
    specialization: '',
    qualification: '',
  });

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const { data, error } = await supabase
        .from('staff')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setStaff(data || []);
    } catch (error) {
      console.error('Error fetching staff:', error);
      toast.error('Failed to load staff');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (selectedStaff) {
        const { error } = await supabase
          .from('staff')
          .update(formData)
          .eq('id', selectedStaff.id);

        if (error) throw error;
        await logActivity('updated', 'staff', selectedStaff.id, { name: formData.name });
        toast.success('Staff updated');
      }

      setIsDialogOpen(false);
      resetForm();
      fetchStaff();
    } catch (error) {
      console.error('Error saving staff:', error);
      toast.error('Failed to save staff');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newStaffData.name || !newStaffData.email || !newStaffData.password) {
      toast.error('Name, email, and password are required');
      return;
    }

    if (newStaffData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStaffData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to create staff');
      }

      await logActivity('created', 'staff', result.data.id, { name: newStaffData.name });
      toast.success(`Staff member "${newStaffData.name}" created with login access`);
      
      setIsAddDialogOpen(false);
      setNewStaffData({
        name: '',
        email: '',
        password: '',
        phone: '',
        role: 'receptionist',
        specialization: '',
        qualification: '',
      });
      fetchStaff();
    } catch (error) {
      console.error('Error creating staff:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to create staff');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (member: Staff) => {
    if (!confirm(`Are you sure you want to delete ${member.name}?`)) return;

    try {
      const { error } = await supabase
        .from('staff')
        .delete()
        .eq('id', member.id);

      if (error) throw error;
      await logActivity('deleted', 'staff', member.id, { name: member.name });
      toast.success('Staff deleted');
      fetchStaff();
    } catch (error) {
      console.error('Error deleting staff:', error);
      toast.error('Failed to delete staff');
    }
  };

  const openEditDialog = (member: Staff) => {
    setSelectedStaff(member);
    setFormData({
      name: member.name,
      email: member.email,
      phone: member.phone || '',
      role: member.role,
      specialization: member.specialization || '',
      qualification: member.qualification || '',
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setSelectedStaff(undefined);
    setFormData({
      name: '',
      email: '',
      phone: '',
      role: 'receptionist',
      specialization: '',
      qualification: '',
    });
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      cell: (member: Staff) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white font-medium">
            {member.name.charAt(0)}
          </div>
          <div>
            <p className="font-medium text-gray-900">{member.name}</p>
            <p className="text-sm text-gray-500">{member.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      cell: (member: Staff) => (
        <Badge className={roleColors[member.role] || 'bg-gray-100'}>
          {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
        </Badge>
      ),
    },
    {
      key: 'qualification',
      header: 'Qualification',
      cell: (member: Staff) => (
        <span className="text-sm text-gray-600">
          {member.qualification || '-'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (member: Staff) => (
        <Badge variant={member.is_active ? 'default' : 'secondary'}>
          {member.is_active ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'joined',
      header: 'Joined',
      cell: (member: Staff) => (
        <span className="text-sm text-gray-500">
          {format(new Date(member.created_at), 'MMM d, yyyy')}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      cell: (member: Staff) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">•••</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => openEditDialog(member)}>
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleDelete(member)} className="text-red-600">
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
      <Header title="Staff Management" />
      <div className="p-3 sm:p-6">
        <PageHeader
          title="Staff Members"
          description="Manage clinic staff and their roles"
          action={{
            label: 'Add Staff',
            icon: Plus,
            onClick: () => setIsAddDialogOpen(true),
          }}
        />

        <DataTable
          columns={columns}
          data={staff}
          isLoading={isLoading}
          emptyMessage="No staff members found"
        />

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Edit Staff Member</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <PhoneInput
                    id="phone"
                    value={formData.phone}
                    onChange={(value) => setFormData({ ...formData, phone: value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Role</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value) => setFormData({ ...formData, role: value as Staff['role'] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="doctor">Doctor</SelectItem>
                    <SelectItem value="receptionist">Receptionist</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="qualification">Qualification</Label>
                  <Input
                    id="qualification"
                    value={formData.qualification}
                    onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="specialization">Specialization</Label>
                  <Input
                    id="specialization"
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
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
                  {isSubmitting ? 'Saving...' : 'Update'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Add New Staff Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Add New Staff Member</DialogTitle>
              <DialogDescription>
                Create a new staff account with login credentials
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddStaff} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="new-name">
                    Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="new-name"
                    placeholder="Full name"
                    value={newStaffData.name}
                    onChange={(e) => setNewStaffData({ ...newStaffData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-phone">Phone</Label>
                  <PhoneInput
                    id="new-phone"
                    value={newStaffData.phone}
                    onChange={(value) => setNewStaffData({ ...newStaffData, phone: value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-email">
                  Email <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="new-email"
                  type="email"
                  placeholder="staff@dentalland.pk"
                  value={newStaffData.email}
                  onChange={(e) => setNewStaffData({ ...newStaffData, email: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-password">
                  Password <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Min 6 characters"
                    value={newStaffData.password}
                    onChange={(e) => setNewStaffData({ ...newStaffData, password: e.target.value })}
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-gray-500">Staff will use this to login</p>
              </div>

              <div className="space-y-2">
                <Label>Role <span className="text-red-500">*</span></Label>
                <Select
                  value={newStaffData.role}
                  onValueChange={(value) => setNewStaffData({ ...newStaffData, role: value as Staff['role'] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="doctor">Doctor</SelectItem>
                    <SelectItem value="receptionist">Receptionist</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="new-qualification">Qualification</Label>
                  <Input
                    id="new-qualification"
                    placeholder="e.g., BDS, MBBS"
                    value={newStaffData.qualification}
                    onChange={(e) => setNewStaffData({ ...newStaffData, qualification: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-specialization">Specialization</Label>
                  <Input
                    id="new-specialization"
                    placeholder="e.g., Orthodontics"
                    value={newStaffData.specialization}
                    onChange={(e) => setNewStaffData({ ...newStaffData, specialization: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-cyan-500 to-blue-600"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Staff'
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
