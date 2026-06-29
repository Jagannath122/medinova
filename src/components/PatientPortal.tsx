import React, { useState, useMemo } from 'react';
import { 
  Patient, 
  Doctor, 
  Bed, 
  Appointment, 
  BillingInvoice 
} from '../types';
import { 
  CURRENCY_SYMBOLS
} from '../data/mockData';
import { 
  Calendar, 
  FileText, 
  CreditCard, 
  Activity, 
  Heart, 
  CheckCircle, 
  ShieldAlert, 
  ArrowRight, 
  BedDouble, 
  Clock, 
  ExternalLink,
  Globe
} from 'lucide-react';

interface PatientPortalProps {
  currentPatient: Patient;
  doctors: Doctor[];
  beds: Bed[];
  appointments: Appointment[];
  invoices: BillingInvoice[];
  currency: string;
  currencies: { code: string; symbol: string; name: string; rate: number }[];
  onBookAppointment: (appointment: Omit<Appointment, 'id' | 'patientId' | 'patientName'>) => void;
  onAdmitPatient: (roomType: 'ICU' | 'Deluxe Suite' | 'Private Room' | 'General Ward', roomNumber: string) => void;
  onPayInvoice: (invoiceId: string, amount: number, paidInCurrency?: string) => void;
  onUpdateInvoiceStatus: (invoiceId: string, type: 'Pay After Treatment' | 'Pay During Treatment') => void;
}

