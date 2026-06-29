import React from 'react';
import Logo from './Logo';
import { 
  LayoutDashboard, 
  UserSquare2, 
  Stethoscope, 
  ShieldCheck, 
  Bot, 
  LogOut, 
  PhoneCall, 
  CheckSquare, 
  UserCircle 
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  userRole: 'patient' | 'doctor' | 'admin';
  userName: string;
  userSubText?: string;
  onLogout: () => void;
}

export default function Sidebar({ 
  currentTab, 
  setCurrentTab, 
  userRole, 
  userName, 
  userSubText, 
  onLogout 
}: SidebarProps) {
  
  const menuItems = [
    { id: 'dashboard', label: 'Analytics Dashboard', icon: LayoutDashboard, roles: ['patient', 'doctor', 'admin'] },
    { id: 'patient-portal', label: 'Patient Self-Service', icon: UserSquare2, roles: ['patient', 'admin'] },
    { id: 'doctor-console', label: 'Doctor Hub & Alerts', icon: Stethoscope, roles: ['doctor', 'admin'] },
    { id: 'admin-panel', label: 'Hospital Operations', icon: ShieldCheck, roles: ['admin'] },
    { id: 'ai-assistant', label: 'AI Clinical Copilot', icon: Bot, roles: ['patient', 'doctor', 'admin'] },
  ];

  const allowedItems = menuItems.filter(item => item.roles.includes(userRole));

  return (
    <aside className="w-64 bg-[#0B2545] text-white flex flex-col h-screen fixed left-0 top-0 shadow-2xl border-r border-slate-800 z-30 font-sans">
      {/* Brand Logo & Name Area */}
      <div className="p-5 border-b border-slate-800 bg-[#071930]">
        <Logo size="sm" showSubtitle={false} theme="dark" />
      </div>

      {/* Logged in User Profile Info */}
      <div className="p-4 mx-3 my-4 bg-slate-800/60 rounded-xl border border-slate-700/50 flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-[#0052CC] to-[#00A86B] flex items-center justify-center font-bold text-white shadow-sm text-sm">
          {userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'P'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{userRole} Portal</div>
          <div className="text-sm font-bold text-white truncate">{userName}</div>
          {userSubText && <div className="text-xs text-slate-400 truncate">{userSubText}</div>}
        </div>
      </div>

      {/* Main Navigation Menu */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {allowedItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium transition-all ${
                isActive 
                  ? 'bg-gradient-to-r from-[#0052CC]/30 to-[#00A86B]/20 border-l-4 border-[#00A86B] text-white font-bold bg-[#0052CC]/40' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              <IconComponent className={`h-5 w-5 ${isActive ? 'text-[#00A86B]' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Query Section with required phone number */}
      <div className="p-4 mx-3 mb-4 bg-[#0d3b66]/60 border border-blue-900/60 rounded-xl text-center">
        <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#00A86B] uppercase tracking-wide">
          <PhoneCall className="h-3.5 w-3.5 animate-pulse" />
          <span>Emergency Support</span>
        </div>
        <div className="mt-1.5 text-base font-extrabold text-white tracking-wider">
          +91 9692711070
        </div>
        <div className="text-[10px] text-slate-400 mt-0.5">
          MediNova Nexus Pvt. Ltd. Hotline
        </div>
      </div>

      {/* Footer Branding & Attribution */}
      <div className="p-4 border-t border-slate-800 bg-[#071930] flex flex-col gap-1.5">
        <div className="text-[10.5px] text-slate-400 font-medium leading-relaxed">
          Project Lead: <strong className="text-white">Jagannath Mohapatra</strong>
        </div>
        <div className="text-[9.5px] text-slate-500 font-normal">
          Centurion University of Technology and Management
        </div>
        
        <button
          id="btn-logout"
          onClick={onLogout}
          className="mt-3 w-full flex items-center justify-center gap-2 py-2 px-3 bg-red-600/10 hover:bg-red-600/20 text-red-400 border border-red-500/20 hover:border-red-500/40 rounded-lg text-xs font-semibold transition-all"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Exit System Console</span>
        </button>
      </div>
    </aside>
  );
}
