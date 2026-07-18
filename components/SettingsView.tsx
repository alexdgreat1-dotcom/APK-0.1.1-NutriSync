
import React, { useState } from 'react';
import { ArrowLeft, User, Activity, Ruler, Smartphone, Bell, LogOut, ChevronRight, Shield, Mail, Lock, Globe, Target, Wifi } from 'lucide-react';
import { AppView, UserProfile } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSelector } from './LanguageSelector';

interface SettingsViewProps {
  userProfile: UserProfile;
  onBack: () => void;
  onLogout: () => void;
  onNavigate: (view: AppView) => void;
  onOpenLanguage: () => void;
  onOpenCalorieAdjustment: () => void;
  currentLanguage: string;
  currentCalories: number;
  onToggleSecurity: (key: 'skipBiometricsOnTrusted') => void;
}

const SettingsSection = ({ title, children }: { title: string; children?: React.ReactNode }) => (
  <div className="mb-6">
    <h3 className="text-electricCyan text-xs font-mono uppercase tracking-widest mb-3 ml-1">{title}</h3>
    <div className="bg-darkNavy/60 border border-white/5 rounded-xl overflow-hidden shadow-lg backdrop-blur-xl">
      {children}
    </div>
  </div>
);

const SettingsRow = ({ 
  icon: Icon, 
  label, 
  subLabel, 
  onClick, 
  isDestructive = false, 
  showChevron = true 
}: any) => (
  <button 
    onClick={onClick}
    className={`w-full p-4 flex items-center justify-between border-b border-white/5 last:border-0 transition-colors ${
      isDestructive 
        ? 'hover:bg-neonRed/10' 
        : 'hover:bg-white/5'
    }`}
  >
    <div className="flex items-center gap-3">
      <div className={`p-2 rounded-lg ${isDestructive ? 'bg-neonRed/10 text-neonRed' : 'bg-white/5 text-gray-400'}`}>
        <Icon size={18} />
      </div>
      <div className="text-left">
        <p className={`text-sm font-medium ${isDestructive ? 'text-neonRed' : 'text-white'}`}>{label}</p>
        {subLabel && <p className="text-[10px] text-gray-500 font-mono">{subLabel}</p>}
      </div>
    </div>
    {showChevron && <ChevronRight size={16} className="text-gray-600" />}
  </button>
);

const ToggleRow = ({ 
  icon: Icon,
  label, 
  description, 
  checked, 
  onChange,
  colorClass = "text-electricCyan"
}: { 
  icon: any;
  label: string; 
  description?: string; 
  checked: boolean; 
  onChange: () => void;
  colorClass?: string;
}) => (
  <div className="flex justify-between items-center p-4 border-b border-white/5 last:border-0 group">
    <div className="flex items-center gap-3">
       <div className={`p-2 rounded-lg bg-black/40 ${colorClass} opacity-80 group-hover:opacity-100 transition-opacity`}>
         <Icon size={18} />
       </div>
       <div>
         <p className="text-white font-medium text-sm">{label}</p>
         {description && <p className="text-gray-500 text-[9px] font-mono uppercase tracking-tighter">{description}</p>}
       </div>
    </div>
    <button 
      onClick={onChange} 
      className={`w-11 h-6 rounded-full p-1 transition-all duration-300 relative ${checked ? 'bg-electricCyan/20 border border-electricCyan/40' : 'bg-white/5 border border-white/10'}`}
    >
      <div 
        className={`w-3.5 h-3.5 rounded-full shadow-md transform transition-transform duration-300 absolute top-1 ${
          checked ? 'translate-x-5 bg-electricCyan shadow-[0_0_10px_#00FFFF]' : 'translate-x-0 bg-gray-500'
        }`} 
      />
    </button>
  </div>
);

export const SettingsView: React.FC<SettingsViewProps> = ({ 
  userProfile,
  onBack, 
  onLogout, 
  onNavigate, 
  onOpenLanguage, 
  onOpenCalorieAdjustment,
  currentLanguage,
  currentCalories,
  onToggleSecurity
}) => {
  const { t } = useLanguage();
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);

  return (
    <div className="min-h-screen bg-cyber-engineered text-white animate-fade-in pb-20">
      <div className="circuit-overlay opacity-10"></div>
      
      <header className="p-6 flex items-center gap-4 border-b border-white/10 bg-darkNavy/80 backdrop-blur sticky top-0 z-20">
        <button 
          onClick={onBack}
          className="p-2 rounded-full hover:bg-white/10 transition-colors"
        >
          <ArrowLeft size={24} className="text-gray-300" />
        </button>
        <h1 className="text-xl font-futuristic tracking-tight uppercase">Control_Center</h1>
      </header>

      <div className="p-6 max-w-md mx-auto relative z-10">
        
        <SettingsSection title="Identity & Biometrics">
          <SettingsRow 
            icon={User} 
            label="Edit Profile" 
            subLabel="Alias, Access Key"
            onClick={() => onNavigate(AppView.EditProfile)} 
          />
          <SettingsRow 
            icon={Activity} 
            label="Bio-Calibration" 
            subLabel="Recalculate Metabolic Rates"
            onClick={() => onNavigate(AppView.Onboarding)} 
          />
        </SettingsSection>

        <SettingsSection title="System Config">
          <SettingsRow 
            icon={Globe} 
            label="Language Protocol" 
            subLabel={currentLanguage}
            onClick={() => setShowLanguageSelector(!showLanguageSelector)} 
          />
          {showLanguageSelector && (
            <div className="border-t border-white/5 bg-black/20 animate-fade-in">
              <LanguageSelector />
            </div>
          )}
          <SettingsRow 
            icon={Target} 
            label="Energy Goal" 
            subLabel={`${currentCalories} kcal/day`}
            onClick={onOpenCalorieAdjustment} 
          />
          <SettingsRow
            icon={Smartphone}
            label="Device Link"
            subLabel="Wearables & Bio-Sensors"
            onClick={() => onNavigate(AppView.DeviceConfig)}
          />
          <SettingsRow
            icon={Ruler}
            label="Unit Preferences"
            subLabel="Metric / Imperial"
            onClick={() => onNavigate(AppView.UnitPreferences)}
          />
          <SettingsRow
            icon={Bell}
            label="Notifications"
            subLabel="Reminders & Alerts"
            onClick={() => onNavigate(AppView.Notifications)}
          />
        </SettingsSection>

        <SettingsSection title="Security Protocols">
           <ToggleRow 
            icon={Shield}
            label="Skip Biometrics"
            description="Neural bypass on trusted networks"
            checked={userProfile.security.skipBiometricsOnTrusted}
            onChange={() => onToggleSecurity('skipBiometricsOnTrusted')}
            colorClass="text-electricCyan"
          />
          <SettingsRow 
            icon={Wifi} 
            label="Manage Networks" 
            subLabel="Home, Office, Lab"
            onClick={() => {}} 
            showChevron={true}
          />
        </SettingsSection>

         <div className="mt-8">
            <button 
              onClick={onLogout}
              className="w-full bg-neonRed/10 border border-neonRed/30 rounded-xl p-4 flex items-center justify-between hover:bg-neonRed/20 transition-all shadow-[0_0_15px_rgba(255,49,49,0.1)] group"
            >
              <div className="flex items-center gap-3">
                 <div className="p-2 bg-neonRed/20 rounded-lg text-neonRed"><LogOut size={20}/></div>
                 <span className="font-futuristic text-xs tracking-widest text-neonRed uppercase">Terminate_Session</span>
              </div>
            </button>
         </div>

      </div>
    </div>
  );
};