export default function PatientPortal({
  currentPatient,
  doctors,
  beds,
  appointments,
  invoices,
  currency,
  currencies,
  onBookAppointment,
  onAdmitPatient,
  onPayInvoice,
  onUpdateInvoiceStatus
}: PatientPortalProps) {
  // Navigation Tabs inside Portal
  const [activeSubTab, setActiveSubTab] = useState<'room' | 'appointments' | 'records' | 'billing'>('room');
  
  // Track selected payment currencies per invoice ID
  const [payCurrencyForInvoice, setPayCurrencyForInvoice] = useState<Record<string, string>>({});

  // Appointment Scheduler Form state
  const [schedDoctorId, setSchedDoctorId] = useState(doctors[0]?.id || '');
  const [schedDate, setSchedDate] = useState('2026-06-25');
  const [schedTime, setSchedTime] = useState('10:00 AM');
  const [schedReason, setSchedReason] = useState('');
  const [schedSuccess, setSchedSuccess] = useState(false);

  // Bed Selection state (if not admitted)
  const [selectedBedType, setSelectedBedType] = useState<'ICU' | 'Deluxe Suite' | 'Private Room' | 'General Ward'>('ICU');
  const [selectedBedNo, setSelectedBedNo] = useState('');

  const activeCurrency = useMemo(() => {
    return currencies.find(c => c.code === currency) || currencies[0];
  }, [currency, currencies]);

  const currencySymbol = CURRENCY_SYMBOLS[currency] || '₹';

  // Available beds for selection
  const availableBedsForType = useMemo(() => {
    return beds.filter(b => b.type === selectedBedType && !b.occupied);
  }, [beds, selectedBedType]);

  // Set default bed number when bed type changes
  React.useEffect(() => {
    if (availableBedsForType.length > 0) {
      setSelectedBedNo(availableBedsForType[0].number);
    } else {
      setSelectedBedNo('');
    }
  }, [availableBedsForType]);

  const convertAmount = (amountINR: number) => {
    return Math.round(amountINR * activeCurrency.rate);
  };

  // Filter patient's records, appointments, invoices
  const patientInvoices = useMemo(() => {
    return invoices.filter(i => i.patientId === currentPatient.id);
  }, [invoices, currentPatient.id]);

  const patientAppointments = useMemo(() => {
    return appointments.filter(a => a.patientId === currentPatient.id);
  }, [appointments, currentPatient.id]);

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedReason.trim()) return;

    const doc = doctors.find(d => d.id === schedDoctorId) || doctors[0];

    onBookAppointment({
      doctorId: doc.id,
      doctorName: doc.name,
      specialty: doc.specialty,
      date: schedDate,
      time: schedTime,
      reason: schedReason,
      status: 'Scheduled',
      consultationFee: { INR: 1000, USD: 12, EUR: 11, GBP: 9.5 }
    });

    setSchedReason('');
    setSchedSuccess(true);
    setTimeout(() => setSchedSuccess(false), 4000);
  };

  const handleBedClaim = () => {
    if (!selectedBedNo) return;
    onAdmitPatient(selectedBedType, selectedBedNo);
  };

  return (
    <div className="p-6 space-y-6 font-sans">
      {/* Patient Welcome Header */}
      <div className="bg-gradient-to-r from-[#0B2545] to-[#0052CC] p-6 rounded-2xl border border-slate-800 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-[#00A86B]/20 text-[#00A86B] text-[10px] font-extrabold uppercase tracking-wide border border-[#00A86B]/30">
              Nexus Member Verified
            </span>
            <span className="text-xs text-slate-300">ID: {currentPatient.id}</span>
          </div>
          <h3 className="text-2xl font-black tracking-tight">Welcome, {currentPatient.name}</h3>
          <p className="text-xs text-slate-300">
            Emergency Contacts Registry: +91 9692711070 | Centurion University Project
          </p>
        </div>

        {/* Short Bed Allocation Status */}
        <div className="bg-white/10 p-3.5 rounded-xl border border-white/10 flex items-center gap-3">
          <div className={`p-2 rounded-lg ${currentPatient.admissionStatus === 'Admitted' ? 'bg-[#00A86B]/20 text-[#00A86B]' : 'bg-rose-500/20 text-rose-300'}`}>
            <BedDouble className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-300 font-bold uppercase tracking-wide">Admission Status</div>
            <div className="text-sm font-black">
              {currentPatient.admissionStatus === 'Admitted' 
                ? `Admitted: Room ${currentPatient.roomNumber} (${currentPatient.roomType})` 
                : 'Outpatient / Pending Room'}
            </div>
          </div>
        </div>
      </div>

      {/* Internal Navigation Tabs */}
      <div className="flex border-b border-slate-200 gap-1 bg-white p-1 rounded-xl shadow-sm">
        <button
          id="btn-subtab-room"
          onClick={() => setActiveSubTab('room')}
          className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'room'
              ? 'bg-[#0052CC] text-white shadow-sm'
              : 'text-slate-600 hover:text-[#0B2545] hover:bg-slate-50'
          }`}
        >
          <BedDouble className="h-4 w-4" />
          <span>Immediate Bed Assignment</span>
        </button>
        
        <button
          id="btn-subtab-appointments"
          onClick={() => setActiveSubTab('appointments')}
          className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'appointments'
              ? 'bg-[#0052CC] text-white shadow-sm'
              : 'text-slate-600 hover:text-[#0B2545] hover:bg-slate-50'
          }`}
        >
          <Calendar className="h-4 w-4" />
          <span>Book Global Specialist</span>
        </button>

        <button
          id="btn-subtab-records"
          onClick={() => setActiveSubTab('records')}
          className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'records'
              ? 'bg-[#0052CC] text-white shadow-sm'
              : 'text-slate-600 hover:text-[#0B2545] hover:bg-slate-50'
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>My Medical Safe-Vault</span>
        </button>

        <button
          id="btn-subtab-billing"
          onClick={() => setActiveSubTab('billing')}
          className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'billing'
              ? 'bg-[#0052CC] text-white shadow-sm'
              : 'text-slate-600 hover:text-[#0B2545] hover:bg-slate-50'
          }`}
        >
          <CreditCard className="h-4 w-4" />
          <span>Flexible Bill Settlement</span>
        </button>
      </div>

      {/* TAB CONTENT 1: IMMEDIATE BED ASSIGNMENT */}
      {activeSubTab === 'room' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Status Explanation */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-7 space-y-4">
            <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight pb-3 border-b border-slate-100 flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#00A86B]" />
              <span>Emergency Direct Admission Protocol</span>
            </h4>
            
            <p className="text-xs text-slate-600 leading-relaxed">
              At <strong>MediNova Nexus Pvt. Ltd.</strong>, we run on a non-delayed treatment workflow. Every arriving patient is entitled to an immediate clinical bed allocation <strong>before financial verification or credit card capture</strong>. 
            </p>

            {currentPatient.admissionStatus === 'Admitted' ? (
              <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                <div className="space-y-1">
                  <h5 className="text-xs font-extrabold text-emerald-950">Room Allocation Active</h5>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    You are successfully registered and admitted into bed <strong>{currentPatient.roomNumber} ({currentPatient.roomType})</strong>. 
                    Your clinical vital monitor is active. Your primary doctor is receiving alerts.
                  </p>
                  <p className="text-[11px] font-bold text-[#0052CC] mt-1">Admitted on: {currentPatient.admittedAt}</p>
                </div>
              </div>
            ) : (
              <div className="bg-rose-50 p-4 rounded-xl border border-rose-100 flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 text-rose-600 mt-0.5 flex-shrink-0" />
                <div className="space-y-1">
                  <h5 className="text-xs font-extrabold text-rose-950">No Bed Assigned Yet</h5>
                  <p className="text-xs text-rose-800 leading-relaxed">
                    You are registered as an outpatient. If you require critical care or an overnight clinical monitoring stay, select a vacant room type below to activate your immediate direct-admission route.
                  </p>
                </div>
              </div>
            )}

            {/* If NOT admitted, show bed selector */}
            {currentPatient.admissionStatus !== 'Admitted' && (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 space-y-4">
                <strong className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Select Your Preferred Bed / Suite:</strong>
                
                <div className="grid grid-cols-2 gap-3">
                  {(['ICU', 'Deluxe Suite', 'Private Room', 'General Ward'] as const).map((type) => (
                    <button
                      key={type}
                      id={`select-claim-type-${type.replace(' ', '-')}`}
                      onClick={() => setSelectedBedType(type)}
                      className={`p-3 rounded-lg border text-left transition-all ${
                        selectedBedType === type
                          ? 'bg-white border-[#0052CC] ring-2 ring-[#0052CC]/10 shadow-sm'
                          : 'bg-white/50 border-slate-200 hover:bg-white'
                      }`}
                    >
                      <span className="text-xs font-extrabold text-slate-800 block">{type}</span>
                      <span className="text-[10px] text-slate-500 block">
                        Rate: {currencySymbol} {convertAmount(type === 'ICU' ? 8000 : type === 'Deluxe Suite' ? 12000 : type === 'Private Room' ? 5000 : 1500).toLocaleString()}/day
                      </span>
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Available Room Numbers</label>
                  {availableBedsForType.length > 0 ? (
                    <select
                      id="select-claim-bed-no"
                      value={selectedBedNo}
                      onChange={(e) => setSelectedBedNo(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 bg-white rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0052CC]"
                    >
                      {availableBedsForType.map(bed => (
                        <option key={bed.number} value={bed.number}>
                          Bed {bed.number} (Floor {bed.floor} - Wing {bed.wing})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="text-xs text-rose-600 font-semibold italic bg-rose-50 p-2.5 rounded-lg border border-rose-100">
                      ⚠️ No vacant units are currently available for {selectedBedType}. Please contact our main support desk at 9692711070 for emergency bypass.
                    </div>
                  )}
                </div>

                <button
                  id="btn-claim-bed-submit"
                  type="button"
                  onClick={handleBedClaim}
                  disabled={!selectedBedNo}
                  className="w-full py-2.5 bg-[#00A86B] hover:bg-[#008f5a] disabled:bg-slate-300 text-white font-extrabold rounded-lg text-xs tracking-wider uppercase shadow transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle className="h-4.5 w-4.5" />
                  <span>Confirm Immediate Admission Now</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Stats Summary */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-5 flex flex-col justify-between">
            <div className="space-y-4">
              <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight pb-3 border-b border-slate-100">
                Hospital Policy Core Markers
              </h4>
              
              <ul className="space-y-3.5 text-xs text-slate-600 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="h-5 w-5 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 font-bold text-xs flex-shrink-0">✓</span>
                  <span><strong>Zero Pre-admission Fees</strong>: Admissions are completed instantaneously before any card or cash swipe.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="h-5 w-5 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 font-bold text-xs flex-shrink-0">✓</span>
                  <span><strong>On-demand Physician Alerts</strong>: When you occupy a bed, your doctor receives immediate terminal notifications.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="h-5 w-5 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 font-bold text-xs flex-shrink-0">✓</span>
                  <span><strong>Flexible Payment Period</strong>: Settle bill structures at any time during treatment or fully after discharge.</span>
                </li>
              </ul>
            </div>

            <div className="border-t border-slate-100 pt-4 mt-6 text-center text-xs">
              <span className="font-semibold text-slate-400">Emergency Careline: </span>
              <strong className="text-[#0052CC] font-black">+91 9692711070</strong>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: BOOK GLOBAL SPECIALIST */}
      {activeSubTab === 'appointments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Scheduling Form (7 cols) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-7 space-y-4">
            <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight pb-3 border-b border-slate-100">
              Schedule Specialist Consultation
            </h4>

            {schedSuccess && (
              <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-r-lg">
                <p className="text-xs font-semibold text-emerald-800">
                  ✓ Appointment Scheduled Successfully! Your doctor has been alerted via SMS.
                </p>
              </div>
            )}

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Select Physician / Field</label>
                <select
                  id="sched-doctor"
                  value={schedDoctorId}
                  onChange={(e) => setSchedDoctorId(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-300 bg-white rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0052CC]"
                >
                  {doctors.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.specialty}) • {d.location}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Consultation Date</label>
                  <input
                    id="sched-date"
                    type="date"
                    value={schedDate}
                    onChange={(e) => setSchedDate(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0052CC]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Consultation Time</label>
                  <select
                    id="sched-time"
                    value={schedTime}
                    onChange={(e) => setSchedTime(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 bg-white rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0052CC]"
                  >
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="11:30 AM">11:30 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="03:30 PM">03:30 PM</option>
                    <option value="04:30 PM">04:30 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Reason for Visit / Main Symptoms</label>
                <textarea
                  id="sched-reason"
                  rows={3}
                  required
                  placeholder="Explain symptoms or reason for scheduling..."
                  value={schedReason}
                  onChange={(e) => setSchedReason(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0052CC]"
                />
              </div>

              <button
                id="btn-confirm-appointment"
                type="submit"
                className="w-full py-2.5 bg-[#0052CC] hover:bg-[#003d99] text-white font-extrabold rounded-lg text-xs tracking-wider uppercase shadow transition-all flex items-center justify-center gap-2"
              >
                <Calendar className="h-4.5 w-4.5" />
                <span>Confirm Live Appointment Slot</span>
              </button>
            </form>
          </div>

          {/* Bookings Summary list (5 cols) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-5 space-y-4">
            <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight pb-3 border-b border-slate-100">
              Active Consultation Bookings
            </h4>

            {patientAppointments.length > 0 ? (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {patientAppointments.map(app => (
                  <div key={app.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#0B2545]">{app.doctorName}</span>
                      <span className="px-2 py-0.5 rounded bg-blue-100 text-[#0052CC] text-[9px] font-black uppercase tracking-wider">
                        {app.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium">
                      {app.specialty}
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold border-t border-slate-200/60 pt-2">
                      <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {app.date}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {app.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400 text-xs font-semibold italic">
                No upcoming consultations catalogued.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: MEDICAL SAFE-VAULT */}
      {activeSubTab === 'records' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight">Electronic Medical Safe-Vault</h4>
              <p className="text-[11px] text-slate-500">Secure, audit-compliant access to lab diagnostic reports and medication charts.</p>
            </div>
            <span className="text-[10px] bg-emerald-100 text-[#00A86B] font-extrabold tracking-widest px-2 py-0.5 rounded uppercase">
              Encrypted
            </span>
          </div>

          {currentPatient.medicalRecords.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentPatient.medicalRecords.map((record) => (
                <div key={record.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between gap-3 hover:border-[#0052CC]/30 transition-all">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[9px] font-bold tracking-wider uppercase">
                        {record.type}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">{record.date}</span>
                    </div>
                    <h5 className="text-sm font-black text-[#0B2545] leading-tight pt-1">{record.title}</h5>
                    <p className="text-[11px] text-[#0052CC] font-bold">Attending: {record.doctorName}</p>
                    <p className="text-xs text-slate-500 pt-1 leading-relaxed">{record.description}</p>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/60 font-mono text-[10px] text-slate-600 whitespace-pre-line leading-normal">
                    {record.details}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm text-center text-slate-400 text-xs italic font-semibold">
              No clinical records have been logged in your vault yet. Admission-activated profiles will display charts post physician rounds.
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT 4: FLEXIBLE BILL SETTLEMENT */}
      {activeSubTab === 'billing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* List of Invoices (7 cols) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-7 space-y-4">
            <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight pb-3 border-b border-slate-100">
              Active Medical Invoices
            </h4>

            {patientInvoices.length > 0 ? (
              <div className="space-y-4">
                {patientInvoices.map((inv) => {
                  // Sum subtotal in base INR
                  let subtotalINR = 0;
                  inv.items.forEach(it => {
                    subtotalINR += (it.unitPrice.INR * it.quantity);
                  });
                  const taxValueINR = subtotalINR * (inv.tax / 100);
                  const discountValueINR = subtotalINR * (inv.discount / 100);
                  const finalTotalINR = subtotalINR + taxValueINR - discountValueINR;

                  // Convert to active currency
                  const displayedTotal = convertAmount(finalTotalINR);

                  return (
                    <div key={inv.id} className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/50 flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-black text-[#0052CC] uppercase tracking-wider">Invoice #{inv.id}</span>
                          <div className="text-[11px] text-slate-400 font-bold">Issued: {inv.date} | Due: {inv.dueDate}</div>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            inv.status === 'Paid' 
                              ? 'bg-emerald-100 text-emerald-800' 
                              : inv.status === 'Partially Paid' 
                              ? 'bg-amber-100 text-amber-800' 
                              : 'bg-rose-100 text-rose-800'
                          }`}>
                            {inv.status}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500 mt-1 italic">
                            Protocol: {inv.flexiblePaymentType}
                          </span>
                        </div>
                      </div>

                      {/* Items Roster */}
                      <div className="border-t border-b border-slate-200/60 py-3 space-y-2">
                        {inv.items.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs font-semibold">
                            <span className="text-slate-600">{item.description} (x{item.quantity})</span>
                            <span className="text-[#0B2545]">
                              {currencySymbol} {convertAmount(item.unitPrice.INR * item.quantity).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Summary calculations */}
                      <div className="space-y-1.5 self-end w-60">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                          <span>Subtotal:</span>
                          <span>{currencySymbol} {convertAmount(subtotalINR).toLocaleString()}</span>
                        </div>
                        {inv.discount > 0 && (
                          <div className="flex items-center justify-between text-xs font-semibold text-emerald-600">
                            <span>Discount ({inv.discount}%):</span>
                            <span>-{currencySymbol} {convertAmount(discountValueINR).toLocaleString()}</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                          <span>Tax / GST ({inv.tax}%):</span>
                          <span>+{currencySymbol} {convertAmount(taxValueINR).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm font-black text-[#0B2545] border-t border-slate-300 pt-1.5">
                          <span>Total Invoice Cost:</span>
                          <span>{currencySymbol} {displayedTotal.toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Actions */}
                      {inv.status !== 'Paid' && (
                        <div className="space-y-3.5 pt-2 border-t border-slate-200">
                          {/* Multi-Currency Payment Selector widget */}
                          <div className="bg-slate-100/80 p-3 rounded-xl border border-slate-200 flex flex-col gap-2">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block flex items-center gap-1">
                              <Globe className="h-3 w-3 text-[#0052CC]" /> Select Payment Settlement Currency
                            </label>
                            <div className="grid grid-cols-4 gap-1.5">
                              {currencies.map((curr) => {
                                const isSelected = (payCurrencyForInvoice[inv.id] || inv.currency || 'INR') === curr.code;
                                return (
                                  <button
                                    key={curr.code}
                                    id={`btn-select-pay-curr-${curr.code}-${inv.id}`}
                                    type="button"
                                    onClick={() => setPayCurrencyForInvoice(prev => ({ ...prev, [inv.id]: curr.code }))}
                                    className={`py-1.5 px-2 rounded-lg text-[10px] font-black border transition-all ${
                                      isSelected
                                        ? 'bg-[#0052CC] border-[#0052CC] text-white shadow-sm'
                                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                                    }`}
                                  >
                                    {curr.code}
                                  </button>
                                );
                              })}
                            </div>
                            <div className="text-xs font-bold text-slate-600 flex justify-between mt-1 pt-1.5 border-t border-slate-200/40">
                              <span>Settlement Due ({payCurrencyForInvoice[inv.id] || inv.currency || 'INR'}):</span>
                              <span className="text-emerald-700 font-extrabold">
                                {CURRENCY_SYMBOLS[payCurrencyForInvoice[inv.id] || inv.currency || 'INR'] || '₹'} {' '}
                                {Math.round(finalTotalINR * (currencies.find(c => c.code === (payCurrencyForInvoice[inv.id] || inv.currency || 'INR'))?.rate || 1)).toLocaleString()}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2.5">
                            <button
                              id={`btn-pay-later-${inv.id}`}
                              onClick={() => onUpdateInvoiceStatus(inv.id, 'Pay After Treatment')}
                              className="flex-1 py-2 px-3 border border-slate-300 rounded-lg text-[11px] font-bold text-slate-700 hover:bg-slate-50 focus:outline-none transition-all"
                            >
                              Defer to Post-Treatment
                            </button>
                            
                            <button
                              id={`btn-pay-during-${inv.id}`}
                              onClick={() => onUpdateInvoiceStatus(inv.id, 'Pay During Treatment')}
                              className="flex-1 py-2 px-3 border border-[#0052CC] text-[#0052CC] font-bold rounded-lg text-[11px] hover:bg-blue-50/50 focus:outline-none transition-all"
                            >
                              Set to Installment Plan
                            </button>

                            <button
                              id={`btn-pay-now-${inv.id}`}
                              onClick={() => onPayInvoice(inv.id, finalTotalINR, payCurrencyForInvoice[inv.id] || inv.currency || 'INR')}
                              className="flex-1 py-2 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold rounded-lg text-[11px] uppercase tracking-wider shadow focus:outline-none transition-all"
                            >
                              Settle Balance Now
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400 text-xs italic font-semibold">
                No active billing records issued under your file.
              </div>
            )}
          </div>

          {/* Flexible Options explanation (5 cols) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-5 space-y-4">
            <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight pb-3 border-b border-slate-100">
              Post-Treatment Settlement Structure
            </h4>

            <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
              <p>
                In concordance with the MediNova Nexus healthcare equity charter, no clinical service is blocked due to an open invoice. 
              </p>

              <div className="bg-blue-50 p-3.5 rounded-xl border border-blue-100 space-y-2 text-[#0B2545]">
                <strong className="block text-[#0052CC]">🛡️ Pre-Authorized Payment Options:</strong>
                <ul className="space-y-2 list-disc list-inside">
                  <li><strong>Pay After Treatment</strong>: Fully defer all bed, pharmacy, and diagnostic items until discharge.</li>
                  <li><strong>Pay During Treatment</strong>: Split charges into interest-free installment units.</li>
                  <li><strong>Multilingual Currency</strong>: All payments accepted natively in INR ₹, USD $, EUR €, or GBP £.</li>
                </ul>
              </div>

              <div className="pt-2 text-center text-[11px] text-slate-400">
                Billing Support: <strong className="text-slate-600 font-bold">+91 9692711070</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
