import { Doctor, Bed, Medication, Patient, Appointment, BillingInvoice } from '../types';

export const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee (INR)', rate: 1.0 },
  { code: 'USD', symbol: '$', name: 'US Dollar (USD)', rate: 0.012 },
  { code: 'EUR', symbol: '€', name: 'Euro (EUR)', rate: 0.011 },
  { code: 'GBP', symbol: '£', name: 'British Pound (GBP)', rate: 0.0095 },
];

export const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

export const INITIAL_DOCTORS: Doctor[] = [
  {
    id: 'doc-1',
    name: 'Dr. Devendra Sahu',
    specialty: 'Cardiology (Heart Specialist)',
    availability: 'Available',
    hospitalName: 'MediNova Nexus Main Wing',
    contact: '+91 98765 43210',
    image: 'DS',
    rating: 4.9,
    location: 'Bhubaneswar, India',
    activePatients: 3,
    alerts: [],
  },
  {
    id: 'doc-2',
    name: 'Dr. Sarah Jenkins',
    specialty: 'Neurology (Brain & Nervous)',
    availability: 'On Call',
    hospitalName: 'MediNova Nexus Neuro Center',
    contact: '+1 (555) 019-2834',
    image: 'SJ',
    rating: 4.8,
    location: 'Boston, USA',
    activePatients: 2,
    alerts: [],
  },
  {
    id: 'doc-3',
    name: 'Dr. Rajesh Mohapatra',
    specialty: 'Orthopedics (Bone & Joint)',
    availability: 'Available',
    hospitalName: 'Centurion Bone & Joint Inst.',
    contact: '+91 94371 88291',
    image: 'RM',
    rating: 4.9,
    location: 'Odisha, India',
    activePatients: 5,
    alerts: [],
  },
  {
    id: 'doc-4',
    name: 'Dr. Kenji Tanaka',
    specialty: 'Oncology (Cancer Treatment)',
    availability: 'Busy',
    hospitalName: 'MediNova Nexus Cancer Care',
    contact: '+81 3-1234-5678',
    image: 'KT',
    rating: 4.7,
    location: 'Tokyo, Japan',
    activePatients: 4,
    alerts: [],
  },
  {
    id: 'doc-5',
    name: 'Dr. Amrita Patel',
    specialty: 'Pediatrics (Child Health)',
    availability: 'Available',
    hospitalName: 'MediNova Nexus Pediatric Wing',
    contact: '+91 88921 77102',
    image: 'AP',
    rating: 4.6,
    location: 'Mumbai, India',
    activePatients: 1,
    alerts: [],
  },
  {
    id: 'doc-6',
    name: 'Dr. Charles Higgins',
    specialty: 'General Medicine',
    availability: 'Available',
    hospitalName: 'MediNova Nexus Main Wing',
    contact: '+44 20 7946 0958',
    image: 'CH',
    rating: 4.8,
    location: 'London, UK',
    activePatients: 6,
    alerts: [],
  }
];

export const INITIAL_BEDS: Bed[] = [
  // ICU Beds
  { number: 'ICU-101', type: 'ICU', floor: 1, wing: 'A', occupied: true, occupiedByPatientId: 'pat-1', occupiedByPatientName: 'Sujit Kumar', ratePerDay: { INR: 8000, USD: 96, EUR: 88, GBP: 76 } },
  { number: 'ICU-102', type: 'ICU', floor: 1, wing: 'A', occupied: false, ratePerDay: { INR: 8000, USD: 96, EUR: 88, GBP: 76 } },
  { number: 'ICU-103', type: 'ICU', floor: 1, wing: 'B', occupied: false, ratePerDay: { INR: 8000, USD: 96, EUR: 88, GBP: 76 } },
  
  // Deluxe Suites
  { number: 'DLX-201', type: 'Deluxe Suite', floor: 2, wing: 'C', occupied: true, occupiedByPatientId: 'pat-2', occupiedByPatientName: 'Elena Rostova', ratePerDay: { INR: 12000, USD: 144, EUR: 132, GBP: 114 } },
  { number: 'DLX-202', type: 'Deluxe Suite', floor: 2, wing: 'C', occupied: false, ratePerDay: { INR: 12000, USD: 144, EUR: 132, GBP: 114 } },
  { number: 'DLX-203', type: 'Deluxe Suite', floor: 2, wing: 'D', occupied: false, ratePerDay: { INR: 12000, USD: 144, EUR: 132, GBP: 114 } },

  // Private Rooms
  { number: 'PRV-301', type: 'Private Room', floor: 3, wing: 'B', occupied: true, occupiedByPatientId: 'pat-3', occupiedByPatientName: 'Amit Mohanty', ratePerDay: { INR: 5000, USD: 60, EUR: 55, GBP: 47 } },
  { number: 'PRV-302', type: 'Private Room', floor: 3, wing: 'B', occupied: false, ratePerDay: { INR: 5000, USD: 60, EUR: 55, GBP: 47 } },
  { number: 'PRV-303', type: 'Private Room', floor: 3, wing: 'C', occupied: false, ratePerDay: { INR: 5000, USD: 60, EUR: 55, GBP: 47 } },

  // General Ward Beds
  { number: 'GEN-401', type: 'General Ward', floor: 4, wing: 'D', occupied: true, occupiedByPatientId: 'pat-4', occupiedByPatientName: 'Priya Sharma', ratePerDay: { INR: 1500, USD: 18, EUR: 16, GBP: 14 } },
  { number: 'GEN-402', type: 'General Ward', floor: 4, wing: 'D', occupied: false, ratePerDay: { INR: 1500, USD: 18, EUR: 16, GBP: 14 } },
  { number: 'GEN-403', type: 'General Ward', floor: 4, wing: 'D', occupied: false, ratePerDay: { INR: 1500, USD: 18, EUR: 16, GBP: 14 } },
  { number: 'GEN-404', type: 'General Ward', floor: 4, wing: 'D', occupied: false, ratePerDay: { INR: 1500, USD: 18, EUR: 16, GBP: 14 } }
];

