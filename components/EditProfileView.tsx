
import React, { useState, useEffect } from 'react';
import { ArrowLeft, User, Mail, Lock, Check, AlertCircle, Eye, EyeOff, ShieldCheck, Ruler, Type, Hash, Asterisk } from 'lucide-react';
import { UserProfile } from '../types';

interface EditProfileViewProps {
  userProfile: UserProfile;
  onBack: () => void;
  onSave: (updatedData: { name: string; email: string }) => void;
}

const PasswordSecurityHUD = ({ password }: { password: string }) => {
  const requirements = {
    uppercase: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    length: password.length >= 8,
    extraLength: password.length >= 12
  };

  const strengthScore = Object.values(requirements).filter(Boolean).length;

  return (
    <div className="mt-4 space-y-4 animate-fade-in">
      <div className="flex gap-1.5 h-1.5">
        {[1, 2, 3, 4, 5].map((idx) => (
          <div 
            key={idx} 
            className={`flex-1 rounded-full transition-all duration-500 ${
              idx <= strengthScore 
                ? 'bg-electricCyan shadow-[0_0:8px_#00FFFF]' 
                : 'bg-white/10'
            }`}
          />
        ))}
      </div>
      <div className="flex justify-center gap-6 py-2">
        <div className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${requirements.uppercase ? 'text-electricCyan drop-shadow-[0_0_8px_rgba(0,255,255,0.6)]' : 'text-white/20'}`}>
          <Type size={16} strokeWidth={2.5} />
          <span className="text-[7px] font-mono font-bold uppercase">A-Z</span>
        </div>
        <div className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${requirements.number ? 'text-electricCyan drop-shadow-[0_0_8px_rgba(0,255,255,0.6)]' : 'text-white/20'}`}>
          <Hash size={16} strokeWidth={2.5} />
          <span className="text-[7px] font-mono font-bold uppercase">7</span>
        </div>
        <div className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${requirements.special ? 'text-electricCyan drop-shadow-[0_0_8px_rgba(0,255,255,0.6)]' : 'text-white/20'}`}>
          <Asterisk size={16} strokeWidth={2.5} />
          <span className="text-[7px] font-mono font-bold uppercase">*</span>
        </div>
        <div className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${requirements.length ? 'text-electricCyan drop-shadow-[0_0_8px_rgba(0,255,255,0.6)]' : 'text-white/20'}`}>
          <Ruler size={16} strokeWidth={2.5} />
          <span className="text-[7px] font-mono font-bold uppercase">8+</span>
        </div>
      </div>
    </div>
  );
};

const ProfileInput = ({ label, type, value, onChange, placeholder, rightElement, error, helperText, id }: any) => (
  <div className="mb-6 group">
    <div className="flex justify-between items-end mb-2">
      <label className={`block text-[10px] font-sans [font-variant:small-caps] tracking-widest transition-colors ${error ? 'text-red-400 drop-shadow-[0_0_5px_rgba(239,68,68,0.8)]' : 'text-gray-400 font-bold group-focus-within:text-electricCyan'}`}>
        {label}
      </label>
      {error && <span className="text-[10px] text-red-400 flex items-center gap-1 animate-pulse font-mono"><AlertCircle size={10} /> INVALID_DATA</span>}
    </div>
    <div className={`cyber-input-group !rounded-2xl flex items-center focus-within:!border-electricCyan focus-within:!shadow-electric-cyan ${error ? '!border-red-500' : ''}`}>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="cyber-input-field text-sm !bg-transparent"
      />
      {rightElement && <div className="text-gray-500 group-focus-within:text-electricCyan transition-colors ml-2">{rightElement}</div>}
    </div>
    {helperText && !error && <p className="text-[9px] text-gray-500 mt-2 font-mono uppercase tracking-tighter">{helperText}</p>}
  </div>
);

