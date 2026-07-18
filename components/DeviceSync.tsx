import React, { useState } from 'react';
import { ArrowLeft, Check, Smartphone, Watch, Activity, Heart, Flame, Footprints, Moon, RefreshCw, Link as LinkIcon, Circle, Brain, Scale } from 'lucide-react';
import { Logo } from './Logo';
import { UserProfile } from '../types';

interface DeviceSyncProps {
  onBack: () => void;
  onSyncComplete: (updatedProfile: UserProfile) => void;
  currentUser: UserProfile;
}

export const DeviceSync: React.FC<DeviceSyncProps> = ({ onBack, onSyncComplete, currentUser }) => {
  // Mock state for connections
  const [connections, setConnections] = useState({
    appleHealth: false,
    healthConnect: false,
    samsungHealth: false,
    fitbit: false,
    oura: false,
    smartScale: false // New Smart Scale State
  });

  const [isSyncing, setIsSyncing] = useState(false);

  const toggleConnection = (key: keyof typeof connections) => {
    // If turning ON a connection, simulate OAuth/Sync
    if (!connections[key]) {
      setIsSyncing(true);
      
      // Simulate API Delay
      setTimeout(() => {
        setConnections(prev => {
          const newState = { ...prev, [key]: true };
          return newState;
        });

        // SIMULATION: If connecting Smart Scale, fetch advanced biometrics
        if (key === 'smartScale') {
           const updatedProfile = {
             ...currentUser,
             weight: 74.5, // Updated weight from scale
             bodyFatPercentage: 18.5, // New data
             muscleMass: 63.2, // New data
             waterPercentage: 58.0, // New data
             bmi: 23.4 // New data
           };
           onSyncComplete(updatedProfile);
        } else {
           // Standard sync for other devices
           onSyncComplete(currentUser);
        }
        
        setIsSyncing(false);
      }, 1500);

    } else {
      // Disconnect immediately
      setConnections(prev => ({ ...prev, [key]: false }));
    }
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
        <h1 className="text-xl font-bold tracking-tight">Device Synchronization</h1>
      </header>

      <div className="p-6 max-w-md mx-auto">
        
        {/* Hero / Connection Visualization */}
        <div className="relative h-48 mb-8 flex items-center justify-center">
          {/* Central Hub */}
          <div className="relative z-10 bg-black rounded-full p-2 border-2 border-neon-cyan shadow-[0_0_20px_rgba(10,255,240,0.3)]">
            {isSyncing ? (
              <RefreshCw className="w-16 h-16 text-neon-cyan animate-spin p-2" />
            ) : (
              <Logo className="w-16 h-16" showText={false} />
            )}
          </div>
          
          {/* Radiating Lines Animation */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-48 h-48 rounded-full border border-white/5 animate-pulse-fast absolute" />
            <div className="w-32 h-32 rounded-full border border-neon-cyan/20 absolute" />
          </div>

          {/* Floating Device Icons - Active/Inactive states */}
          <div className="absolute top-4 right-10 animate-bounce delay-100">
            <div className={`p-2 rounded-full ${connections.appleHealth ? 'bg-green-500/20 text-green-400' : 'bg-gray-800 text-gray-600'} transition-colors`}>
              <Smartphone size={20} />
            </div>
          </div>
          <div className="absolute bottom-4 left-12 animate-bounce delay-300">
            <div className={`p-2 rounded-full ${connections.fitbit ? 'bg-orange-500/20 text-orange-400' : 'bg-gray-800 text-gray-600'} transition-colors`}>
              <Watch size={20} />
            </div>
          </div>
          <div className="absolute top-10 left-8 animate-bounce delay-700">
             <div className={`p-2 rounded-full ${connections.smartScale ? 'bg-blue-500/20 text-blue-400' : 'bg-gray-800 text-gray-600'} transition-colors`}>
              <Scale size={20} />
            </div>
          </div>
        </div>

        {/* Integration List */}
        <div className="space-y-4 mb-8">
          <h2 className="text-sm font-mono text-neon-cyan uppercase tracking-wider mb-4">Connectable Platforms</h2>

          {/* Smart Scale (New) */}
          <div className={`bg-neon-card border rounded-xl p-4 flex items-center justify-between group transition-all ${connections.smartScale ? 'border-blue-500/30' : 'border-white/5 hover:border-white/20'}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center">
                <Scale size={20} className={connections.smartScale ? "text-blue-500" : "text-gray-500"} />
              </div>
              <div>
                <p className={`font-bold text-sm ${connections.smartScale ? 'text-white' : 'text-gray-400'}`}>Smart Scale</p>
                <p className="text-xs font-mono flex items-center gap-1">
                   {connections.smartScale ? <span className="text-blue-400">● Linked (Withings/Garmin)</span> : <span className="text-gray-600">Not linked</span>}
                </p>
              </div>
            </div>
            <button 
              onClick={() => toggleConnection('smartScale')}
              disabled={isSyncing}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all uppercase tracking-wide ${
                connections.smartScale 
                  ? 'bg-blue-500/10 text-blue-400 border border-blue-500/50' 
                  : 'bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700 hover:text-white'
              }`}
            >
              {connections.smartScale ? 'Connected' : 'Connect'}
            </button>
          </div>

          {/* Apple Health */}
          <div className={`bg-neon-card border rounded-xl p-4 flex items-center justify-between group transition-all ${connections.appleHealth ? 'border-green-500/30' : 'border-white/5 hover:border-white/20'}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center">
                <Heart size={20} className={connections.appleHealth ? "text-green-500" : "text-gray-500"} fill={connections.appleHealth ? "currentColor" : "none"} />
              </div>
              <div>
                <p className={`font-bold text-sm ${connections.appleHealth ? 'text-white' : 'text-gray-400'}`}>Apple Health</p>
                <p className="text-xs font-mono flex items-center gap-1">
                   {connections.appleHealth ? <span className="text-green-400">● Active Sync</span> : <span className="text-gray-600">Not linked</span>}
                </p>
              </div>
            </div>
            <button 
              onClick={() => toggleConnection('appleHealth')}
              disabled={isSyncing}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all uppercase tracking-wide ${
                connections.appleHealth 
                  ? 'bg-green-500/10 text-green-400 border border-green-500/50' 
                  : 'bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700 hover:text-white'
              }`}
            >
              {connections.appleHealth ? 'Connected' : 'Connect'}
            </button>
          </div>

          {/* Health Connect */}
          <div className={`bg-neon-card border rounded-xl p-4 flex items-center justify-between group transition-all ${connections.healthConnect ? 'border-neon-cyan/30' : 'border-white/5 hover:border-white/20'}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center">
                <Activity size={20} className={connections.healthConnect ? "text-neon-cyan" : "text-gray-500"} />
              </div>
              <div>
                <p className={`font-bold text-sm ${connections.healthConnect ? 'text-white' : 'text-gray-400'}`}>Health Connect</p>
                <p className="text-xs font-mono flex items-center gap-1">
                   {connections.healthConnect ? <span className="text-neon-cyan">● Active Sync</span> : <span className="text-gray-600">Not linked</span>}
                </p>
              </div>
            </div>
            <button 
              onClick={() => toggleConnection('healthConnect')}
              disabled={isSyncing}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all uppercase tracking-wide ${
                connections.healthConnect 
                  ? 'bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/50' 
                  : 'bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700 hover:text-white'
              }`}
            >
              {connections.healthConnect ? 'Connected' : 'Connect'}
            </button>
          </div>

          {/* Samsung Health */}
          <div className={`bg-neon-card border rounded-xl p-4 flex items-center justify-between group transition-all ${connections.samsungHealth ? 'border-blue-500/30' : 'border-white/5 hover:border-white/20'}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center">
                <Activity size={20} className={connections.samsungHealth ? "text-blue-500" : "text-gray-500"} />
              </div>
              <div>
                <p className={`font-bold text-sm ${connections.samsungHealth ? 'text-white' : 'text-gray-400'}`}>Samsung Health</p>
                <p className="text-xs font-mono flex items-center gap-1">
                   {connections.samsungHealth ? <span className="text-blue-400">● Active Sync</span> : <span className="text-gray-600">Not linked</span>}
                </p>
              </div>
            </div>
            <button 
              onClick={() => toggleConnection('samsungHealth')}
              disabled={isSyncing}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all uppercase tracking-wide ${
                connections.samsungHealth 
                  ? 'bg-blue-500/10 text-blue-400 border border-blue-500/50' 
                  : 'bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700 hover:text-white'
              }`}
            >
              {connections.samsungHealth ? 'Connected' : 'Connect'}
            </button>
          </div>

          {/* Fitbit */}
          <div className={`bg-neon-card border rounded-xl p-4 flex items-center justify-between group transition-all ${connections.fitbit ? 'border-orange-500/30' : 'border-white/5 hover:border-white/20'}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center">
                <Watch size={20} className={connections.fitbit ? "text-orange-500" : "text-gray-500"} />
              </div>
              <div>
                <p className={`font-bold text-sm ${connections.fitbit ? 'text-white' : 'text-gray-400'}`}>Fitbit</p>
                <p className="text-xs font-mono flex items-center gap-1">
                   {connections.fitbit ? <span className="text-orange-400">● Active Sync</span> : <span className="text-gray-600">Not linked</span>}
                </p>
              </div>
            </div>
            <button 
              onClick={() => toggleConnection('fitbit')}
              disabled={isSyncing}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all uppercase tracking-wide ${
                connections.fitbit 
                  ? 'bg-orange-500/10 text-orange-400 border border-orange-500/50' 
                  : 'bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700 hover:text-white'
              }`}
            >
              {connections.fitbit ? 'Connected' : 'Connect'}
            </button>
          </div>

           {/* Oura Ring */}
           <div className={`bg-neon-card border rounded-xl p-4 flex items-center justify-between group transition-all ${connections.oura ? 'border-white/30' : 'border-white/5 hover:border-white/20'}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center">
                <Circle size={20} className={connections.oura ? "text-white" : "text-gray-500"} />
              </div>
              <div>
                <p className={`font-bold text-sm ${connections.oura ? 'text-white' : 'text-gray-400'}`}>Oura Ring</p>
                <p className="text-xs font-mono flex items-center gap-1">
                   {connections.oura ? <span className="text-white">● Active Sync</span> : <span className="text-gray-600">Not linked</span>}
                </p>
              </div>
            </div>
            <button 
              onClick={() => toggleConnection('oura')}
              disabled={isSyncing}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all uppercase tracking-wide ${
                connections.oura
                  ? 'bg-white/10 text-white border border-white/50' 
                  : 'bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700 hover:text-white'
              }`}
            >
              {connections.oura ? 'Connected' : 'Connect'}
            </button>
          </div>
        </div>

        {/* Data Types */}
        <div className="mb-8">
           <h2 className="text-sm font-mono text-neon-cyan uppercase tracking-wider mb-4">Synced Data Types</h2>
           <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
             {[
               { icon: Heart, label: 'Heart Rate', active: true },
               { icon: Flame, label: 'Calories', active: true },
               { icon: Footprints, label: 'Steps', active: true },
               { icon: Moon, label: 'Sleep', active: true },
               { icon: Brain, label: 'Stress', active: true } 
             ].map((item, idx) => (
               <div key={idx} className={`flex flex-col items-center justify-center p-3 rounded-xl border ${item.active ? 'bg-neon-card border-neon-cyan/30' : 'bg-gray-900 border-white/5 opacity-50'}`}>
                 <item.icon size={20} className={`mb-2 ${item.active ? 'text-neon-cyan' : 'text-gray-500'}`} />
                 <span className="text-[10px] text-center leading-tight">{item.label}</span>
               </div>
             ))}
           </div>
        </div>

        {/* Privacy Footer */}
        <div className="bg-gray-900/50 p-4 rounded-xl border border-white/5 flex gap-3 items-start">
           <LinkIcon size={16} className="text-neon-purple mt-1 shrink-0" />
           <p className="text-xs text-gray-400 leading-relaxed">
             <span className="text-white font-bold">Privacy First:</span> NutriSync only reads health data (including Body Comp & HRV) to adjust your TDEE and daily goals. We do not sell your personal health biometrics to third parties.
           </p>
        </div>

      </div>
    </div>
  );
};