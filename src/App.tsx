import React, { useState, useEffect, useMemo } from 'react';
import { Patient, Doctor, Bed, Medication, Appointment, BillingInvoice, MedicalRecord } from './types';
import { 
  INITIAL_DOCTORS, 
  INITIAL_BEDS, 
  INITIAL_MEDICATIONS, 
  INITIAL_PATIENTS, 
  INITIAL_APPOINTMENTS, 
  INITIAL_INVOICES,
  CURRENCIES
} from './data/mockData';

// UI Components
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import PatientPortal from './components/PatientPortal';
import DoctorDashboard from './components/DoctorDashboard';
import AdminPanel from './components/AdminPanel';
import AiAssistant from './components/AiAssistant';

export default function App() {
  // --- Persistent State Hooks ---
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [beds, setBeds] = useState<Bed[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [invoices, setInvoices] = useState<BillingInvoice[]>([]);
  
  // Active User session states
  const [userRole, setUserRole] = useState<'patient' | 'doctor' | 'admin' | null>(null);
  const [currentPatient, setCurrentPatient] = useState<Patient | null>(null);
  const [currentDoctor, setCurrentDoctor] = useState<Doctor | null>(null);
  
  // Navigation & Currency selectors
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [selectedCurrency, setSelectedCurrency] = useState('INR');

  // Dynamic Currencies State from live server-side rates
  const [currencies, setCurrencies] = useState(CURRENCIES);
  const [exchangeRateInfo, setExchangeRateInfo] = useState({
    provider: 'Initializing...',
    updatedAt: '',
    syncing: false,
    error: null as string | null
  });

  const fetchExchangeRates = async () => {
    setExchangeRateInfo(prev => ({ ...prev, syncing: true, error: null }));
    try {
      const res = await fetch('/api/exchange-rates');
      if (!res.ok) throw new Error(`HTTP status ${res.status}`);
      const data = await res.json();
      
      const updatedCurrencies = [
        { code: 'INR', symbol: '₹', name: 'Indian Rupee (INR)', rate: Number(data.rates.INR || 1.0) },
        { code: 'USD', symbol: '$', name: 'US Dollar (USD)', rate: Number(data.rates.USD || 0.012) },
        { code: 'EUR', symbol: '€', name: 'Euro (EUR)', rate: Number(data.rates.EUR || 0.011) },
        { code: 'GBP', symbol: '£', name: 'British Pound (GBP)', rate: Number(data.rates.GBP || 0.0095) },
      ];
      setCurrencies(updatedCurrencies);
      setExchangeRateInfo({
        provider: data.provider || 'MediNova API Gateway',
        updatedAt: new Date(data.updatedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        syncing: false,
        error: null
      });
    } catch (err: any) {
      console.warn('Failed to fetch exchange rates, using offline defaults:', err);
      setExchangeRateInfo({
        provider: 'MediNova Local Fallback',
        updatedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        syncing: false,
        error: err.message || 'Connection failure'
      });
    }
  };

  useEffect(() => {
    fetchExchangeRates();
  }, []);

  // --- Initializer from LocalStorage ---
  useEffect(() => {
    try {
      const savedPatients = localStorage.getItem('nexus_patients');
      const savedDoctors = localStorage.getItem('nexus_doctors');
      const savedBeds = localStorage.getItem('nexus_beds');
      const savedMedications = localStorage.getItem('nexus_medications');
      const savedAppointments = localStorage.getItem('nexus_appointments');
      const savedInvoices = localStorage.getItem('nexus_invoices');
      const savedRole = localStorage.getItem('nexus_role');
      const savedCurrPatient = localStorage.getItem('nexus_curr_patient');
      const savedCurrDoctor = localStorage.getItem('nexus_curr_doctor');

      if (savedPatients) setPatients(JSON.parse(savedPatients));
      else setPatients(INITIAL_PATIENTS);

      if (savedDoctors) setDoctors(JSON.parse(savedDoctors));
      else setDoctors(INITIAL_DOCTORS);

      if (savedBeds) setBeds(JSON.parse(savedBeds));
      else setBeds(INITIAL_BEDS);

      if (savedMedications) setMedications(JSON.parse(savedMedications));
      else setMedications(INITIAL_MEDICATIONS);

      if (savedAppointments) setAppointments(JSON.parse(savedAppointments));
      else setAppointments(INITIAL_APPOINTMENTS);

      if (savedInvoices) setInvoices(JSON.parse(savedInvoices));
      else setInvoices(INITIAL_INVOICES);

      if (savedRole) setUserRole(savedRole as any);
      if (savedCurrPatient) setCurrentPatient(JSON.parse(savedCurrPatient));
      if (savedCurrDoctor) setCurrentDoctor(JSON.parse(savedCurrDoctor));

    } catch (e) {
      console.error('Error reading localStorage initial state:', e);
      // Fallback
      setPatients(INITIAL_PATIENTS);
      setDoctors(INITIAL_DOCTORS);
      setBeds(INITIAL_BEDS);
      setMedications(INITIAL_MEDICATIONS);
      setAppointments(INITIAL_APPOINTMENTS);
      setInvoices(INITIAL_INVOICES);
    }
  }, []);

  // --- Saver to LocalStorage ---
  const persist = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  const updatePatients = (newPatients: Patient[]) => {
    setPatients(newPatients);
    persist('nexus_patients', newPatients);
  };

  const updateDoctors = (newDoctors: Doctor[]) => {
    setDoctors(newDoctors);
    persist('nexus_doctors', newDoctors);
  };

  const updateBeds = (newBeds: Bed[]) => {
    setBeds(newBeds);
    persist('nexus_beds', newBeds);
  };

  const updateMedications = (newMeds: Medication[]) => {
    setMedications(newMeds);
    persist('nexus_medications', newMeds);
  };

  const updateAppointments = (newApps: Appointment[]) => {
    setAppointments(newApps);
    persist('nexus_appointments', newApps);
  };

  const updateInvoices = (newInvs: BillingInvoice[]) => {
    setInvoices(newInvs);
    persist('nexus_invoices', newInvs);
  };

  // --- Session Login/Logout Handlers ---
  const handleLogin = (role: 'patient' | 'doctor' | 'admin', selectedDoc?: Doctor, patientEmail?: string) => {
    setUserRole(role);
    localStorage.setItem('nexus_role', role);

    if (role === 'patient' && patientEmail) {
      // Find existing or auto-create patient file
      const found = patients.find(p => p.email.toLowerCase() === patientEmail.toLowerCase());
      if (found) {
        setCurrentPatient(found);
        persist('nexus_curr_patient', found);
      } else {
        // Auto-create newly registered Patient
        const newPat: Patient = {
          id: `pat-${Math.floor(100 + Math.random() * 900)}`,
          name: patientEmail.split('@')[0].toUpperCase(),
          email: patientEmail,
          phone: '9692711070', // Default query number
          age: 32,
          gender: 'Male',
          bloodGroup: 'B+',
          admissionStatus: 'Pending Admission',
          symptoms: 'Initial intake portal registration.',
          paymentStatus: 'Unpaid',
          balanceDue: 0,
          paidAmount: 0,
          currency: 'INR',
          medicalRecords: []
        };
        const updated = [...patients, newPat];
        updatePatients(updated);
        setCurrentPatient(newPat);
        persist('nexus_curr_patient', newPat);
      }
      setCurrentTab('patient-portal');
    } else if (role === 'doctor' && selectedDoc) {
      setCurrentDoctor(selectedDoc);
      persist('nexus_curr_doctor', selectedDoc);
      setCurrentTab('doctor-console');
    } else {
      // Admin
      setCurrentPatient(null);
      setCurrentDoctor(null);
      setCurrentTab('dashboard');
    }
  };

  const handleLogout = () => {
    setUserRole(null);
    setCurrentPatient(null);
    setCurrentDoctor(null);
    localStorage.removeItem('nexus_role');
    localStorage.removeItem('nexus_curr_patient');
    localStorage.removeItem('nexus_curr_doctor');
    setCurrentTab('dashboard');
  };

  // --- Action Implementers ---

  // 1. Patient Books Appointment with Doctor
  const handleBookAppointment = (appData: Omit<Appointment, 'id' | 'patientId' | 'patientName'>) => {
    if (!currentPatient) return;

    const newApp: Appointment = {
      id: `app-${Math.floor(1000 + Math.random() * 9000)}`,
      patientId: currentPatient.id,
      patientName: currentPatient.name,
      ...appData
    };

    const newAppList = [...appointments, newApp];
    updateAppointments(newAppList);

    // Push alert to Doctor's Terminal
    const updatedDocs = doctors.map(doc => {
      if (doc.id === appData.doctorId) {
        const newAlert = {
          id: `alert-${Date.now()}`,
          message: `Consultation Alert: Patient ${currentPatient.name} booked a follow-up session for ${appData.date} at ${appData.time}. Reason: ${appData.reason}`,
          timestamp: new Date().toLocaleTimeString(),
          isRead: false
        };
        return {
          ...doc,
          alerts: [newAlert, ...doc.alerts],
          activePatients: doc.activePatients + 1
        };
      }
      return doc;
    });
    updateDoctors(updatedDocs);
  };

  const getRate = (code: string) => {
    const curr = currencies.find(c => c.code === code);
    return curr ? curr.rate : 1.0;
  };

  // 2. Patient triggers Immediate Admission
  const handleAdmitPatient = (roomType: 'ICU' | 'Deluxe Suite' | 'Private Room' | 'General Ward', roomNumber: string) => {
    if (!currentPatient) return;

    // A. Update Bed Status to Occupied
    const updatedBeds = beds.map(b => {
      if (b.number === roomNumber) {
        return { ...b, occupied: true, occupiedByPatientId: currentPatient.id, occupiedByPatientName: currentPatient.name };
      }
      return b;
    });
    updateBeds(updatedBeds);

    // B. Assign Doctor dynamically based on room/specialty need
    let chosenDoc = doctors[0];
    if (roomType === 'ICU') {
      chosenDoc = doctors.find(d => d.specialty.includes('Cardiology')) || doctors[0];
    } else if (roomType === 'Deluxe Suite') {
      chosenDoc = doctors.find(d => d.specialty.includes('Neurology')) || doctors[1];
    }

    const todayStr = new Date().toISOString().split('T')[0];

    // C. Update Patient admission status
    const updatedPatient: Patient = {
      ...currentPatient,
      admissionStatus: 'Admitted',
      admittedAt: `${todayStr} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      roomType,
      roomNumber,
      assignedDoctorId: chosenDoc.id,
      alerts: [...(currentPatient.alerts || []), `Immediate bed assignment completed at Room ${roomNumber}. Treatment active prior to payment.`]
    };

    const newPatients = patients.map(p => p.id === currentPatient.id ? updatedPatient : p);
    updatePatients(newPatients);
    setCurrentPatient(updatedPatient);
    persist('nexus_curr_patient', updatedPatient);

    // D. Raise default room admission Invoice (Pay After Treatment policy)
    let baseBedRate = 1500;
    const targetBed = beds.find(b => b.number === roomNumber);
    if (targetBed) {
      baseBedRate = targetBed.ratePerDay.INR;
    }

    const newInv: BillingInvoice = {
      id: `inv-${Math.floor(100 + Math.random() * 900)}`,
      patientId: currentPatient.id,
      patientName: currentPatient.name,
      date: todayStr,
      dueDate: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
      items: [
        { 
          description: `Immediate Emergency Admission Ward charges - Room ${roomNumber}`, 
          quantity: 1, 
          unitPrice: { 
            INR: baseBedRate, 
            USD: Math.round(baseBedRate * getRate('USD')), 
            EUR: Math.round(baseBedRate * getRate('EUR')), 
            GBP: Math.round(baseBedRate * getRate('GBP')) 
          } 
        }
      ],
      status: 'Pending',
      currency: 'INR',
      flexiblePaymentType: 'Pay After Treatment',
      discount: 0,
      tax: 18
    };
    updateInvoices([...invoices, newInv]);

    // E. Alert Assigned Doctor immediately
    const updatedDocs = doctors.map(doc => {
      if (doc.id === chosenDoc.id) {
        return {
          ...doc,
          alerts: [
            {
              id: `alert-${Date.now()}`,
              message: `EMERGENCY ALERT: Patient ${currentPatient.name} admitted immediately into Room ${roomNumber} (${roomType}). Clinical Symptoms: "${currentPatient.symptoms}"`,
              timestamp: new Date().toLocaleTimeString(),
              isRead: false
            },
            ...doc.alerts
          ],
          activePatients: doc.activePatients + 1
        };
      }
      return doc;
    });
    updateDoctors(updatedDocs);
  };

  // 3. Settle Patient Billing Invoice
  const handlePayInvoice = (invoiceId: string, amountPaidINR: number, paidInCurrency?: string) => {
    // Set invoice as Paid
    const updatedInvs = invoices.map(inv => {
      if (inv.id === invoiceId) {
        return { ...inv, status: 'Paid' as const, paidInCurrency: paidInCurrency || inv.currency };
      }
      return inv;
    });
    updateInvoices(updatedInvs);

    // Update patient balance
    if (currentPatient) {
      const pCurrency = paidInCurrency || currentPatient.currency || 'INR';
      const actualPaid = Math.round(amountPaidINR * getRate(pCurrency));
      const payAlert = `Payment Succeeded: Settled Invoice #${invoiceId}. Paid ${pCurrency} ${actualPaid.toLocaleString()} equivalent via secure multi-currency billing gateway.`;
      const updatedPatient: Patient = {
        ...currentPatient,
        paymentStatus: 'Paid',
        balanceDue: 0,
        paidAmount: currentPatient.paidAmount + actualPaid,
        alerts: [...(currentPatient.alerts || []), payAlert]
      };
      const newPatients = patients.map(p => p.id === currentPatient.id ? updatedPatient : p);
      updatePatients(newPatients);
      setCurrentPatient(updatedPatient);
      persist('nexus_curr_patient', updatedPatient);
    }
  };

  // 4. Update Invoice payment strategy (Defer/Installment)
  const handleUpdateInvoiceStatus = (invoiceId: string, type: 'Pay After Treatment' | 'Pay During Treatment') => {
    const updatedInvs = invoices.map(inv => {
      if (inv.id === invoiceId) {
        return { ...inv, flexiblePaymentType: type };
      }
      return inv;
    });
    updateInvoices(updatedInvs);
  };

  // 5. Doctor logs diagnostic records or prescriptions
  const handleAddMedicalRecord = (patientId: string, recordData: Omit<MedicalRecord, 'id' | 'date'>) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const newRecord: MedicalRecord = {
      id: `rec-${Math.floor(1000 + Math.random() * 9000)}`,
      date: todayStr,
      ...recordData
    };

    // Find the patient
    const targetPat = patients.find(p => p.id === patientId);
    if (!targetPat) return;

    const updatedPatient: Patient = {
      ...targetPat,
      medicalRecords: [...targetPat.medicalRecords, newRecord]
    };

    const newPatients = patients.map(p => p.id === patientId ? updatedPatient : p);
    updatePatients(newPatients);

    if (currentPatient && currentPatient.id === patientId) {
      setCurrentPatient(updatedPatient);
      persist('nexus_curr_patient', updatedPatient);
    }

    // If prescription, deduct stock in medications
    if (recordData.type === 'Prescription') {
      const parsedMedName = recordData.title.replace('Prescription: ', '').trim();
      const matchedMed = medications.find(m => m.name.toLowerCase().includes(parsedMedName.toLowerCase()));
      if (matchedMed) {
        const updatedMeds = medications.map(m => {
          if (m.id === matchedMed.id) {
            return { ...m, stock: Math.max(0, m.stock - 15) }; // Deduct typical cycle prescription unit
          }
          return m;
        });
        updateMedications(updatedMeds);
      }
    }
  };

  // 6. Doctor Discharges Patient
  const handleDischargePatient = (patientId: string) => {
    const targetPat = patients.find(p => p.id === patientId);
    if (!targetPat) return;

    // A. Free the Room/Bed
    const updatedBeds = beds.map(b => {
      if (b.number === targetPat.roomNumber) {
        return { ...b, occupied: false, occupiedByPatientId: undefined, occupiedByPatientName: undefined };
      }
      return b;
    });
    updateBeds(updatedBeds);

    // B. Log Discharge Summary in records
    const todayStr = new Date().toISOString().split('T')[0];
    const newRecord: MedicalRecord = {
      id: `rec-${Math.floor(1000 + Math.random() * 9000)}`,
      date: todayStr,
      type: 'Discharge Summary',
      title: 'Discharge Summary & Medical Release',
      doctorName: currentDoctor ? currentDoctor.name : 'Attending Physician',
      description: 'Patient discharged in clinically stable condition with full recovery clearance.',
      details: 'Vitals: Stable and normal.\nMobility: Clear and unassisted.\nFollow-up: Set in 15 days via outpatient planner.'
    };

    // C. Update Patient record status
    const updatedPatient: Patient = {
      ...targetPat,
      admissionStatus: 'Discharged',
      roomNumber: undefined,
      roomType: undefined,
      medicalRecords: [...targetPat.medicalRecords, newRecord]
    };

    const newPatients = patients.map(p => p.id === patientId ? updatedPatient : p);
    updatePatients(newPatients);

    if (currentPatient && currentPatient.id === patientId) {
      setCurrentPatient(updatedPatient);
      persist('nexus_curr_patient', updatedPatient);
    }
  };

  // 7. Clear Doctor notifications
  const handleClearDoctorAlerts = (docId: string) => {
    const updatedDocs = doctors.map(doc => {
      if (doc.id === docId) {
        return { ...doc, alerts: [] };
      }
      return doc;
    });
    updateDoctors(updatedDocs);
    if (currentDoctor && currentDoctor.id === docId) {
      const updatedCurr = { ...currentDoctor, alerts: [] };
      setCurrentDoctor(updatedCurr);
      persist('nexus_curr_doctor', updatedCurr);
    }
  };

  // 8. Add a new bed manually (Staff Admin)
  const handleAddBed = (newBed: Bed) => {
    updateBeds([...beds, newBed]);
  };

  // 9. Restock Pharmaceuticals (Staff Admin)
  const handleRestockMedication = (medId: string, count: number) => {
    const updatedMeds = medications.map(m => {
      if (m.id === medId) {
        return { ...m, stock: m.stock + count };
      }
      return m;
    });
    updateMedications(updatedMeds);
  };

  // 10. Admin issues fresh manual Invoice
  const handleCreateInvoice = (newInv: BillingInvoice) => {
    updateInvoices([...invoices, newInv]);
  };

  // Get active user's details for UI Header
  const activeUserName = useMemo(() => {
    if (userRole === 'patient' && currentPatient) return currentPatient.name;
    if (userRole === 'doctor' && currentDoctor) return currentDoctor.name;
    if (userRole === 'admin') return 'Staff Operations Director';
    return 'Anonymous';
  }, [userRole, currentPatient, currentDoctor]);

  const activeUserSubText = useMemo(() => {
    if (userRole === 'patient' && currentPatient) return currentPatient.email;
    if (userRole === 'doctor' && currentDoctor) return currentDoctor.specialty;
    if (userRole === 'admin') return 'MediNova Operations Control';
    return '';
  }, [userRole, currentPatient, currentDoctor]);

  // If NOT logged in, show login portal
  if (!userRole) {
    return (
      <Login 
        onLogin={handleLogin} 
        doctors={doctors.length > 0 ? doctors : INITIAL_DOCTORS} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      
      {/* Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        userRole={userRole}
        userName={activeUserName}
        userSubText={activeUserSubText}
        onLogout={handleLogout}
      />

      {/* Main Container */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        
        {/* Header Console */}
        <Header
          currentTab={currentTab}
          selectedCurrency={selectedCurrency}
          setSelectedCurrency={setSelectedCurrency}
          title={currentTab}
          currencies={currencies}
          exchangeRateInfo={exchangeRateInfo}
          onSyncExchangeRates={fetchExchangeRates}
        />

        {/* Tab Router Content Wrapper */}
        <main className="flex-grow pb-12">
          {currentTab === 'dashboard' && (
            <Dashboard
              patients={patients}
              doctors={doctors}
              beds={beds}
              medications={medications}
              invoices={invoices}
              currency={selectedCurrency}
              currencies={currencies}
              exchangeRateInfo={exchangeRateInfo}
              onSyncExchangeRates={fetchExchangeRates}
            />
          )}

          {currentTab === 'patient-portal' && currentPatient && (
            <PatientPortal
              currentPatient={currentPatient}
              doctors={doctors}
              beds={beds}
              appointments={appointments}
              invoices={invoices}
              currency={selectedCurrency}
              currencies={currencies}
              onBookAppointment={handleBookAppointment}
              onAdmitPatient={handleAdmitPatient}
              onPayInvoice={handlePayInvoice}
              onUpdateInvoiceStatus={handleUpdateInvoiceStatus}
            />
          )}

          {currentTab === 'doctor-console' && currentDoctor && (
            <DoctorDashboard
              currentDoctor={currentDoctor}
              patients={patients}
              medications={medications}
              onAddMedicalRecord={handleAddMedicalRecord}
              onDischargePatient={handleDischargePatient}
              onClearDoctorAlerts={handleClearDoctorAlerts}
              doctors={doctors}
            />
          )}

          {currentTab === 'admin-panel' && (
            <AdminPanel
              patients={patients}
              doctors={doctors}
              beds={beds}
              medications={medications}
              invoices={invoices}
              currency={selectedCurrency}
              currencies={currencies}
              onAddBed={handleAddBed}
              onRestockMedication={handleRestockMedication}
              onCreateInvoice={handleCreateInvoice}
            />
          )}

          {currentTab === 'ai-assistant' && (
            <AiAssistant
              userRole={userRole}
              patientAge={currentPatient ? currentPatient.age : 35}
              patientGender={currentPatient ? currentPatient.gender : 'Male'}
              patientHistory={currentPatient ? currentPatient.symptoms : ''}
            />
          )}
        </main>
      </div>
    </div>
  );
}
