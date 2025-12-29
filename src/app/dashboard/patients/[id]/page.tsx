'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Calendar,
  FileText,
  Receipt,
  Edit,
  User,
  AlertCircle,
  Stethoscope,
} from 'lucide-react';
import { Header } from '@/components/dashboard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { PatientForm } from '@/components/patients/patient-form';
import { useSupabase, useActivityLog } from '@/hooks';
import { toast } from 'sonner';
import type { Patient, Appointment, TreatmentPlan, Invoice } from '@/types';

export default function PatientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const supabase = useSupabase();
  const { logActivity } = useActivityLog();
  const patientId = params.id as string;

  const [patient, setPatient] = useState<Patient | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [treatments, setTreatments] = useState<TreatmentPlan[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (patientId) {
      fetchPatientData();
    }
  }, [patientId]);

  const fetchPatientData = async () => {
    try {
      const [patientRes, appointmentsRes, treatmentsRes, invoicesRes] = await Promise.all([
        supabase.from('patients').select('*').eq('id', patientId).single(),
        supabase
          .from('appointments')
          .select('*, staff:staff_id(name)')
          .eq('patient_id', patientId)
          .order('date', { ascending: false })
          .limit(10),
        supabase
          .from('treatment_plans')
          .select('*, staff:staff_id(name)')
          .eq('patient_id', patientId)
          .order('created_at', { ascending: false })
          .limit(10),
        supabase
          .from('invoices')
          .select('*')
          .eq('patient_id', patientId)
          .order('created_at', { ascending: false })
          .limit(10),
      ]);

      if (patientRes.error) throw patientRes.error;
      
      setPatient(patientRes.data);
      setAppointments(appointmentsRes.data || []);
      setTreatments(treatmentsRes.data || []);
      setInvoices(invoicesRes.data || []);
    } catch (error) {
      console.error('Error fetching patient data:', error);
      toast.error('Failed to load patient data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePatient = async (data: Omit<Patient, 'id' | 'created_at' | 'updated_at'>) => {
    if (!patient) return;
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('patients')
        .update(data)
        .eq('id', patient.id);

      if (error) throw error;
      await logActivity('updated', 'patient', patient.id, { name: data.name });
      toast.success('Patient updated successfully');
      setIsEditOpen(false);
      fetchPatientData();
    } catch (error) {
      console.error('Error updating patient:', error);
      toast.error('Failed to update patient');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <>
        <Header title="Patient Profile" />
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-48" />
            <div className="h-32 bg-gray-200 rounded" />
          </div>
        </div>
      </>
    );
  }

  if (!patient) {
    return (
      <>
        <Header title="Patient Not Found" />
        <div className="p-6 text-center">
          <p className="text-gray-500 mb-4">Patient not found</p>
          <Button onClick={() => router.push('/dashboard/patients')}>
            Back to Patients
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <Header title="Patient Profile" />
      <div className="p-3 sm:p-6">
        {/* Back Button & Actions */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={() => router.push('/dashboard/patients')}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Patients
          </Button>
          <Button
            onClick={() => setIsEditOpen(true)}
            className="bg-gradient-to-r from-cyan-500 to-blue-600"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit Patient
          </Button>
        </div>

        {/* Patient Info Card */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-6">
              <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold flex-shrink-0">
                {patient.name.charAt(0)}
              </div>
              <div className="flex-1 space-y-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{patient.name}</h2>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {patient.gender && (
                      <Badge variant="secondary">{patient.gender}</Badge>
                    )}
                    {patient.date_of_birth && (
                      <Badge variant="outline">
                        DOB: {format(new Date(patient.date_of_birth), 'MMM d, yyyy')}
                      </Badge>
                    )}
                    <Badge variant="outline">
                      Registered: {format(new Date(patient.created_at), 'MMM d, yyyy')}
                    </Badge>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-cyan-50 rounded-lg flex items-center justify-center">
                      <Phone className="w-5 h-5 text-cyan-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Phone</p>
                      <p className="font-medium">{patient.phone}</p>
                    </div>
                  </div>
                  {patient.email && (
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                        <Mail className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Email</p>
                        <p className="font-medium">{patient.email}</p>
                      </div>
                    </div>
                  )}
                  {patient.address && (
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Address</p>
                        <p className="font-medium">{patient.address}</p>
                      </div>
                    </div>
                  )}
                </div>

                {(patient.medical_history || patient.allergies) && (
                  <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t">
                    {patient.medical_history && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Medical History</p>
                        <p className="text-sm text-gray-700">{patient.medical_history}</p>
                      </div>
                    )}
                    {patient.allergies && (
                      <div>
                        <div className="flex items-center gap-1 mb-1">
                          <AlertCircle className="w-3 h-3 text-red-500" />
                          <p className="text-xs text-red-500">Allergies</p>
                        </div>
                        <p className="text-sm text-red-600">{patient.allergies}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs for History */}
        <Tabs defaultValue="appointments" className="space-y-4">
          <TabsList>
            <TabsTrigger value="appointments" className="gap-2">
              <Calendar className="w-4 h-4" />
              Appointments
            </TabsTrigger>
            <TabsTrigger value="treatments" className="gap-2">
              <Stethoscope className="w-4 h-4" />
              Treatments
            </TabsTrigger>
            <TabsTrigger value="invoices" className="gap-2">
              <Receipt className="w-4 h-4" />
              Invoices
            </TabsTrigger>
          </TabsList>

          <TabsContent value="appointments">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Appointments</CardTitle>
              </CardHeader>
              <CardContent>
                {appointments.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No appointments found</p>
                ) : (
                  <div className="space-y-3">
                    {appointments.map((apt) => (
                      <div key={apt.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium">{apt.service_type}</p>
                          <p className="text-sm text-gray-500">
                            {format(new Date(apt.date), 'MMM d, yyyy')} • {apt.start_time.slice(0, 5)} - {apt.end_time.slice(0, 5)}
                          </p>
                          <p className="text-xs text-gray-400">
                            Dr. {(apt.staff as unknown as { name: string })?.name}
                          </p>
                        </div>
                        <Badge className={
                          apt.status === 'completed' ? 'bg-green-100 text-green-800' :
                          apt.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          'bg-blue-100 text-blue-800'
                        }>
                          {apt.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="treatments">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Treatment Plans</CardTitle>
              </CardHeader>
              <CardContent>
                {treatments.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No treatment plans found</p>
                ) : (
                  <div className="space-y-3">
                    {treatments.map((treatment) => (
                      <div key={treatment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium">{treatment.title}</p>
                          <p className="text-sm text-gray-500">{treatment.description}</p>
                          <p className="text-xs text-gray-400">
                            Dr. {(treatment.staff as unknown as { name: string })?.name}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-cyan-600">Rs {treatment.estimated_cost?.toLocaleString()}</p>
                          <Badge className={
                            treatment.status === 'completed' ? 'bg-green-100 text-green-800' :
                            treatment.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                            'bg-yellow-100 text-yellow-800'
                          }>
                            {treatment.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="invoices">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Invoices</CardTitle>
              </CardHeader>
              <CardContent>
                {invoices.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No invoices found</p>
                ) : (
                  <div className="space-y-3">
                    {invoices.map((invoice) => (
                      <div key={invoice.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium">Invoice #{invoice.invoice_number}</p>
                          <p className="text-sm text-gray-500">
                            {format(new Date(invoice.created_at), 'MMM d, yyyy')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">Rs {invoice.total?.toLocaleString()}</p>
                          <Badge className={
                            invoice.status === 'paid' ? 'bg-green-100 text-green-800' :
                            invoice.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }>
                            {invoice.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Edit Patient Dialog */}
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Patient</DialogTitle>
            </DialogHeader>
            <PatientForm
              patient={patient}
              onSubmit={handleUpdatePatient}
              onCancel={() => setIsEditOpen(false)}
              isLoading={isSubmitting}
            />
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