export const EditProfileView: React.FC<EditProfileViewProps> = ({ userProfile, onBack, onSave }) => {
  const [name, setName] = useState(userProfile.name);
  const [email, setEmail] = useState(userProfile.email);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [errors, setErrors] = useState({ name: false, email: false, passwordMatch: false, currentRequired: false });

  const handleSave = () => {
    const newErrors = { name: false, email: false, passwordMatch: false, currentRequired: false };
    let isValid = true;
    if (!name.trim()) { newErrors.name = true; isValid = false; }
    if (!email.trim() || !email.includes('@')) { newErrors.email = true; isValid = false; }
    if (newPassword) {
      if (!currentPassword) { newErrors.currentRequired = true; isValid = false; }
      if (newPassword !== confirmPassword) { newErrors.passwordMatch = true; isValid = false; }
    }
    setErrors(newErrors);
    if (isValid) onSave({ name, email });
  };

  return (
    <div className="min-h-screen bg-cyber-engineered text-white animate-fade-in pb-20">
      <div className="circuit-overlay opacity-10"></div>
      <header className="p-6 flex items-center gap-4 border-b border-white/10 bg-darkNavy/80 backdrop-blur sticky top-0 z-20">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-white/10 transition-colors">
          <ArrowLeft size={24} className="text-gray-300" />
        </button>
        <h1 className="text-xl font-futuristic tracking-tight uppercase">Identity_Editor</h1>
      </header>

      <div className="p-6 max-w-md mx-auto relative z-10">
        <div className="glass-panel-cyan p-6 shadow-2xl relative overflow-hidden">
           <div className="mb-10">
             <h2 className="text-[10px] font-mono font-black text-white/40 uppercase tracking-[0.4em] mb-8 border-b border-white/5 pb-2">Core_Parameters</h2>
             <ProfileInput 
                label="Full Name"
                type="text"
                value={name}
                onChange={(e: any) => setName(e.target.value)}
                placeholder="Sasha Navarro"
                error={errors.name}
                rightElement={<User size={16} />}
             />
             <ProfileInput 
                label="Email Address"
                type="email"
                value={email}
                onChange={(e: any) => setEmail(e.target.value)}
                placeholder="user@example.com"
                error={errors.email}
                rightElement={<Mail size={16} />}
             />
           </div>

           <div className="mb-6">
             <h2 className="text-[10px] font-mono font-black text-white/40 uppercase tracking-[0.4em] mb-8 border-b border-white/5 pb-2">Encryption_Protocol</h2>
             <div className="bg-midnight/60 p-5 rounded-xl border border-white/5 mb-6">
               <ProfileInput 
                  label="Access Password"
                  type={showCurrent ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e: any) => setCurrentPassword(e.target.value)}
                  placeholder="●●●●●●"
                  error={errors.currentRequired}
                  rightElement={
                    <button onClick={() => setShowCurrent(!showCurrent)} className="hover:text-electricCyan transition-colors">
                      {showCurrent ? <EyeOff size={16}/> : <Eye size={16}/>}
                    </button>
                  }
               />
               <ProfileInput 
                  label="New Access Password"
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e: any) => setNewPassword(e.target.value)}
                  placeholder="●●●●●●"
                  rightElement={
                    <button onClick={() => setShowNew(!showNew)} className="hover:text-electricCyan transition-colors">
                      {showNew ? <EyeOff size={16}/> : <Eye size={16}/>}
                    </button>
                  }
               />
               {newPassword && <PasswordSecurityHUD password={newPassword} />}
               <ProfileInput 
                  label="Confirm Access Password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e: any) => setConfirmPassword(e.target.value)}
                  placeholder="●●●●●●"
                  error={errors.passwordMatch}
               />
             </div>
           </div>

           <div className="flex gap-4 mt-10">
              <button 
                onClick={onBack}
                className="flex-1 py-4 rounded-lg border border-white/10 text-gray-500 font-mono text-[10px] uppercase tracking-[0.2em] hover:text-white hover:bg-white/5 transition-all"
              >
                Abort
              </button>
              <div className="flex-[2]">
                <button 
                  onClick={handleSave}
                  className="login-btn !rounded-2xl"
                >
                  Sync_Identity
                </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
