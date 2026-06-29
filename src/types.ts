export interface MedicalRecord {
  id: string;
  date: string;
  type: 'Lab Result' | 'Prescription' | 'Clinical Notes' | 'Discharge Summary';
  title: string;
  doctorName: string;
  description: string;
  details: string; // Detail lines, e.g. blood levels, dosage instructions
}

export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: string;
  admissionStatus: 'Admitted' | 'Pending Admission' | 'Discharged' | 'Outpatient';
  admittedAt?: string;
  roomType?: 'ICU' | 'Deluxe Suite' | 'Private Room' | 'General Ward';
  roomNumber?: string;
  symptoms: string;
  assignedDoctorId?: string;
  paymentStatus: 'Unpaid' | 'Partially Paid' | 'Paid';
  balanceDue: number; // in preferred currency or base INR
  paidAmount: number;
  currency: string; // 'INR' | 'USD' | 'EUR' | 'GBP' etc.
  medicalRecords: MedicalRecord[];
  alerts?: string[]; // Notifications received
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  availability: 'Available' | 'On Call' | 'Busy' | 'Off Duty';
  hospitalName: string;
  contact: string;
  image: string; // we'll use clean SVG avatar or stylized initials
  rating: number;
  location: string;
  activePatients: number;
  alerts: { id: string; message: string; timestamp: string; isRead: boolean }[];
}

export interface Bed {
  number: string;
  type: 'ICU' | 'Deluxe Suite' | 'Private Room' | 'General Ward';
  floor: number;
  wing: 'A' | 'B' | 'C' | 'D';
  occupied: boolean;
  occupiedByPatientId?: string;
  occupiedByPatientName?: string;
  ratePerDay: Record<string, number>; // currency -> rate
}

export interface Medication {
  id: string;
  name: string;
  category: 'Antibiotics' | 'Cardiovascular' | 'Analgesics' | 'Diabetology' | 'Respiratory' | 'General';
  dosage: string;
  stock: number;
  unit: string;
  pricePerUnit: Record<string, number>; // currency -> price
  manufacturer: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  reason: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  consultationFee: Record<string, number>; // currency -> fee
}

export interface BillingInvoice {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  dueDate: string;
  items: { description: string; quantity: number; unitPrice: Record<string, number> }[];
  status: 'Pending' | 'Partially Paid' | 'Paid';
  currency: string;
  flexiblePaymentType: 'Pay After Treatment' | 'Pay During Treatment' | 'Immediate Down Payment';
  discount: number; // percentage
  tax: number; // percentage
}
