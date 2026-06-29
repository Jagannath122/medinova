import React, { useState } from 'react';
import { Bot, Sparkles, Activity, ShieldAlert, Heart, RefreshCw, Send, HelpCircle } from 'lucide-react';

interface AiAssistantProps {
  userRole: 'patient' | 'doctor' | 'admin';
  patientAge?: number;
  patientGender?: string;
  patientHistory?: string;
}

export default function AiAssistant({ 
  userRole,
  patientAge = 35,
  patientGender = 'Male',
  patientHistory = ''
}: AiAssistantProps) {
  const [symptoms, setSymptoms] = useState('');
  const [history, setHistory] = useState(patientHistory);
  const [age, setAge] = useState(patientAge.toString());
  const [gender, setGender] = useState(patientGender);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Quick symptom templates for testing
  const templates = [
    { label: 'Chest Pain & Angina', text: 'Crushing sub-sternal chest pain radiating to left shoulder, mild diaphoresis, shortness of breath.' },
    { label: 'Migraine Aura', text: 'Persistent pounding headache over temporal lobe with flashing visual zigzag lines and light sensitivity.' },
    { label: 'Spasm / Fracture Pain', text: 'Acute sharp pain in right calf following ankle twist, mild localized swelling, unable to bear weight.' }
  ];

  const handleConsult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/gemini/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptoms: symptoms.trim(),
          history: history.trim(),
          age: parseInt(age) || 35,
          gender: gender,
          role: userRole === 'doctor' ? 'doctor' : 'patient'
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Server returned an error');
      }

      setResult(data.response);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Connection lost to AI Diagnostic node. Please verify API configurations.');
    } finally {
      setLoading(false);
    }
  };

  // Basic custom markdown formatter to render bold lines and lists elegantly
  const formatResult = (text: string) => {
    return text.split('\n').map((line, idx) => {
      let content = line;
      let className = "text-slate-700 text-xs sm:text-sm leading-relaxed mb-1 font-semibold";

      // Header handling
      if (line.startsWith('### ')) {
        content = line.replace('### ', '');
        className = "text-sm font-black text-[#0B2545] mt-4 mb-2 tracking-tight uppercase block border-b border-slate-100 pb-1";
      } else if (line.startsWith('## ')) {
        content = line.replace('## ', '');
        className = "text-base font-black text-[#0B2545] mt-5 mb-2.5 tracking-tight block border-b-2 border-[#0052CC]/15 pb-1";
      } else if (line.startsWith('# ')) {
        content = line.replace('# ', '');
        className = "text-lg font-black text-[#0052CC] mt-6 mb-3 block border-b-2 border-slate-200 pb-1.5";
      }
      
      // List handling
      else if (line.startsWith('- ') || line.startsWith('* ')) {
        content = line.substring(2);
        className = "list-item list-inside text-xs sm:text-sm text-slate-600 mb-1 ml-3 font-semibold";
      } else if (/^\d+\.\s/.test(line)) {
        className = "list-item list-decimal list-inside text-xs sm:text-sm text-slate-600 mb-1 ml-3 font-semibold";
      }

      // Inline strong tag helper (replace **text** with standard <strong>)
      const parts = content.split('**');
      if (parts.length > 1) {
        return (
          <p key={idx} className={className}>
            {parts.map((part, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="text-[#0B2545] font-black">{part}</strong> : part)}
          </p>
        );
      }

      return (
        <p key={idx} className={className}>
          {content}
        </p>
      );
    });
  };

  return (
    <div className="p-6 space-y-6 font-sans">
      
      {/* Intro block */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-4">
        <div className="p-3 bg-gradient-to-tr from-blue-500 to-indigo-600 rounded-2xl text-white shadow-md">
          <Bot className="h-6 w-6 animate-pulse" />
        </div>
        <div className="space-y-1.5">
          <h4 className="text-sm font-extrabold text-[#0B2545] tracking-tight">MediNova Copilot: Generative Clinical Advisor</h4>
          <p className="text-xs text-slate-500 leading-relaxed font-semibold">
            Powered by <strong>Gemini 3.5 Flash</strong>, this clinical second-opinion node translates acute symptoms, reviews diagnostic paths, and checks drug safety guidelines instantly.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form area (5 cols) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-5 space-y-4">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <h5 className="text-xs font-black text-[#0B2545] uppercase tracking-wider">Advisory Query</h5>
            <span className="text-[10px] font-bold bg-[#0052CC]/10 text-[#0052CC] px-2 py-0.5 rounded-full uppercase">
              {userRole === 'doctor' ? 'Professional Level' : 'Patient Level'}
            </span>
          </div>

          {/* Quick symptom presets */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Clinical templates</span>
            <div className="flex flex-wrap gap-1.5">
              {templates.map((tpl, idx) => (
                <button
                  key={idx}
                  id={`ai-preset-btn-${idx}`}
                  type="button"
                  onClick={() => setSymptoms(tpl.text)}
                  className="px-2 py-1 bg-slate-50 hover:bg-[#0052CC]/5 text-slate-600 hover:text-[#0052CC] rounded-lg border border-slate-200 text-[10px] font-bold transition-all text-left"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleConsult} className="space-y-4 pt-2">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Symptoms Description *</label>
              <textarea
                id="ai-input-symptoms"
                rows={4}
                required
                placeholder="Describe active pain points, frequency, or severe distress..."
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0052CC]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Patient Age</label>
                <input
                  id="ai-input-age"
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Gender Identity</label>
                <select
                  id="ai-input-gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 bg-white rounded-lg text-xs font-semibold text-slate-700"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Prior History / Comorbidities</label>
              <input
                id="ai-input-history"
                type="text"
                placeholder="e.g. Hypertension, Diabetes Type 2..."
                value={history}
                onChange={(e) => setHistory(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700"
              />
            </div>

            <button
              id="btn-ai-consult"
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold rounded-lg text-xs uppercase tracking-wider shadow transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Synthesizing Medical Knowledge...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Request AI Consultation</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Output area (7 cols) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-7 flex flex-col justify-between min-h-[380px]">
          <div>
            <h5 className="text-xs font-black text-[#0B2545] uppercase tracking-wider pb-3 border-b border-slate-100 flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-[#00A86B]" />
              <span>Diagnostic Assessment Report</span>
            </h5>

            {loading && (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="relative">
                  <Heart className="h-12 w-12 text-[#0052CC] animate-ping opacity-75" />
                  <Bot className="h-8 w-8 text-[#00A86B] absolute inset-2" />
                </div>
                <div className="text-center space-y-1">
                  <p className="text-xs font-bold text-slate-700">Synthesizing Clinical Databanks...</p>
                  <p className="text-[10px] text-slate-400">Verifying diagnostic guidelines and molecular interactions</p>
                </div>
              </div>
            )}

            {error && (
              <div className="my-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
                <div className="flex">
                  <ShieldAlert className="h-5 w-5 text-red-500 mr-2 flex-shrink-0" />
                  <p className="text-xs text-red-800 font-bold">{error}</p>
                </div>
              </div>
            )}

            {!loading && !error && result && (
              <div className="py-4 overflow-y-auto max-h-[380px] bg-slate-50/50 p-4 rounded-xl border border-slate-200/60 shadow-inner">
                {formatResult(result)}
              </div>
            )}

            {!loading && !error && !result && (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-2.5">
                <HelpCircle className="h-10 w-10 text-slate-300" />
                <p className="text-xs italic font-semibold">Ready for clinician symptom query. Select a template or fill description.</p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 text-[10.5px] text-slate-400 font-semibold leading-relaxed">
            ⚠️ <strong>Standard Legal Notice:</strong> AI advice serves solely as a secondary clinical aid. Attending board physicians make final bedside treatment actions. Emergency line: <strong>+91 9692711070</strong>.
          </div>
        </div>
      </div>
    </div>
  );
}