export const INITIAL_MEDICATIONS: Medication[] = [
  { id: 'med-1', name: 'Amoxicillin 500mg', category: 'Antibiotics', dosage: '1 tablet twice a day after meals', stock: 1250, unit: 'Tablets', pricePerUnit: { INR: 15, USD: 0.18, EUR: 0.16, GBP: 0.14 }, manufacturer: 'Sun Pharma' },
  { id: 'med-2', name: 'Atorvastatin 20mg', category: 'Cardiovascular', dosage: '1 tablet at bedtime', stock: 840, unit: 'Tablets', pricePerUnit: { INR: 25, USD: 0.30, EUR: 0.27, GBP: 0.24 }, manufacturer: 'Cipla Ltd.' },
  { id: 'med-3', name: 'Paracetamol 650mg', category: 'Analgesics', dosage: '1 tablet every 6 hours as needed for pain/fever', stock: 5000, unit: 'Tablets', pricePerUnit: { INR: 3, USD: 0.036, EUR: 0.033, GBP: 0.028 }, manufacturer: 'Abbott Healthcare' },
  { id: 'med-4', name: 'Metformin 850mg', category: 'Diabetology', dosage: '1 tablet twice daily with breakfast and dinner', stock: 1500, unit: 'Tablets', pricePerUnit: { INR: 12, USD: 0.14, EUR: 0.13, GBP: 0.11 }, manufacturer: 'GlaxoSmithKline' },
  { id: 'med-5', name: 'Budecort Rotacaps 200mcg', category: 'Respiratory', dosage: 'Inhale 1 capsule twice daily', stock: 240, unit: 'Inhalers', pricePerUnit: { INR: 350, USD: 4.20, EUR: 3.85, GBP: 3.32 }, manufacturer: 'Cipla Ltd.' }
];

