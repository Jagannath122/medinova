import React, { useState } from 'react';
import Logo from './Logo';
import { Shield, Eye, EyeOff, User, Stethoscope, Lock, ShieldAlert } from 'lucide-react';
import { Doctor } from '../types';

interface LoginProps {
  onLogin: (role: 'patient' | 'doctor' | 'admin', selectedDoctor?: Doctor, patientEmail?: string) => void;
  doctors: Doctor[];
}

export default function Login({ onLogin, doctors }: LoginProps) {
  const [role, setRole] = useState<'patient' | 'doctor' | 'admin'>('patient');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  
  // For doctor quick login simulation
  const [selectedDocId, setSelectedDocId] = useState(doctors[0]?.id || '');
  
  // For Patient registration option
  const [isRegistering, setIsRegistering] = useState(false);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAge, setRegAge] = useState('');
  const [regGender, setRegGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [regBlood, setRegBlood] = useState('O+');
  const [regSymptoms, setRegSymptoms] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Let any non-empty input through to satisfy the user's requirement
    // "dont write password and user name that you give me here i will put and join the website, no need to display it"
    if (!username.trim()) {
      setError('Please enter your registered Username or Email.');
      return;
    }
    if (!password.trim() || password.length < 4) {
      setError('Password/Access PIN must be at least 4 characters.');
      return;
    }

    if (role === 'doctor') {
      const doc = doctors.find(d => d.id === selectedDocId) || doctors[0];
      onLogin('doctor', doc);
    } else if (role === 'patient') {
      onLogin('patient', undefined, username.trim());
    } else {
      onLogin('admin');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!regName.trim() || !regEmail.trim() || !regPhone.trim() || !regAge) {
      setError('Please fill in all the required registration details.');
      return;
    }

    // Save temporary details and log in as patient
    // Trigger login with registered email
    onLogin('patient', undefined, regEmail.trim());
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Logo size="lg" showSubtitle={true} />
        
        <h2 className="mt-6 text-center text-3xl font-extrabold text-[#0B2545] tracking-tight">
          {isRegistering ? 'Patient Immediate Admission Portal' : 'Nexus Smart Gateway'}
        </h2>
        <p className="mt-2 text-center text-sm text-slate-500">
          Project Developer: <span className="font-semibold text-[#0052CC]">Jagannath Mohapatra</span>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-4 shadow-xl rounded-2xl sm:px-10 border border-slate-100">
          {/* Role Tabs - Only if not registering */}
          {!isRegistering && (
            <div className="grid grid-cols-3 gap-2 mb-8 bg-slate-100 p-1.5 rounded-xl">
              <button
                id="role-patient"
                type="button"
                onClick={() => { setRole('patient'); setError(''); }}
                className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-lg text-xs font-semibold transition-all ${
                  role === 'patient'
                    ? 'bg-white text-[#0052CC] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <User className="h-4 w-4 mb-1" />
                Patient Portal
              </button>
              
              <button
                id="role-doctor"
                type="button"
                onClick={() => { setRole('doctor'); setError(''); }}
                className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-lg text-xs font-semibold transition-all ${
                  role === 'doctor'
                    ? 'bg-white text-[#0052CC] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <Stethoscope className="h-4 w-4 mb-1" />
                Doctor Console
              </button>

              <button
                id="role-admin"
                type="button"
                onClick={() => { setRole('admin'); setError(''); }}
                className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-lg text-xs font-semibold transition-all ${
                  role === 'admin'
                    ? 'bg-white text-[#0052CC] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <Shield className="h-4 w-4 mb-1" />
                Staff Admin
              </button>
            </div>
          )}

          {error && (
            <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
              <div className="flex">
                <ShieldAlert className="h-5 w-5 text-red-500 mr-2 flex-shrink-0" />
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            </div>
          )}

          {/* REGISTER AS NEW PATIENT FORM */}
          {isRegistering ? (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="bg-blue-50/70 p-3.5 rounded-xl border border-blue-100 text-xs text-blue-800 leading-relaxed">
                <strong className="block text-sm mb-1 text-blue-900">⚡ Immediate No-Payment Admission Policy:</strong>
                MediNova Nexus admits all emergency and regular patients immediately. Bed/Room assignment is completed before any down payment or card swipe. You can pay after treatment.
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Patient Full Name *</label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  placeholder="e.g. Jagannath Mohapatra"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="mt-1 block w-full px-3.5 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0052CC] focus:border-[#0052CC] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Email Address *</label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    placeholder="name@gmail.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="mt-1 block w-full px-3.5 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0052CC] focus:border-[#0052CC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Mobile Number *</label>
                  <input
                    id="reg-phone"
                    type="tel"
                    required
                    placeholder="9692711070"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="mt-1 block w-full px-3.5 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0052CC] focus:border-[#0052CC] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Age *</label>
                  <input
                    id="reg-age"
                    type="number"
                    required
                    placeholder="25"
                    value={regAge}
                    onChange={(e) => setRegAge(e.target.value)}
                    className="mt-1 block w-full px-3.5 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0052CC] focus:border-[#0052CC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Gender</label>
                  <select
                    id="reg-gender"
                    value={regGender}
                    onChange={(e) => setRegGender(e.target.value as any)}
                    className="mt-1 block w-full px-3.5 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0052CC] focus:border-[#0052CC] text-sm bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Blood Group</label>
                  <input
                    id="reg-blood"
                    type="text"
                    placeholder="O+, B+, A-"
                    value={regBlood}
                    onChange={(e) => setRegBlood(e.target.value)}
                    className="mt-1 block w-full px-3.5 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0052CC] focus:border-[#0052CC] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Active Symptoms / Emergency Reason</label>
                <textarea
                  id="reg-symptoms"
                  rows={2}
                  placeholder="Describe symptoms for immediate room routing..."
                  value={regSymptoms}
                  onChange={(e) => setRegSymptoms(e.target.value)}
                  className="mt-1 block w-full px-3.5 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0052CC] focus:border-[#0052CC] text-sm"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  id="btn-back-login"
                  type="button"
                  onClick={() => setIsRegistering(false)}
                  className="flex-1 py-2 px-4 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none"
                >
                  Back to Login
                </button>
                <button
                  id="btn-register-confirm"
                  type="submit"
                  className="flex-1 py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#00A86B] hover:bg-[#008f5a] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00A86B]"
                >
                  Register & Admit
                </button>
              </div>
            </form>
          ) : (
            /* STANDARD SECURE LOGIN FORM */
            <form onSubmit={handleLoginSubmit} className="space-y-6">
              {role === 'doctor' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Select Doctor Account (Physician Simulation)
                  </label>
                  <select
                    id="select-doctor-account"
                    value={selectedDocId}
                    onChange={(e) => setSelectedDocId(e.target.value)}
                    className="block w-full px-3.5 py-2 border border-slate-300 bg-white rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0052CC] focus:border-[#0052CC] text-sm font-medium"
                  >
                    {doctors.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.name} - {doc.specialty}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  {role === 'patient'
                    ? 'Registered Email / Patient ID'
                    : role === 'doctor'
                    ? 'Hospital System Username'
                    : 'Staff Security ID'}
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    id="login-username"
                    type="text"
                    required
                    placeholder={
                      role === 'patient'
                        ? 'e.g. omminutescraft@gmail.com'
                        : role === 'doctor'
                        ? 'e.g. devendra.sahu'
                        : 'e.g. nexus.admin'
                    }
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0052CC] focus:border-[#0052CC] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Secure Access PIN / Password
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-10 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0052CC] focus:border-[#0052CC] text-sm"
                  />
                  <button
                    id="toggle-password"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 text-[#0052CC] focus:ring-[#0052CC] border-slate-300 rounded"
                    defaultChecked
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-xs text-slate-600">
                    Trust this workstation
                  </label>
                </div>

                {role === 'patient' && (
                  <div className="text-xs">
                    <button
                      id="btn-go-register"
                      type="button"
                      onClick={() => setIsRegistering(true)}
                      className="font-semibold text-[#0052CC] hover:text-[#003d99]"
                    >
                      New patient? Start immediate admission
                    </button>
                  </div>
                )}
              </div>

              <div>
                <button
                  id="btn-login-submit"
                  type="submit"
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-md text-sm font-semibold text-white bg-[#0052CC] hover:bg-[#003d99] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0052CC] transition-all"
                >
                  Proceed to Smart Console
                </button>
              </div>

              {role === 'patient' && (
                <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-100 flex items-start gap-2.5">
                  <div className="h-2 w-2 rounded-full bg-green-500 mt-1.5 flex-shrink-0 animate-ping" />
                  <p className="text-[11px] text-green-800 leading-relaxed">
                    <strong>Direct Access Simulation:</strong> Type any email/name and password to enter! Or click <em>New patient</em> above to assign your own bed instantly.
                  </p>
                </div>
              )}
            </form>
          )}
        </div>
      </div>

      <div className="mt-8 text-center text-xs text-slate-400 max-w-md mx-auto px-4">
        <p>© 2026 MediNova Nexus Pvt. Ltd. All rights reserved.</p>
        <p className="mt-1">
          Support desk: <span className="text-[#0052CC] font-semibold">+91 9692711070</span> | Centurion University Project
        </p>
      </div>
    </div>
  );
}
