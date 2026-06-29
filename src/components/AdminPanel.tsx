import React, { useState, useMemo } from 'react';
import { 
  Patient, 
  Doctor, 
  Bed, 
  Medication, 
  BillingInvoice 
} from '../types';
import { 
  CURRENCY_SYMBOLS
} from '../data/mockData';
import { 
  Plus, 
  Trash2, 
  PackageCheck, 
  Clipboard, 
  CreditCard, 
  Hospital, 
  SlidersHorizontal, 
  UserPlus, 
  ShieldAlert, 
  PlusCircle, 
  BadgeHelp 
} from 'lucide-react';

interface AdminPanelProps {
  patients: Patient[];
  doctors: Doctor[];
  beds: Bed[];
  medications: Medication[];
  invoices: BillingInvoice[];
  currency: string;
  currencies: { code: string; symbol: string; name: string; rate: number }[];
  onAddBed: (bed: Bed) => void;
  onRestockMedication: (medId: string, count: number) => void;
  onCreateInvoice: (invoice: BillingInvoice) => void;
}

export default function AdminPanel({
  patients,
  doctors,
  beds,
  medications,
  invoices,
  currency,
  currencies,
  onAddBed,
  onRestockMedication,
  onCreateInvoice,
}: AdminPanelProps) {
  const [adminTab, setAdminTab] = useState<'beds' | 'pharmacy' | 'billing' | 'about'>('beds');

  // Add Bed Form State
  const [newBedNo, setNewBedNo] = useState('');
  const [newBedType, setNewBedType] = useState<'ICU' | 'Deluxe Suite' | 'Private Room' | 'General Ward'>('ICU');
  const [newBedFloor, setNewBedFloor] = useState('1');
  const [newBedWing, setNewBedWing] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [bedSuccess, setBedSuccess] = useState(false);

  // Pharmacy Restock helper
  const [restockAmount, setRestockAmount] = useState<Record<string, number>>({});

  // Create Invoice Form State
  const [invPatientId, setInvPatientId] = useState(patients[0]?.id || '');
  const [invDesc, setInvDesc] = useState('');
  const [invCurrency, setInvCurrency] = useState('INR');
  const [invAmountINR, setInvAmountINR] = useState('');
  const [invoiceSuccess, setInvoiceSuccess] = useState(false);

  const currencySymbol = CURRENCY_SYMBOLS[currency] || '₹';

  const activeCurrency = useMemo(() => {
    return currencies.find(c => c.code === currency) || currencies[0];
  }, [currency, currencies]);

  const getRate = (code: string) => {
    const curr = currencies.find(c => c.code === code);
    return curr ? curr.rate : 1.0;
  };

  const handleAddBedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBedNo.trim()) return;

    // Check duplicate
    if (beds.some(b => b.number === newBedNo.trim())) {
      alert('Bed number already exists!');
      return;
    }

    // Assign base tariffs per bed type
    let tariffINR = 1500;
    if (newBedType === 'ICU') tariffINR = 8000;
    else if (newBedType === 'Deluxe Suite') tariffINR = 12000;
    else if (newBedType === 'Private Room') tariffINR = 5000;

    onAddBed({
      number: newBedNo.trim().toUpperCase(),
      type: newBedType,
      floor: parseInt(newBedFloor),
      wing: newBedWing,
      occupied: false,
      ratePerDay: {
        INR: tariffINR,
        USD: Math.round(tariffINR * getRate('USD')),
        EUR: Math.round(tariffINR * getRate('EUR')),
        GBP: Math.round(tariffINR * getRate('GBP')),
      }
    });

    setNewBedNo('');
    setBedSuccess(true);
    setTimeout(() => setBedSuccess(false), 3000);
  };

  const handleRestockSubmit = (medId: string) => {
    const amt = restockAmount[medId] || 0;
    if (amt <= 0) return;

    onRestockMedication(medId, amt);
    setRestockAmount(prev => ({ ...prev, [medId]: 0 }));
  };

  const handleInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredAmt = parseFloat(invAmountINR);
    if (!invPatientId || !invDesc.trim() || isNaN(enteredAmt) || enteredAmt <= 0) return;

    const pat = patients.find(p => p.id === invPatientId);
    if (!pat) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const due = new Date();
    due.setDate(due.getDate() + 15);
    const dueStr = due.toISOString().split('T')[0];

    // Convert entered amount in invCurrency to base INR
    const rateOfEntered = getRate(invCurrency);
    const amountINR = Math.round(enteredAmt / (rateOfEntered || 0.012));

    onCreateInvoice({
      id: `inv-${Math.floor(100 + Math.random() * 900)}`,
      patientId: pat.id,
      patientName: pat.name,
      date: todayStr,
      dueDate: dueStr,
      items: [
        { 
          description: invDesc.trim(), 
          quantity: 1, 
          unitPrice: { 
            INR: amountINR, 
            USD: Math.round(amountINR * getRate('USD')), 
            EUR: Math.round(amountINR * getRate('EUR')), 
            GBP: Math.round(amountINR * getRate('GBP')) 
          } 
        }
      ],
      status: 'Pending',
      currency: invCurrency,
      flexiblePaymentType: 'Pay After Treatment',
      discount: 0,
      tax: 18
    });

    setInvDesc('');
    setInvAmountINR('');
    setInvoiceSuccess(true);
    setTimeout(() => setInvoiceSuccess(false), 3000);
  };

  return (
    <div className="p-6 space-y-6 font-sans">
      
      {/* Sub Tabs */}
      <div className="flex border-b border-slate-200 gap-1 bg-white p-1 rounded-xl shadow-sm">
        <button
          id="admin-tab-beds"
          onClick={() => setAdminTab('beds')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            adminTab === 'beds' ? 'bg-[#0052CC] text-white' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Hospital className="h-4 w-4" />
          <span>Bed Management</span>
        </button>

        <button
          id="admin-tab-pharmacy"
          onClick={() => setAdminTab('pharmacy')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            adminTab === 'pharmacy' ? 'bg-[#0052CC] text-white' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <PackageCheck className="h-4 w-4" />
          <span>Pharmacy Stock</span>
        </button>

        <button
          id="admin-tab-billing"
          onClick={() => setAdminTab('billing')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            adminTab === 'billing' ? 'bg-[#0052CC] text-white' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <CreditCard className="h-4 w-4" />
          <span>Billing Controller</span>
        </button>

        <button
          id="admin-tab-about"
          onClick={() => setAdminTab('about')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            adminTab === 'about' ? 'bg-[#0052CC] text-white' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <BadgeHelp className="h-4 w-4" />
          <span>Academic Cover Sheet</span>
        </button>
      </div>

      {/* ADMIN TAB 1: BED REGISTRY MASTER */}
      {adminTab === 'beds' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Add Bed Form (5 cols) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-5 space-y-4">
            <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight pb-3 border-b border-slate-100">
              Onboard New Bed / Room Unit
            </h4>

            {bedSuccess && (
              <div className="bg-emerald-50 border-l-4 border-emerald-500 p-3 rounded-r-lg text-xs font-semibold text-emerald-800">
                ✓ New Bed Unit registered successfully into roster.
              </div>
            )}

            <form onSubmit={handleAddBedSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Bed Number (ID Code)</label>
                <input
                  id="add-bed-no"
                  type="text"
                  required
                  placeholder="e.g. ICU-104, DLX-204"
                  value={newBedNo}
                  onChange={(e) => setNewBedNo(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0052CC]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Bed Type Category</label>
                  <select
                    id="add-bed-type"
                    value={newBedType}
                    onChange={(e) => setNewBedType(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 bg-white rounded-lg text-xs font-semibold text-slate-700"
                  >
                    <option value="ICU">ICU Critical</option>
                    <option value="Deluxe Suite">Deluxe Suite</option>
                    <option value="Private Room">Private Room</option>
                    <option value="General Ward">General Ward</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Floor Location</label>
                  <select
                    id="add-bed-floor"
                    value={newBedFloor}
                    onChange={(e) => setNewBedFloor(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 bg-white rounded-lg text-xs font-semibold text-slate-700"
                  >
                    <option value="1">1st Floor (Critical Care)</option>
                    <option value="2">2nd Floor (Surgical Suites)</option>
                    <option value="3">3rd Floor (Private)</option>
                    <option value="4">4th Floor (General Ward)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Institutional Wing Zone</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['A', 'B', 'C', 'D'] as const).map((wing) => (
                    <button
                      key={wing}
                      id={`add-bed-wing-${wing}`}
                      type="button"
                      onClick={() => setNewBedWing(wing)}
                      className={`py-1.5 border rounded-lg text-xs font-bold transition-all ${
                        newBedWing === wing
                          ? 'bg-[#0052CC] border-[#0052CC] text-white shadow-sm'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      Wing {wing}
                    </button>
                  ))}
                </div>
              </div>

              <button
                id="btn-add-bed-submit"
                type="submit"
                className="w-full py-2 bg-[#0052CC] hover:bg-[#003d99] text-white font-extrabold rounded-lg text-xs uppercase tracking-wider shadow transition-all flex items-center justify-center gap-1.5"
              >
                <PlusCircle className="h-4.5 w-4.5" />
                <span>Register Bed Unit</span>
              </button>
            </form>
          </div>

          {/* Bed Roster Status list (7 cols) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-7 space-y-4">
            <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight pb-3 border-b border-slate-100">
              Global Beds Operational Index ({beds.length} Total)
            </h4>

            <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
              {beds.map((bed) => (
                <div key={bed.number} className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black text-[#0B2545]">{bed.number}</span>
                    <span className="text-[10px] text-slate-400 font-bold block">
                      {bed.type} • Floor {bed.floor} Wing {bed.wing}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold tracking-wider uppercase ${
                      bed.occupied ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {bed.occupied ? 'Admitted' : 'Vacant'}
                    </span>
                    <span className="text-xs font-extrabold text-slate-700">
                      {currencySymbol} {Math.round(bed.ratePerDay.INR * activeCurrency.rate).toLocaleString()}/day
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ADMIN TAB 2: PHARMACY DRUG INVENTORY */}
      {adminTab === 'pharmacy' && (
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight pb-3 border-b border-slate-100">
            Smart Dispensary Stocks Ledger
          </h4>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-semibold text-slate-600">
              <thead className="bg-slate-50 text-slate-400 uppercase text-[9px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Pharmaceutical</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Current Stock</th>
                  <th className="py-3 px-4">Unit Price ({currency})</th>
                  <th className="py-3 px-4">Manufacturer</th>
                  <th className="py-3 px-4 text-right">Replenish Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {medications.map((med) => (
                  <tr key={med.id} className="hover:bg-slate-50/55">
                    <td className="py-3.5 px-4 font-bold text-[#0B2545]">{med.name}</td>
                    <td className="py-3.5 px-4">{med.category}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                        med.stock < 300 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {med.stock} {med.unit}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {currencySymbol} {Math.round(med.pricePerUnit.INR * activeCurrency.rate).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-normal text-slate-400">{med.manufacturer}</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <input
                          id={`input-restock-${med.id}`}
                          type="number"
                          placeholder="+200"
                          value={restockAmount[med.id] || ''}
                          onChange={(e) => {
                            const val = parseInt(e.target.value);
                            setRestockAmount(prev => ({ ...prev, [med.id]: isNaN(val) ? 0 : val }));
                          }}
                          className="w-16 px-2 py-1 border border-slate-300 rounded text-center text-xs"
                        />
                        <button
                          id={`btn-restock-submit-${med.id}`}
                          onClick={() => handleRestockSubmit(med.id)}
                          className="px-2.5 py-1 bg-[#00A86B] hover:bg-[#008f5a] text-white font-extrabold rounded text-[10px] uppercase transition-all"
                        >
                          Fill
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADMIN TAB 3: BILLING OUTSTANDINGS CONTROL */}
      {adminTab === 'billing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Dispatch Invoice Form (5 cols) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-5 space-y-4">
            <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight pb-3 border-b border-slate-100">
              Dispatch Medical Ledger Invoice
            </h4>

            {invoiceSuccess && (
              <div className="bg-emerald-50 border-l-4 border-emerald-500 p-3 rounded-r-lg text-xs font-semibold text-emerald-800">
                ✓ Invoice compiled and dispatched to Patient self-service panel.
              </div>
            )}

            <form onSubmit={handleInvoiceSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Attending Patient File</label>
                <select
                  id="inv-patient-select"
                  value={invPatientId}
                  onChange={(e) => setInvPatientId(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-300 bg-white rounded-lg text-xs font-semibold text-slate-700"
                >
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} (File ID: {p.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Billing Item Line Description</label>
                <input
                  id="inv-desc-input"
                  type="text"
                  required
                  placeholder="e.g. Brain MRI scan procedures, Orthopedic Knee Surgery"
                  value={invDesc}
                  onChange={(e) => setInvDesc(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Currency</label>
                  <select
                    id="inv-currency-select"
                    value={invCurrency}
                    onChange={(e) => setInvCurrency(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 bg-white rounded-lg text-xs font-semibold text-slate-700 focus:outline-none"
                  >
                    {currencies.map(curr => (
                      <option key={curr.code} value={curr.code}>
                        {curr.code} ({curr.symbol})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Billing Amount</label>
                  <input
                    id="inv-amount-input"
                    type="number"
                    required
                    placeholder="e.g. 15000"
                    value={invAmountINR}
                    onChange={(e) => setInvAmountINR(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700"
                  />
                </div>
              </div>

              <button
                id="btn-invoice-submit"
                type="submit"
                className="w-full py-2 bg-[#0052CC] hover:bg-[#003d99] text-white font-extrabold rounded-lg text-xs uppercase tracking-wider shadow transition-all flex items-center justify-center gap-1.5"
              >
                <Plus className="h-4 w-4" />
                <span>Issue & Dispatch Invoice</span>
              </button>
            </form>
          </div>

          {/* Roster of Invoices (7 cols) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-7 space-y-4">
            <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight pb-3 border-b border-slate-100">
              Global Ledger Invoices Index
            </h4>

            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
              {invoices.map((inv) => (
                <div key={inv.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black text-[#0B2545]">{inv.patientName}</span>
                    <span className="text-[10px] text-slate-400 font-bold block">
                      ID: {inv.id} • Issued: {inv.date}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                      inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {inv.status}
                    </span>
                    <span className="text-xs font-black text-[#0B2545]">
                      {currencySymbol} {Math.round(inv.items.reduce((sum, item) => sum + item.unitPrice.INR * item.quantity, 0) * activeCurrency.rate).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ABOUT THE DEVELOPER PORTAL COVERSHEET */}
      {adminTab === 'about' && (
        <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-lg space-y-6">
          <div className="flex flex-col md:flex-row items-center gap-6 pb-6 border-b border-slate-100">
            {/* Round Avatar representing Jagannath */}
            <div className="h-24 w-24 rounded-full bg-gradient-to-tr from-[#0052CC] to-[#00A86B] flex items-center justify-center text-3xl font-black text-white shadow-md flex-shrink-0 animate-pulse">
              JM
            </div>

            <div className="space-y-1.5 text-center md:text-left">
              <span className="px-3 py-1 bg-blue-50 text-[#0052CC] text-xs font-bold rounded-full border border-blue-100">
                Centurion University CSE Project Lead
              </span>
              <h4 className="text-2xl font-black text-[#0B2545] tracking-tight">Jagannath Mohapatra</h4>
              <p className="text-sm font-semibold text-[#00A86B]">Registration Number: 230301120151</p>
              <p className="text-xs text-slate-500 font-medium">B.Tech in Computer Science & Engineering</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h5 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Academic & Institutional Credentials</h5>
              
              <ul className="space-y-2.5 text-xs text-slate-600 font-semibold">
                <li className="flex items-center gap-2">
                  <span className="text-[#0052CC]">✓</span>
                  <span>College: Centurion University of Technology and Management (Odisha)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#0052CC]">✓</span>
                  <span>Specialization: Advanced Healthcare Information Management Architectures</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#0052CC]">✓</span>
                  <span>Contact Email: <a href="mailto:omminutescraft@gmail.com" className="text-[#0052CC] hover:underline">omminutescraft@gmail.com</a></span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#0052CC]">✓</span>
                  <span>Developer Direct Line: <strong className="text-[#00A86B] font-extrabold">+91 9692711070</strong></span>
                </li>
              </ul>
            </div>

            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/60 flex flex-col justify-between">
              <div>
                <strong className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Project Architecture Stack</strong>
                <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                  This system implements full-stack client-server bridging using Node Express hosting, Vite bundling, Tailwind V4 CSS aesthetics, and an active integration with Gemini 3.5 AI clinical advisory intelligence.
                </p>
              </div>

              <div className="pt-4 text-[10px] text-slate-400 font-bold">
                MediNova Nexus Pvt. Ltd. • Smart Care, Connected Life
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