export const INITIAL_PATIENTS: Patient[] = [
  {
    id: 'pat-1',
    name: 'Sujit Kumar',
    email: 'sujit.kumar@gmail.com',
    phone: '9876123450',
    age: 54,
    gender: 'Male',
    bloodGroup: 'O+',
    admissionStatus: 'Admitted',
    admittedAt: '2026-06-20 09:30 AM',
    roomType: 'ICU',
    roomNumber: 'ICU-101',
    symptoms: 'Severe Chest pain, breathlessness, elevated troponin levels',
    assignedDoctorId: 'doc-1',
    paymentStatus: 'Unpaid',
    balanceDue: 45000, // base in INR
    paidAmount: 0,
    currency: 'INR',
    medicalRecords: [
      {
        id: 'rec-101',
        date: '2026-06-20',
        type: 'Lab Result',
        title: 'Cardiac Troponin & ECG Report',
        doctorName: 'Dr. Devendra Sahu',
        description: 'T-wave inversions in anterior leads, elevated troponin I levels (0.08 ng/mL).',
        details: 'ECG: Left Ventricular Hypertrophy\nTroponin I: 0.08 ng/mL (High)\nCK-MB: 12.4 ng/mL'
      },
      {
        id: 'rec-102',
        date: '2026-06-21',
        type: 'Prescription',
        title: 'Emergency Cardiovascular Management',
        doctorName: 'Dr. Devendra Sahu',
        description: 'Blood pressure stabilization and anti-platelet therapy.',
        details: '1. Clopidogrel 75mg - Once Daily\n2. Atorvastatin 40mg - Once Daily at Bedtime\n3. Nitroglycerin 0.4mg Sublingual - As needed for angina'
      }
    ],
    alerts: ['Immediate Admission Activated: Room assigned prior to payment verification.']
  },
  {
    id: 'pat-2',
    name: 'Elena Rostova',
    email: 'elena.rostova@gmail.com',
    phone: '9001234567',
    age: 29,
    gender: 'Female',
    bloodGroup: 'AB-',
    admissionStatus: 'Admitted',
    admittedAt: '2026-06-22 02:15 PM',
    roomType: 'Deluxe Suite',
    roomNumber: 'DLX-201',
    symptoms: 'Persistent migraine, visual auras, neurological sensitivity',
    assignedDoctorId: 'doc-2',
    paymentStatus: 'Partially Paid',
    balanceDue: 240, // in USD
    paidAmount: 120,
    currency: 'USD',
    medicalRecords: [
      {
        id: 'rec-201',
        date: '2026-06-22',
        type: 'Clinical Notes',
        title: 'Initial Neurological Assessment',
        doctorName: 'Dr. Sarah Jenkins',
        description: 'Migraine with sensory aura, neurological reflexes responsive, photophobia present.',
        details: 'Cranial Nerves: II to XII intact\nSensation: Normal bilateral\nReflexes: 2+ symmetric\nRecommendation: Brain MRI to rule out secondary causes.'
      }
    ]
  },
  {
    id: 'pat-3',
    name: 'Amit Mohanty',
    email: 'amit.mohanty@yahoo.com',
    phone: '9437299304',
    age: 41,
    gender: 'Male',
    bloodGroup: 'B+',
    admissionStatus: 'Admitted',
    admittedAt: '2026-06-23 08:00 AM',
    roomType: 'Private Room',
    roomNumber: 'PRV-301',
    symptoms: 'Compound fracture in right tibia due to sports injury',
    assignedDoctorId: 'doc-3',
    paymentStatus: 'Unpaid',
    balanceDue: 35000, // base in INR
    paidAmount: 0,
    currency: 'INR',
    medicalRecords: [
      {
        id: 'rec-301',
        date: '2026-06-23',
        type: 'Lab Result',
        title: 'Right Lower Limb X-Ray',
        doctorName: 'Dr. Rajesh Mohapatra',
        description: 'Oblique fracture of the mid-shaft of the right tibia with minor displacement.',
        details: 'Tibia: Oblique fracture present\nFibula: Intact\nSoft Tissue: Marked swelling over the calf region'
      }
    ]
  }
];

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'app-1',
    patientId: 'pat-1',
    patientName: 'Sujit Kumar',
    doctorId: 'doc-1',
    doctorName: 'Dr. Devendra Sahu',
    specialty: 'Cardiology (Heart Specialist)',
    date: '2026-06-25',
    time: '10:30 AM',
    reason: 'Post-admission cardiology follow-up & echo assessment',
    status: 'Scheduled',
    consultationFee: { INR: 1000, USD: 12, EUR: 11, GBP: 9.5 }
  },
  {
    id: 'app-2',
    patientId: 'pat-2',
    patientName: 'Elena Rostova',
    doctorId: 'doc-2',
    doctorName: 'Dr. Sarah Jenkins',
    specialty: 'Neurology (Brain & Nervous)',
    date: '2026-06-26',
    time: '02:00 PM',
    reason: 'MRI Review & therapeutic plan adjustment',
    status: 'Scheduled',
    consultationFee: { INR: 1500, USD: 18, EUR: 16.5, GBP: 14 }
  }
];

export const INITIAL_INVOICES: BillingInvoice[] = [
  {
    id: 'inv-101',
    patientId: 'pat-1',
    patientName: 'Sujit Kumar',
    date: '2026-06-20',
    dueDate: '2026-07-05',
    items: [
      { description: 'Emergency Room Admission & Immediate Bed Setup', quantity: 1, unitPrice: { INR: 5000, USD: 60, EUR: 55, GBP: 47.5 } },
      { description: 'ICU Stay (4 Days)', quantity: 4, unitPrice: { INR: 8000, USD: 96, EUR: 88, GBP: 76 } },
      { description: 'Cardiac Enzyme Panels & Biochemistry Blood Work', quantity: 2, unitPrice: { INR: 4000, USD: 48, EUR: 44, GBP: 38 } }
    ],
    status: 'Pending',
    currency: 'INR',
    flexiblePaymentType: 'Pay After Treatment',
    discount: 5,
    tax: 18
  },
  {
    id: 'inv-102',
    patientId: 'pat-2',
    patientName: 'Elena Rostova',
    date: '2026-06-22',
    dueDate: '2026-07-07',
    items: [
      { description: 'Deluxe Suite Bed Ward charges (2 Days)', quantity: 2, unitPrice: { INR: 12000, USD: 144, EUR: 132, GBP: 114 } },
      { description: 'Neurology Consultation Session', quantity: 1, unitPrice: { INR: 1500, USD: 18, EUR: 16.5, GBP: 14 } }
    ],
    status: 'Partially Paid',
    currency: 'USD',
    flexiblePaymentType: 'Pay During Treatment',
    discount: 0,
    tax: 12
  }
];
