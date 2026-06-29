import React, { useState } from 'react';
import { 
  Patient, 
  Doctor, 
  Medication, 
  MedicalRecord 
} from '../types';
import { 
  Bell, 
  Users, 
  FileEdit, 
  CheckCircle, 
  UserPlus, 
  FileText, 
  AlertCircle, 
  Activity, 
  Stethoscope, 
  LogOut, 
  CornerDownRight 
} from 'lucide-react';

interface DoctorDashboardProps {
  currentDoctor: Doctor;
  patients: Patient[];
  medications: Medication[];
  onAddMedicalRecord: (patientId: string, record: Omit<MedicalRecord, 'id' | 'date'>) => void;
  onDischargePatient: (patientId: string) => void;
  onClearDoctorAlerts: (doctorId: string) => void;
  doctors: Doctor[];
}

export default function DoctorDashboard({
  currentDoctor,
  patients,
  medications,
  onAddMedicalRecord,
  onDischargePatient,
  onClearDoctorAlerts,
  doctors
}: DoctorDashboardProps) {
  // Local interface controllers
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  
  // Record Creator State
  const [recordType, setRecordType] = useState<'Prescription' | 'Clinical Notes' | 'Lab Result'>('Prescription');
  const [recordTitle, setRecordTitle] = useState('');
  const [recordDesc, setRecordDesc] = useState('');
  const [recordDetails, setRecordDetails] = useState('');
  
  // Quick Prescriber helper
  const [presetMedId, setPresetMedId] = useState('');
  const [presetMedDosage, setPresetMedDosage] = useState('1 tablet twice daily');

  const [recordSuccess, setRecordSuccess] = useState(false);

  // Filter patients assigned to this doctor
  const myPatients = patients.filter(p => p.assignedDoctorId === currentDoctor.id);

  // Quick preset medication fill
  const handleMedPresetSelect = (medId: string) => {
    setPresetMedId(medId);
    const med = medications.find(m => m.id === medId);
    if (med) {
      setRecordTitle(`Prescription: ${med.name}`);
      setRecordDesc(`Prescribed for symptoms treatment. Category: ${med.category}`);
      setRecordDetails(`Medication: ${med.name}\nDosage: ${presetMedDosage}\nForm: ${med.unit}\nInstructions: ${med.dosage}`);
    }
  };

  const handleRecordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId || !recordTitle.trim() || !recordDesc.trim()) return;

    onAddMedicalRecord(selectedPatientId, {
      type: recordType,
      title: recordTitle,
      doctorName: currentDoctor.name,
      description: recordDesc,
      details: recordDetails
    });

    setRecordTitle('');
    setRecordDesc('');
    setRecordDetails('');
    setPresetMedId('');
    setRecordSuccess(true);
    setTimeout(() => setRecordSuccess(false), 3000);
  };

  return (
    <div className="p-6 space-y-6 font-sans">
      
      {/* Clinician Welcome Banner */}
      <div className="bg-gradient-to-r from-[#071930] to-[#0B2545] p-5 rounded-2xl border border-slate-800 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-xl bg-[#0052CC]/20 border border-[#0052CC]/40 flex items-center justify-center text-xl font-bold text-[#00A86B] shadow-inner">
            {currentDoctor.image}
          </div>
          <div>
            <h3 className="text-lg font-black tracking-tight">{currentDoctor.name}</h3>
            <p className="text-xs text-slate-300 font-medium">{currentDoctor.specialty} • {currentDoctor.hospitalName}</p>
          </div>
        </div>

        {/* Live Metrics */}
        <div className="flex gap-4">
          <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/5">
            <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Active Roster</span>
            <span className="text-lg font-black text-white">{myPatients.length} Patients</span>
          </div>
          <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/5">
            <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Colleague Status</span>
            <span className="text-lg font-black text-[#00A86B]">Active</span>
          </div>
        </div>
      </div>

      {/* Main Double Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Active Patients Roster (7 cols) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-7 space-y-4 flex flex-col">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight">Assigned Clinical Roster</h4>
            <span className="text-xs font-bold text-[#0052CC] bg-blue-50 px-2 py-0.5 rounded-full">
              {myPatients.length} Active Cases
            </span>
          </div>

          {myPatients.length > 0 ? (
            <div className="space-y-4 overflow-y-auto max-h-[480px] pr-1">
              {myPatients.map((patient) => (
                <div 
                  key={patient.id} 
                  className={`p-4 rounded-xl border transition-all flex flex-col gap-3 ${
                    selectedPatientId === patient.id 
                      ? 'border-[#0052CC] bg-blue-50/20 ring-1 ring-[#0052CC]/10' 
                      : 'border-slate-100 bg-slate-50 hover:bg-slate-100/50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h5 className="text-sm font-extrabold text-[#0B2545]">{patient.name}</h5>
                      <div className="text-[10px] text-slate-400 font-bold">
                        Age: {patient.age} • Gender: {patient.gender} • Blood: {patient.bloodGroup}
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-[#0052CC] text-[10px] font-black uppercase tracking-wider">
                      {patient.roomNumber ? `Bed ${patient.roomNumber}` : 'Outpatient'}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-150 leading-relaxed font-semibold">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold mb-0.5">Symptoms / Assessment:</span>
                    {patient.symptoms}
                  </div>

                  {/* Operational Action Row */}
                  <div className="flex gap-2 pt-1.5 border-t border-slate-200/50 mt-1">
                    <button
                      id={`btn-act-notes-${patient.id}`}
                      onClick={() => {
                        setSelectedPatientId(patient.id);
                        setRecordType('Prescription');
                      }}
                      className="flex-1 py-1.5 px-3 bg-[#0052CC] hover:bg-[#003d99] text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 shadow-sm"
                    >
                      <FileEdit className="h-3.5 w-3.5" />
                      <span>Write Rx / Chart Notes</span>
                    </button>

                    <button
                      id={`btn-act-discharge-${patient.id}`}
                      onClick={() => onDischargePatient(patient.id)}
                      className="py-1.5 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1 shadow-sm"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      <span>Release (Discharge)</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-slate-400 text-xs italic font-semibold">
              No patients are currently routed under your specialty list. Active direct admissions will register here dynamically.
            </div>
          )}
        </div>

        {/* Prescription & Clinical Notes Writer Panel (5 cols) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-5 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight pb-3 border-b border-slate-100 flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-[#00A86B]" />
              <span>Diagnostic Writer Platform</span>
            </h4>

            {recordSuccess && (
              <div className="my-3 bg-emerald-50 border-l-4 border-emerald-500 p-3 rounded-r-lg">
                <p className="text-xs font-semibold text-emerald-800">
                  ✓ Clinical record synced successfully! Patient has received alert.
                </p>
              </div>
            )}

            {selectedPatientId ? (
              <form onSubmit={handleRecordSubmit} className="space-y-4 pt-4">
                <div className="bg-blue-50/70 px-3.5 py-2.5 rounded-xl border border-blue-100 text-xs text-[#0B2545] font-semibold">
                  Writing for patient:{' '}
                  <span className="text-[#0052CC] font-bold">
                    {patients.find(p => p.id === selectedPatientId)?.name || 'Unknown'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-lg">
                  {(['Prescription', 'Clinical Notes', 'Lab Result'] as const).map((type) => (
                    <button
                      key={type}
                      id={`rec-writer-tab-${type.replace(' ', '-')}`}
                      type="button"
                      onClick={() => setRecordType(type)}
                      className={`py-1.5 text-[10px] font-bold rounded transition-all ${
                        recordType === type
                          ? 'bg-white text-[#0052CC] shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                {/* Preset Medicine Selector for Prescriptions */}
                {recordType === 'Prescription' && (
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Quick Prescription Presets
                    </label>
                    <select
                      id="doc-med-preset"
                      value={presetMedId}
                      onChange={(e) => handleMedPresetSelect(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-300 bg-white rounded-lg text-xs font-semibold text-slate-700"
                    >
                      <option value="">-- Choose Stock Medicine --</option>
                      {medications.map(m => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.category}) - Stock: {m.stock}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Report / Chart Title</label>
                  <input
                    id="doc-rec-title"
                    type="text"
                    required
                    placeholder="e.g. Hemoglobin Lab Assay, Ibuprofen Prescription"
                    value={recordTitle}
                    onChange={(e) => setRecordTitle(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Brief Description Summary</label>
                  <input
                    id="doc-rec-desc"
                    type="text"
                    required
                    placeholder="Brief 1-sentence diagnostic outcome summary..."
                    value={recordDesc}
                    onChange={(e) => setRecordDesc(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Detailed Technical Specifications</label>
                  <textarea
                    id="doc-rec-details"
                    rows={4}
                    placeholder="Write detailed dosage instructions, specific vital readouts, or ECG annotations..."
                    value={recordDetails}
                    onChange={(e) => setRecordDetails(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 font-mono"
                  />
                </div>

                <button
                  id="btn-doc-rec-submit"
                  type="submit"
                  className="w-full py-2 bg-[#00A86B] hover:bg-[#008f5a] text-white font-extrabold rounded-lg text-xs uppercase tracking-wider shadow transition-all"
                >
                  Publish Record to Vault
                </button>
              </form>
            ) : (
              <div className="py-12 text-center text-slate-400 text-xs italic">
                Select a patient from your assigned roster on the left to initialize the Diagnostic Writer Platform.
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">Colleague Availability Net</h5>
            <div className="space-y-2 max-h-[120px] overflow-y-auto pr-1">
              {doctors.filter(d => d.id !== currentDoctor.id).map(d => (
                <div key={d.id} className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">{d.name} ({d.specialty.split(' ')[0]})</span>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                    d.availability === 'Available' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {d.availability}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
