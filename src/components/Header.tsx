import React, { useEffect, useState } from 'react';
import { Globe, Clock, Sparkles, RefreshCw, CheckCircle, AlertTriangle } from 'lucide-react';

interface HeaderProps {
  currentTab: string;
  selectedCurrency: string;
  setSelectedCurrency: (currencyCode: string) => void;
  title: string;
  currencies: { code: string; symbol: string; name: string; rate: number }[];
  exchangeRateInfo: { provider: string; updatedAt: string; syncing: boolean; error: string | null };
  onSyncExchangeRates: () => Promise<void>;
}

export default function Header({ 
  currentTab, 
  selectedCurrency, 
  setSelectedCurrency,
  title,
  currencies,
  exchangeRateInfo,
  onSyncExchangeRates
}: HeaderProps) {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('en-IN', { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const getFriendlyTabName = () => {
    switch (currentTab) {
      case 'dashboard': return 'Analytics & Reporting Center';
      case 'patient-portal': return 'Patient Self-Service Portal';
      case 'doctor-console': return 'Clinician Alert & Diagnostic Console';
      case 'admin-panel': return 'Core Hospital Operations & Inventory';
      case 'ai-assistant': return 'MediNova Generative AI Clinical Advisor';
      default: return 'MediNova Nexus Console';
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 sticky top-0 z-20 font-sans shadow-sm">
      {/* Tab Context Name */}
      <div className="flex items-center gap-3">
        <div className="h-2.5 w-2.5 rounded-full bg-[#00A86B] animate-ping" />
        <div>
          <h2 className="text-base font-extrabold text-[#0B2545] tracking-tight">{getFriendlyTabName()}</h2>
          <p className="text-[10px] text-slate-500 font-medium">Smart Care • Connected Life • Hospital Operating System</p>
        </div>
      </div>

      {/* Control Area: Time, Currency & Project Banner */}
      <div className="flex items-center gap-4">
        {/* Development Notification */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-100 text-xs font-semibold">
          <Sparkles className="h-3.5 w-3.5 text-blue-600 animate-pulse" />
          <span>Project Report Showcase</span>
        </div>

        {/* Global Real-Time Clock */}
        <div className="flex items-center gap-1.5 text-slate-600 px-3 py-1 bg-slate-50 rounded-lg border border-slate-200 text-xs font-mono font-medium">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          <span>{timeStr || '10:00:00 AM'}</span>
        </div>

        {/* Live Rates Sync Status & manual refresh button */}
        <div className="hidden lg:flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-[11px] font-medium text-slate-500 max-w-[240px] truncate" title={`Source: ${exchangeRateInfo.provider}`}>
          <button 
            id="btn-manual-sync-rates"
            onClick={onSyncExchangeRates}
            disabled={exchangeRateInfo.syncing}
            className="text-slate-400 hover:text-[#0052CC] transition-all disabled:text-slate-300"
          >
            <RefreshCw className={`h-3 w-3 ${exchangeRateInfo.syncing ? 'animate-spin text-[#0052CC]' : ''}`} />
          </button>
          <div className="truncate">
            <span className="font-bold text-slate-700">Rates Live</span> 
            <span className="text-[10px] text-slate-400 font-semibold block leading-tight">
              Synced: {exchangeRateInfo.updatedAt || 'Default'}
            </span>
          </div>
        </div>

        {/* Global Multi-Currency Controller */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg p-1">
          <div className="flex items-center gap-1 px-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            <Globe className="h-3.5 w-3.5 text-[#0052CC]" />
            <span className="hidden sm:inline">Currency:</span>
          </div>
          <select
            id="global-currency-select"
            value={selectedCurrency}
            onChange={(e) => setSelectedCurrency(e.target.value)}
            className="bg-white border border-slate-200 rounded-md px-2 py-0.5 text-xs font-extrabold text-[#0B2545] focus:outline-none focus:ring-1 focus:ring-[#0052CC] cursor-pointer"
          >
            {currencies.map((curr) => (
              <option key={curr.code} value={curr.code}>
                {curr.symbol} {curr.code}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  );
}
