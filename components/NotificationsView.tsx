import React, { useState } from 'react';
import { ArrowLeft, Bell, Mail, Smartphone, Clock, Check, Moon, Calendar, Zap, Coffee } from 'lucide-react';
import { NotificationPreferences } from '../types';

interface NotificationsViewProps {
  currentPreferences: NotificationPreferences;
  onBack: () => void;
  onSave: (prefs: NotificationPreferences) => void;
}

const ToggleRow = ({ 
  icon: Icon,
  label, 
  description, 
  checked, 
  onChange,
  colorClass = "text-neon-cyan"
}: { 
  icon: any;
  label: string; 
  description?: string; 
  checked: boolean; 
  onChange: () => void;
  colorClass?: string;
}) => (
  <div className="flex justify-between items-center py-4 border-b border-white/5 last:border-0 group">
    <div className="flex items-center gap-3">
       <div className={`p-2 rounded-lg bg-gray-900 ${colorClass} opacity-80 group-hover:opacity-100 transition-opacity`}>
         <Icon size={18} />
       </div>
       <div>
         <p className="text-white font-medium text-sm">{label}</p>
         {description && <p className="text-gray-500 text-[10px]">{description}</p>}
       </div>
    </div>
    <button 
      onClick={onChange} 
      className={`w-11 h-6 rounded-full p-1 transition-all duration-300 relative ${checked ? 'bg-neon-cyan/20 border border-neon-cyan' : 'bg-gray-800 border border-gray-600'}`}
    >
      <div 
        className={`w-3.5 h-3.5 rounded-full shadow-md transform transition-transform duration-300 absolute top-1 ${
          checked ? 'translate-x-5 bg-neon-cyan shadow-[0_0_10px_#0afff0]' : 'translate-x-0 bg-gray-400'
        }`} 
      />
    </button>
  </div>
);

export const NotificationsView: React.FC<NotificationsViewProps> = ({ currentPreferences, onBack, onSave }) => {
  const [prefs, setPrefs] = useState<NotificationPreferences>(currentPreferences);

  const toggle = (key: keyof NotificationPreferences) => {
    setPrefs(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleTimeChange = (key: 'quietHoursStart' | 'quietHoursEnd', value: string) => {
    setPrefs(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    onSave(prefs);
  };

  return (
    <div className="min-h-screen bg-neon-bg text-white animate-fade-in pb-20">
      {/* Header */}
      <header className="p-6 flex items-center gap-4 border-b border-white/10 bg-neon-card/50 backdrop-blur sticky top-0 z-20">
        <button 
          onClick={onBack}
          className="p-2 rounded-full hover:bg-white/10 transition-colors"
        >
          <ArrowLeft size={24} className="text-gray-300" />
        </button>
        <h1 className="text-xl font-bold tracking-tight text-neon-cyan">Notifications & Reminders</h1>
      </header>

      <div className="p-6 max-w-md mx-auto space-y-8">
        
        {/* Section 1: Delivery Method */}
        <div>
           <h3 className="text-neon-cyan text-xs font-mono uppercase tracking-widest mb-3 ml-1">Delivery Method</h3>
           <div className="bg-neon-card border border-white/5 rounded-xl px-4 py-2 shadow-lg">
              <ToggleRow 
                icon={Smartphone}
                label="Push Notifications"
                description="Instant alerts on your device"
                checked={prefs.push}
                onChange={() => toggle('push')}
                colorClass="text-purple-400"
              />
              <ToggleRow 
                icon={Mail}
                label="Email Updates"
                description="Weekly summaries & deep insights"
                checked={prefs.email}
                onChange={() => toggle('email')}
                colorClass="text-blue-400"
              />
           </div>
        </div>

        {/* Section 2: Content Type */}
        <div>
           <h3 className="text-neon-cyan text-xs font-mono uppercase tracking-widest mb-3 ml-1">Alert Types</h3>
           <div className="bg-neon-card border border-white/5 rounded-xl px-4 py-2 shadow-lg">
              <ToggleRow 
                icon={Coffee}
                label="Meal Reminders"
                description="Breakfast, Lunch, Dinner prompts"
                checked={prefs.mealReminders}
                onChange={() => toggle('mealReminders')}
                colorClass="text-orange-400"
              />
              <ToggleRow 
                icon={Zap}
                label="Hydration Alerts"
                description="Periodic water intake reminders"
                checked={prefs.hydrationAlerts}
                onChange={() => toggle('hydrationAlerts')}
                colorClass="text-blue-400"
              />
              <ToggleRow 
                icon={Bell}
                label="Motivation Notes"
                description="AI-generated encouragement"
                checked={prefs.motivation}
                onChange={() => toggle('motivation')}
                colorClass="text-green-400"
              />
              <ToggleRow 
                icon={Calendar}
                label="Weekly Summary"
                description="End-of-week performance report"
                checked={prefs.weeklySummary}
                onChange={() => toggle('weeklySummary')}
                colorClass="text-neon-cyan"
              />
           </div>
        </div>

        {/* Section 3: Schedule */}
        <div>
           <h3 className="text-neon-cyan text-xs font-mono uppercase tracking-widest mb-3 ml-1 flex items-center gap-2">
             <Moon size={12} /> Quiet Hours
           </h3>
           <div className="bg-neon-card border border-white/5 rounded-xl p-4 shadow-lg flex items-center justify-between gap-4">
              <div className="flex-1">
                 <label className="text-[10px] text-gray-500 uppercase block mb-1">Start Time</label>
                 <div className="relative">
                   <input 
                      type="time" 
                      value={prefs.quietHoursStart}
                      onChange={(e) => handleTimeChange('quietHoursStart', e.target.value)}
                      className="w-full bg-black border border-white/10 rounded-lg p-2 text-white text-sm font-mono focus:border-neon-cyan focus:outline-none"
                   />
                   <Clock size={14} className="absolute right-2 top-2.5 text-gray-500" />
                 </div>
              </div>
              <div className="text-gray-500 pt-4">to</div>
              <div className="flex-1">
                 <label className="text-[10px] text-gray-500 uppercase block mb-1">End Time</label>
                 <div className="relative">
                   <input 
                      type="time" 
                      value={prefs.quietHoursEnd}
                      onChange={(e) => handleTimeChange('quietHoursEnd', e.target.value)}
                      className="w-full bg-black border border-white/10 rounded-lg p-2 text-white text-sm font-mono focus:border-neon-cyan focus:outline-none"
                   />
                   <Clock size={14} className="absolute right-2 top-2.5 text-gray-500" />
                 </div>
              </div>
           </div>
           <p className="text-[10px] text-gray-500 mt-2 ml-1">No notifications will be sent during this time interval.</p>
        </div>

      </div>

      {/* Footer Action */}
      <div className="fixed bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black to-transparent z-20">
        <div className="max-w-md mx-auto">
          <button 
            onClick={handleSave}
            className="w-full py-4 rounded-xl bg-neon-cyan/10 border border-neon-cyan/50 text-neon-cyan font-bold uppercase tracking-wider shadow-[0_0_20px_rgba(10,255,240,0.1)] hover:bg-neon-cyan hover:text-black transition-all flex items-center justify-center gap-2 text-sm"
          >
            <Check size={18} />
            Save Configuration
          </button>
        </div>
      </div>

    </div>
  );
};