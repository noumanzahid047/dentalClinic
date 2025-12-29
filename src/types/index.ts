// Database Types
export interface Patient {
  id: string;
  name: string;
  phone: string;
  email?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other';
  address?: string;
  medical_history?: string;
  allergies?: string;
  created_at: string;
  updated_at: string;
}

export interface Staff {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'doctor' | 'receptionist' | 'manager' | 'admin';
  specialization?: string;
  qualification?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  patient_id: string;
  staff_id: string;
  date: string;
  start_time: string;
  end_time: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
  service_type: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  patient?: Patient;
  staff?: Staff;
}

export interface TreatmentPlan {
  id: string;
  patient_id: string;
  staff_id: string;
  title: string;
  description: string;
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
  estimated_cost?: number;
  start_date?: string;
  end_date?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  patient?: Patient;
  staff?: Staff;
}

export interface Prescription {
  id: string;
  patient_id: string;
  staff_id: string;
  appointment_id?: string;
  file_url: string;
  file_name: string;
  notes?: string;
  created_at: string;
  // Joined data
  patient?: Patient;
  staff?: Staff;
}

export interface Invoice {
  id: string;
  patient_id: string;
  appointment_id?: string;
  invoice_number: string;
  items: InvoiceItem[];
  subtotal: number;
  discount?: number;
  tax?: number;
  total: number;
  status: 'draft' | 'sent' | 'paid' | 'partial' | 'overdue' | 'cancelled';
  paid_amount: number;
  due_date?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  patient?: Patient;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Expense {
  id: string;
  staff_id: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  receipt_url?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  staff?: Staff;
}

export interface Inquiry {
  id: string;
  name: string;
  phone: string;
  email?: string;
  service_interested?: string;
  preferred_date?: string;
  preferred_time?: string;
  message?: string;
  status: 'new' | 'contacted' | 'converted' | 'closed';
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  staff_id: string;
  action: string;
  entity_type: 'patient' | 'appointment' | 'treatment' | 'prescription' | 'invoice' | 'expense' | 'staff' | 'inquiry';
  entity_id: string;
  details?: Record<string, unknown>;
  ip_address?: string;
  created_at: string;
  // Joined data
  staff?: Staff;
}

// Form Types
export interface PatientFormData {
  name: string;
  phone: string;
  email?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other';
  address?: string;
  medical_history?: string;
  allergies?: string;
}

export interface AppointmentFormData {
  patient_id: string;
  staff_id: string;
  date: string;
  start_time: string;
  end_time: string;
  service_type: string;
  notes?: string;
}

export interface InquiryFormData {
  name: string;
  phone: string;
  email?: string;
  service_interested?: string;
  preferred_date?: string;
  preferred_time?: string;
  message?: string;
}

export interface ExpenseFormData {
  category: string;
  description: string;
  amount: number;
  date: string;
  receipt_url?: string;
}

// Analytics Types
export interface DashboardStats {
  totalPatients: number;
  totalAppointments: number;
  todayAppointments: number;
  pendingInquiries: number;
  monthlyRevenue: number;
  monthlyExpenses: number;
  recentActivities: ActivityLog[];
}
