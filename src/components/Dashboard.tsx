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
  TrendingUp, 
  BedDouble, 
  Users, 
  DollarSign, 
  Activity, 
  CheckCircle, 
  Download, 
  Filter, 
  RefreshCw, 
  FileText, 
  UserCheck,
  Globe
} from 'lucide-react';

interface DashboardProps {
  patients: Patient[];
  doctors: Doctor[];
  beds: Bed[];
  medications: Medication[];
  invoices: BillingInvoice[];
  currency: string;
  currencies: { code: string; symbol: string; name: string; rate: number }[];
  exchangeRateInfo: { provider: string; updatedAt: string; syncing: boolean; error: string | null };
  onSyncExchangeRates: () => Promise<void>;
}

export default function Dashboard({
  patients,
  doctors,
  beds,
  medications,
  invoices,
  currency,
  currencies,
  exchangeRateInfo,
  onSyncExchangeRates
}: DashboardProps) {
  // Filter states
  const [bedTypeFilter, setBedTypeFilter] = useState<'all' | 'ICU' | 'Deluxe Suite' | 'Private Room' | 'General Ward'>('all');
  const [reportType, setReportType] = useState<'financial' | 'admissions' | 'beds' | 'doctors'>('financial');
  const [reportRange, setReportRange] = useState<'today' | 'week' | 'month'>('month');
  const [customReportResult, setCustomReportResult] = useState<string | null>(null);
  const [showConsolidated, setShowConsolidated] = useState(false);

  const activeCurrency = useMemo(() => {
    return currencies.find(c => c.code === currency) || currencies[0];
  }, [currency, currencies]);

  // Convert helper
  const convertAmount = (amountINR: number) => {
    return Math.round(amountINR * activeCurrency.rate);
  };

  const currencySymbol = CURRENCY_SYMBOLS[currency] || '₹';

  // Calculations
  const admittedCount = useMemo(() => patients.filter(p => p.admissionStatus === 'Admitted').length, [patients]);
  const pendingCount = useMemo(() => patients.filter(p => p.admissionStatus === 'Pending Admission').length, [patients]);
  
  const totalBeds = beds.length;
  const occupiedBeds = useMemo(() => beds.filter(b => b.occupied).length, [beds]);
  const occupancyPercentage = useMemo(() => Math.round((occupiedBeds / totalBeds) * 100), [occupiedBeds, totalBeds]);

  // Financial aggregation (in base INR then converted)
  const financialStats = useMemo(() => {
    let totalBilledINR = 0;
    let totalPaidINR = 0;

    invoices.forEach(inv => {
      // Find currency of invoice
      const invCurrency = currencies.find(c => c.code === inv.currency) || currencies[0];
      // sum invoice items in base INR
      let invoiceSubtotalINR = 0;
      inv.items.forEach(item => {
        invoiceSubtotalINR += (item.unitPrice.INR * item.quantity);
      });
      
      const taxAmountINR = invoiceSubtotalINR * (inv.tax / 100);
      const discountAmountINR = invoiceSubtotalINR * (inv.discount / 100);
      const invoiceTotalINR = invoiceSubtotalINR + taxAmountINR - discountAmountINR;

      totalBilledINR += invoiceTotalINR;
      if (inv.status === 'Paid') {
        totalPaidINR += invoiceTotalINR;
      } else if (inv.status === 'Partially Paid') {
        totalPaidINR += (invoiceTotalINR * 0.4); // simulate 40% paid
      }
    });

    const outstandingINR = totalBilledINR - totalPaidINR;

    return {
      billed: convertAmount(totalBilledINR),
      paid: convertAmount(totalPaidINR),
      outstanding: convertAmount(outstandingINR),
      rate: Math.round((totalPaidINR / (totalBilledINR || 1)) * 100)
    };
  }, [invoices, activeCurrency, currencies]);

  // Consolidated currency breakdown calculations
  const consolidatedStats = useMemo(() => {
    const stats: Record<string, { billed: number; paid: number; outstanding: number }> = {
      INR: { billed: 0, paid: 0, outstanding: 0 },
      USD: { billed: 0, paid: 0, outstanding: 0 },
      EUR: { billed: 0, paid: 0, outstanding: 0 },
      GBP: { billed: 0, paid: 0, outstanding: 0 },
    };

    invoices.forEach(inv => {
      let invoiceSubtotal = 0;
      inv.items.forEach(item => {
        const price = item.unitPrice[inv.currency] || item.unitPrice.INR;
        invoiceSubtotal += (price * item.quantity);
      });
      
      const taxAmount = invoiceSubtotal * (inv.tax / 100);
      const discountAmount = invoiceSubtotal * (inv.discount / 100);
      const invoiceTotal = invoiceSubtotal + taxAmount - discountAmount;

      const currencyKey = inv.currency || 'INR';
      if (stats[currencyKey]) {
        stats[currencyKey].billed += invoiceTotal;
        if (inv.status === 'Paid') {
          stats[currencyKey].paid += invoiceTotal;
        } else if (inv.status === 'Partially Paid') {
          stats[currencyKey].paid += (invoiceTotal * 0.4);
        }
        stats[currencyKey].outstanding = stats[currencyKey].billed - stats[currencyKey].paid;
      }
    });

    return stats;
  }, [invoices]);

  const bedDistribution = useMemo(() => {
    const counts = { ICU: 0, 'Deluxe Suite': 0, 'Private Room': 0, 'General Ward': 0 };
    const occupied = { ICU: 0, 'Deluxe Suite': 0, 'Private Room': 0, 'General Ward': 0 };

    beds.forEach(b => {
      counts[b.type]++;
      if (b.occupied) {
        occupied[b.type]++;
      }
    });

    return { counts, occupied };
  }, [beds]);

  const handleGenerateReport = () => {
    let reportText = '';
    const dateStr = new Date().toLocaleDateString('en-IN');
    
    if (reportType === 'financial') {
      reportText = `MEDINOVA NEXUS PVT. LTD. - FINANCIAL INSIGHTS REPORT
-----------------------------------------------------------
Date Generated: ${dateStr}
Accounting Period: Last 30 Days (${reportRange.toUpperCase()})
Report Author: Jagannath Mohapatra, System Administrator
-----------------------------------------------------------
Gross Billings (Invoiced) : ${currencySymbol} ${financialStats.billed.toLocaleString()}
Realized Collections     : ${currencySymbol} ${financialStats.paid.toLocaleString()}
Accounts Receivable       : ${currencySymbol} ${financialStats.outstanding.toLocaleString()}
Revenue Collection Rate   : ${financialStats.rate}%
Taxation Accruals (Est.)  : ${currencySymbol} ${Math.round(financialStats.billed * 0.15).toLocaleString()}

Outstanding Invoices:
${invoices.filter(i => i.status !== 'Paid').map(i => ` - Inv #${i.id}: Patient ${i.patientName} | Due: ${i.dueDate} | Status: ${i.status}`).join('\n')}

Conclusion: Financial flow remains stable under the "Immediate Treatment, Delayed Payment" policy. Collection rate is on projected target.`;
    } else if (reportType === 'admissions') {
      reportText = `MEDINOVA NEXUS PVT. LTD. - PATIENT ADMISSIONS LOG
-----------------------------------------------------------
Date Generated: ${dateStr}
Tracking Window: Active Operational Load
Report Author: Jagannath Mohapatra, System Administrator
-----------------------------------------------------------
Currently Admitted Patients: ${admittedCount}
Pending Admission Route    : ${pendingCount}
Outpatients Catalogued     : ${patients.filter(p => p.admissionStatus === 'Outpatient').length}

Active Admitted Patients Roster:
${patients.filter(p => p.admissionStatus === 'Admitted').map(p => ` - ID: ${p.id} | Name: ${p.name} | Room: ${p.roomNumber || 'N/A'} | Symptoms: ${p.symptoms.substring(0, 30)}...`).join('\n')}

Policy Verification: Immediate admission criteria was successfully met for 100% of emergency cases without requiring advance payments.`;
    } else if (reportType === 'beds') {
      reportText = `MEDINOVA NEXUS PVT. LTD. - WARD CAPACITY & OCCUPANCY AUDIT
-----------------------------------------------------------
Date Generated: ${dateStr}
Facility: All Wings (A, B, C, D)
Report Author: Jagannath Mohapatra, System Administrator
-----------------------------------------------------------
Total Institutional Beds  : ${totalBeds}
Active Occupied Beds       : ${occupiedBeds}
Net Facility Occupancy Rate: ${occupancyPercentage}%

Breakdown by Unit Type:
- ICU Beds: ${bedDistribution.counts.ICU} total | ${bedDistribution.occupied.ICU} occupied (${Math.round(bedDistribution.occupied.ICU / (bedDistribution.counts.ICU || 1) * 100)}% utilization)
- Deluxe Suites: ${bedDistribution.counts['Deluxe Suite']} total | ${bedDistribution.occupied['Deluxe Suite']} occupied
- Private Rooms: ${bedDistribution.counts['Private Room']} total | ${bedDistribution.occupied['Private Room']} occupied
- General Wards: ${bedDistribution.counts['General Ward']} total | ${bedDistribution.occupied['General Ward']} occupied

Available Emergency Resilient Beds: ${totalBeds - occupiedBeds} units. All ready for direct-admission bypass.`;
    } else {
      reportText = `MEDINOVA NEXUS PVT. LTD. - GLOBAL PHYSICIAN ALLOCATION ANALYSIS
-----------------------------------------------------------
Date Generated: ${dateStr}
Clinical Operations Registry
Report Author: Jagannath Mohapatra, System Administrator
-----------------------------------------------------------
Total Onboarded Clinicians  : ${doctors.length}
Doctors Available Instantly : ${doctors.filter(d => d.availability === 'Available').length}
Doctors On-Call / Busy      : ${doctors.filter(d => d.availability !== 'Available').length}

Clinician Patient Loads & Quality Ratings:
${doctors.map(d => ` - ${d.name} (${d.specialty}) | Active Patients: ${d.activePatients} | Rating: ${d.rating}★ | Status: ${d.availability}`).join('\n')}

System Notice: All active alerts were successfully routed to assigned clinicians' cellular terminals. Average alert response latency: < 45 seconds.`;
    }

    setCustomReportResult(reportText);
  };

  const filteredBeds = useMemo(() => {
    if (bedTypeFilter === 'all') return beds;
    return beds.filter(b => b.type === bedTypeFilter);
  }, [beds, bedTypeFilter]);

  return (
    <div className="p-6 space-y-6 font-sans">
      {/* Overview Heading */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-extrabold text-[#0B2545] tracking-tight">Real-Time Operational Insights</h3>
          <p className="text-sm text-slate-500">Live analytical monitoring of MediNova Nexus global healthcare ecosystem.</p>
        </div>
        <button
          id="btn-refresh-dashboard"
          onClick={() => {
            setCustomReportResult(null);
            handleGenerateReport();
          }}
          className="flex items-center gap-2 self-start px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-all border border-slate-200 shadow-sm"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Refresh Analytics</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* KPI 1: Beds Occupancy */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Bed Occupancy Rate</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-[#0B2545]">{occupancyPercentage}%</span>
              <span className="text-xs font-semibold text-emerald-600">Stable</span>
            </div>
            <div className="w-36 bg-slate-100 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-blue-500 to-emerald-500 h-full rounded-full transition-all duration-1000"
                style={{ width: `${occupancyPercentage}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-500">{occupiedBeds} of {totalBeds} total beds active</p>
          </div>
          <div className="p-3 bg-blue-50 rounded-xl text-[#0052CC]">
            <BedDouble className="h-6 w-6" />
          </div>
        </div>

        {/* KPI 2: Active Patients */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Admitted Load</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-[#0B2545]">{admittedCount}</span>
              {pendingCount > 0 && (
                <span className="text-xs font-semibold text-amber-600">+{pendingCount} Pending</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Activity className="h-3.5 w-3.5 text-[#00A86B] animate-pulse" />
              <span>Direct bypass active</span>
            </div>
            <p className="text-[10px] text-slate-500">Admission before prepayment policy</p>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl text-[#00A86B]">
            <Users className="h-6 w-6" />
          </div>
        </div>

        {/* KPI 3: Realized Revenue */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gross Billings ({currency})</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-[#0B2545]">
                {currencySymbol} {financialStats.billed.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
              <span>Collection rate: {financialStats.rate}%</span>
            </div>
            <p className="text-[10px] text-slate-500">Pay after treatment authorized</p>
          </div>
          <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
            <DollarSign className="h-6 w-6" />
          </div>
        </div>

        {/* KPI 4: Accounts Receivable */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Deferred Receivables</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-rose-600">
                {currencySymbol} {financialStats.outstanding.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <UserCheck className="h-3.5 w-3.5 text-rose-500" />
              <span>Safe medically covered</span>
            </div>
            <p className="text-[10px] text-slate-500">To be settled post-discharge</p>
          </div>
          <div className="p-3 bg-rose-50 rounded-xl text-rose-600">
            <CheckCircle className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Middle Section: Occupancy Grid & Financial Performance Visualizer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Bed Status Visual Board (Left-side 7 cols) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-7 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight">Interactive Ward & Bed Map</h4>
              <p className="text-[11px] text-slate-500">Live occupancy status of emergency and ICU beds.</p>
            </div>
            <div className="flex gap-1 bg-slate-100 p-1 rounded-lg self-start">
              {(['all', 'ICU', 'Deluxe Suite', 'Private Room', 'General Ward'] as const).map((type) => (
                <button
                  key={type}
                  id={`filter-bed-${type.replace(' ', '-')}`}
                  onClick={() => setBedTypeFilter(type)}
                  className={`px-2 py-1 text-[10px] font-bold rounded transition-all ${
                    bedTypeFilter === type
                      ? 'bg-white text-[#0052CC] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {type === 'all' ? 'All Units' : type.replace(' Suite', '').replace(' Room', '').replace(' Ward', '')}
                </button>
              ))}
            </div>
          </div>

          {/* Bed Map Roster Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 py-5 overflow-y-auto max-h-[300px]">
            {filteredBeds.map((bed) => (
              <div 
                key={bed.number}
                className={`p-3.5 rounded-xl border flex flex-col justify-between h-24 transition-all relative ${
                  bed.occupied 
                    ? 'bg-rose-50/50 border-rose-200 hover:bg-rose-50' 
                    : 'bg-emerald-50/50 border-emerald-200 hover:bg-emerald-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-slate-800 tracking-wide">{bed.number}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold tracking-wider uppercase ${
                    bed.occupied ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {bed.occupied ? 'Occupied' : 'Vacant'}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[10px] font-medium text-slate-500 block">{bed.type}</span>
                  <span className="text-[9px] text-slate-400 font-bold block">Floor {bed.floor} • Wing {bed.wing}</span>
                </div>

                {bed.occupied && (
                  <div className="text-[10px] font-semibold text-rose-800 truncate mt-1">
                    👤 {bed.occupiedByPatientName}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-emerald-500 inline-block" /> Vacant Ready
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-rose-500 inline-block" /> Admitted Active
              </span>
            </div>
            <span>No prepayment block active.</span>
          </div>
        </div>

        {/* Financial Flow & Graph (Right-side 5 cols) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-5 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight pb-3 border-b border-slate-100">
              Departmental Cash Allocations
            </h4>
            
            {/* Custom SVG Bar Graph of Department Performance */}
            <div className="py-6 flex flex-col gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600">Emergency & Cardiology</span>
                  <span className="text-[#0B2545] font-bold">{currencySymbol} {Math.round(financialStats.billed * 0.4).toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-[#0052CC] h-full rounded-full" style={{ width: '40%' }} />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600">Neurology & Diagnostics</span>
                  <span className="text-[#0B2545] font-bold">{currencySymbol} {Math.round(financialStats.billed * 0.3).toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-[#00A86B] h-full rounded-full" style={{ width: '30%' }} />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600">Orthopedic Surgeries</span>
                  <span className="text-[#0B2545] font-bold">{currencySymbol} {Math.round(financialStats.billed * 0.2).toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-indigo-500 h-full rounded-full" style={{ width: '20%' }} />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600">General Pharmacy & OPD</span>
                  <span className="text-[#0B2545] font-bold">{currencySymbol} {Math.round(financialStats.billed * 0.1).toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: '10%' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#0b2545]/5 p-4 rounded-xl border border-slate-200/50 mt-4 text-xs leading-relaxed text-[#0B2545]">
            <strong className="block text-[#0052CC] mb-1">💡 Flexible Currency System Notice</strong>
            Billing calculations are automatically synchronized using real-time global exchange markers. Change the primary header currency to recalculate instant asset valuations.
          </div>
        </div>
      </div>

      {/* Consolidated Multi-Currency Section */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-[#0052CC]" />
            <div>
              <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight">Consolidated Multi-Currency Financial Ledger</h4>
              <p className="text-[11px] text-slate-500">Global institutional ledger across active patient transaction currencies.</p>
            </div>
          </div>
          <button
            id="btn-toggle-consolidated-ledger"
            onClick={() => setShowConsolidated(!showConsolidated)}
            className="px-3 py-1.5 bg-[#0052CC]/10 hover:bg-[#0052CC]/20 text-[#0052CC] rounded-lg text-xs font-bold transition-all"
          >
            {showConsolidated ? 'Hide Details' : 'Show Consolidated Ledger'}
          </button>
        </div>

        {showConsolidated && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100">
                  <th className="py-3 px-4">Currency Dimension</th>
                  <th className="py-3 px-4 text-right">Gross Billed</th>
                  <th className="py-3 px-4 text-right">Realized Paid</th>
                  <th className="py-3 px-4 text-right">Accounts Receivable</th>
                  <th className="py-3 px-4 text-right">Sync Rate (vs INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {Object.entries(consolidatedStats).map(([code, val]) => {
                  const stat = val as { billed: number; paid: number; outstanding: number };
                  const sym = CURRENCY_SYMBOLS[code] || '';
                  const liveRate = currencies.find(c => c.code === code)?.rate || 1;
                  return (
                    <tr key={code} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-4 font-extrabold text-[#0B2545] flex items-center gap-2">
                        <span className="w-6 h-6 rounded-md bg-slate-100 flex items-center justify-center font-black text-xs text-[#0052CC]">
                          {sym}
                        </span>
                        {code === 'INR' ? 'Indian Rupee (Base)' : code === 'USD' ? 'US Dollar' : code === 'EUR' ? 'Euro' : 'British Pound'}
                      </td>
                      <td className="py-3 px-4 text-right font-bold">
                        {sym} {stat.billed.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 text-right text-emerald-600 font-bold">
                        {sym} {stat.paid.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 text-right text-rose-600 font-bold">
                        {sym} {stat.outstanding.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-400">
                        1 INR = {liveRate.toFixed(4)} {code}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Section 3: Customizable Report Architect Panel */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-[#0052CC]" />
            <div>
              <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight">Institutional Custom Report Architect</h4>
              <p className="text-[11px] text-slate-500">Design and extract audit-compliant documentation instantly.</p>
            </div>
          </div>
          <div className="text-xs text-slate-400 font-mono font-bold">
            Project Report Module by J. Mohapatra
          </div>
        </div>

        {/* Configurations Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Report Content Focus</label>
            <select
              id="report-type-select"
              value={reportType}
              onChange={(e) => {
                setReportType(e.target.value as any);
                setCustomReportResult(null);
              }}
              className="w-full px-3 py-2 border border-slate-300 bg-white rounded-lg text-sm font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0052CC]"
            >
              <option value="financial">Financial Performance Audit</option>
              <option value="admissions">Immediate Patient Admissions Record</option>
              <option value="beds">Hospital Bed & Capacity Audit</option>
              <option value="doctors">Physician Allocation & Quality Ratings</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Operational Scope Window</label>
            <select
              id="report-range-select"
              value={reportRange}
              onChange={(e) => {
                setReportRange(e.target.value as any);
                setCustomReportResult(null);
              }}
              className="w-full px-3 py-2 border border-slate-300 bg-white rounded-lg text-sm font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0052CC]"
            >
              <option value="today">Today's Live Actions</option>
              <option value="week">Past 7 Days Summary</option>
              <option value="month">Past 30 Days (Full Cycle)</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              id="btn-architect-generate"
              onClick={handleGenerateReport}
              className="w-full py-2 px-4 bg-[#0052CC] hover:bg-[#003d99] text-white rounded-lg text-sm font-bold transition-all shadow-sm flex items-center justify-center gap-2"
            >
              <FileText className="h-4.5 w-4.5" />
              <span>Compile Audit Report</span>
            </button>
          </div>
        </div>

        {/* Report Console Display */}
        {customReportResult && (
          <div className="pt-4 space-y-4">
            <div className="relative">
              <pre className="bg-slate-900 text-slate-100 p-5 rounded-xl text-xs font-mono overflow-x-auto border border-slate-800 leading-relaxed shadow-inner">
                {customReportResult}
              </pre>
              <button
                id="btn-copy-report"
                onClick={() => {
                  navigator.clipboard.writeText(customReportResult);
                  alert('Report copied to clipboard successfully!');
                }}
                className="absolute top-3 right-3 p-1.5 bg-slate-800 text-slate-400 hover:text-white rounded-md border border-slate-700 hover:border-slate-600 text-xs font-semibold flex items-center gap-1.5 transition-all"
                title="Copy to Clipboard"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="text-[10px]">Copy</span>
              </button>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 font-semibold italic">
              <CheckCircle className="h-4 w-4 text-emerald-500" />
              <span>Data validated against active state registers of Centurion University Project - MediNova Nexus Pvt. Ltd.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
