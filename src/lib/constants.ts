export const CLINIC_INFO = {
  name: 'Dental Land',
  tagline: 'Your Smile, Our Priority',
  address: 'Jugnu Chowk, Abu Dhabi Rd, Rahim Yar Khan, 64200',
  phone: '+92 333 3747403',
  email: 'info@dentalland.pk',
  hours: {
    weekdays: '9:00 AM - 8:00 PM',
    saturday: '9:00 AM - 8:00 PM',
    sunday: 'Closed',
  },
  workingHours: '9AM to 8PM',
} as const;

export const DOCTORS = [
  {
    id: '1',
    name: 'Dr. Muhammad Abdullah',
    qualification: 'BDS',
    university: 'Baqai Medical University Karachi',
    specialization: 'General Dentistry',
    image: '/doctors/doctor-1.jpg',
  },
  {
    id: '2',
    name: 'Dr. Muhammad Ahmed',
    qualification: 'BDS',
    university: 'Baqai Medical University Karachi',
    specialization: 'General Dentistry',
    image: '/doctors/doctor-2.jpg',
  },
] as const;

export const SERVICES = [
  {
    id: '1',
    name: 'General Checkup',
    description: 'Comprehensive oral examination and professional cleaning',
    icon: 'Stethoscope',
  },
  {
    id: '2',
    name: 'Teeth Cleaning',
    description: 'Professional scaling and polishing for a brighter smile',
    icon: 'Sparkles',
  },
  {
    id: '3',
    name: 'Teeth Whitening',
    description: 'Advanced whitening treatments for a radiant smile',
    icon: 'Sun',
  },
  {
    id: '4',
    name: 'Root Canal Treatment',
    description: 'Expert endodontic treatment to save your natural teeth',
    icon: 'Target',
  },
  {
    id: '5',
    name: 'Dental Implants',
    description: 'Permanent tooth replacement with titanium implants',
    icon: 'Pin',
  },
  {
    id: '6',
    name: 'Orthodontics & Braces',
    description: 'Teeth alignment and correction for a perfect smile',
    icon: 'AlignCenter',
  },
  {
    id: '7',
    name: 'Crowns & Bridges',
    description: 'Custom-made restorations for damaged or missing teeth',
    icon: 'Crown',
  },
  {
    id: '8',
    name: 'Tooth Extraction',
    description: 'Safe and painless tooth removal procedures',
    icon: 'Minus',
  },
  {
    id: '9',
    name: 'Dental Fillings',
    description: 'Quality fillings to restore tooth structure',
    icon: 'Circle',
  },
  {
    id: '10',
    name: 'Dentures',
    description: 'Custom-fitted removable prosthetics for missing teeth',
    icon: 'Smile',
  },
  {
    id: '11',
    name: 'Gum Treatment',
    description: 'Treatment for gum disease and periodontal care',
    icon: 'Heart',
  },
  {
    id: '12',
    name: 'Cosmetic Dentistry',
    description: 'Smile makeovers and aesthetic dental procedures',
    icon: 'Star',
  },
] as const;

export const EXPENSE_CATEGORIES = [
  'Utilities',
  'Supplies',
  'Equipment',
  'Maintenance',
  'Salaries',
  'Rent',
  'Marketing',
  'Insurance',
  'Lab Fees',
  'Miscellaneous',
] as const;

export const APPOINTMENT_STATUS = {
  scheduled: { label: 'Scheduled', color: 'bg-blue-100 text-blue-800' },
  confirmed: { label: 'Confirmed', color: 'bg-green-100 text-green-800' },
  completed: { label: 'Completed', color: 'bg-gray-100 text-gray-800' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800' },
  no_show: { label: 'No Show', color: 'bg-yellow-100 text-yellow-800' },
} as const;

export const INVOICE_STATUS = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-800' },
  sent: { label: 'Sent', color: 'bg-blue-100 text-blue-800' },
  paid: { label: 'Paid', color: 'bg-green-100 text-green-800' },
  partial: { label: 'Partial', color: 'bg-yellow-100 text-yellow-800' },
  overdue: { label: 'Overdue', color: 'bg-red-100 text-red-800' },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-800' },
} as const;

export const INQUIRY_STATUS = {
  new: { label: 'New', color: 'bg-blue-100 text-blue-800' },
  contacted: { label: 'Contacted', color: 'bg-yellow-100 text-yellow-800' },
  converted: { label: 'Converted', color: 'bg-green-100 text-green-800' },
  closed: { label: 'Closed', color: 'bg-gray-100 text-gray-800' },
} as const;
