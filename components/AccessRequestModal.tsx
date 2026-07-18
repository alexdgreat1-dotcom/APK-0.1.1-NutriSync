
import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Fingerprint, 
  Lock, 
  Camera, 
  Mic, 
  Loader2, 
  ChevronRight 
} from 'lucide-react';

interface AccessRequestModalProps {
  onConfirm: () => void;
  onDecline: () => void;
}

const PermissionItem = ({ 
  icon: Icon, 
  title, 
  description, 
  checked, 
  onToggle 
}: { 
  icon: any, 
  title: string, 
  description: string, 
  checked: boolean, 
  onToggle: () => void 
}) => (
  <div className="w-full py-5 border-b border-white/5 last:border-0 group">
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center gap-4">
        <div className={`p-2.5 rounded-xl transition-all duration-300 ${checked ? 'bg-neonGreen/10 text-neonGreen shadow-[0_0_15px_rgba(0,255,153,0.1)]' : 'bg-white/5 text-gray-600'}`}>
          <Icon size={22} strokeWidth={1.5} />
        </div>
        <span className="text-xs font-futuristic text-white tracking-[0.15em] uppercase">
          {title}
        </span>
      </div>
      {/* iOS Style Switch */}
      <button 
        onClick={onToggle}
        className={`w-12 h-6 rounded-full p-1 transition-all duration-500 relative border ${
          checked ? 'bg-neonGreen/20 border-neonGreen/40' : 'bg-white/5 border-white/10'
        }`}
      >
        <div className={`w-4 h-4 rounded-full transition-all duration-500 ease-out shadow-lg ${
          checked ? 'translate-x-6 bg-neonGreen shadow-[0_0_10px_#00FF99]' : 'translate-x-0 bg-gray-600'
        }`} />
      </button>
    </div>
    <p className="text-[10px] font-mono text-gray-500 uppercase tracking-tight pl-[52px] leading-relaxed group-hover:text-gray-400 transition-colors">
      {description}
    </p>
  </div>
);

export const AccessRequestModal: React.FC<AccessRequestModalProps> = ({ onConfirm, onDecline }) => {
  const [isApplying, setIsApplying] = useState(false);
  const [permissions, setPermissions] = useState({
    biometrics: true,
    camera: true,
    microphone: false
  });

  const handleApply = () => {
    setIsApplying(true);
    // Simulation of system permission sync
    setTimeout(() => {
      setIsApplying(false);
      onConfirm();
    }, 1500);
  };

  const togglePermission = (key: keyof typeof permissions) => {
    setPermissions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-2xl animate-fade-in">
      <div className="max-w-sm w-full glass-panel-cyan border border-neonGreen/20 shadow-[0_0_60px_rgba(0,255,153,0.15)] relative overflow-hidden flex flex-col items-center">
        
        {/* MINIMALIST PROGRESS INDICATOR */}
        <div className="w-full pt-8 px-8 mb-8">
          <div className="flex justify-between items-end mb-3">
            <span className="text-[9px] font-mono font-black text-neonGreen tracking-[0.4em] uppercase">
              STEP 3 OF 3: FINAL SETUP
            </span>
            <span className="text-[8px] font-mono text-white/20 tracking-widest">ENCRYPTION ACTIVE</span>
          </div>
          <div className="w-full h-[1px] bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-neonGreen shadow-[0_0_10px_#00FF99] w-[100%] transition-all duration-1000"></div>
          </div>
        </div>

        <div className="px-8 w-full flex flex-col items-center">
          <div className="relative mb-8">
            <div className="absolute inset-0 bg-neonGreen/10 blur-2xl rounded-full animate-pulse"></div>
            <div className="relative w-16 h-16 rounded-full border border-neonGreen/30 flex items-center justify-center bg-black/40 shadow-inner">
              <ShieldCheck size={32} className="text-neonGreen" />
            </div>
          </div>

          <h2 className="text-sm font-futuristic text-white tracking-[0.3em] uppercase mb-10 text-center">
            Access <span className="text-neonGreen">Protocol</span>
          </h2>

          {/* PERMISSIONS LIST */}
          <div className="w-full space-y-1 mb-10">
            <PermissionItem 
              icon={Fingerprint}
              title="Biometrics"
              description="Secure link to device hardware for encrypted login."
              checked={permissions.biometrics}
              onToggle={() => togglePermission('biometrics')}
            />
            <PermissionItem 
              icon={Camera}
              title="Camera"
              description="Scan barcodes to log your nutrition instantly."
              checked={permissions.camera}
              onToggle={() => togglePermission('camera')}
            />
            <PermissionItem 
              icon={Mic}
              title="Microphone"
              description="Log your meals hands-free using your voice."
              checked={permissions.microphone}
              onToggle={() => togglePermission('microphone')}
            />
          </div>

          {/* PRIVACY NOTE FOOTER */}
          <div className="w-full flex items-start gap-3 p-4 bg-white/5 border border-white/5 rounded-2xl mb-8">
            <Lock size={14} className="text-neonGreen/40 mt-0.5 shrink-0" />
            <p className="text-[9px] font-mono text-gray-500 uppercase tracking-tight leading-tight">
              Your data is <span className="text-white font-bold">encrypted</span>. We never share your private information.
            </p>
          </div>

          {/* ACTION BUTTON */}
          <div className="w-full space-y-4 pb-10">
            <button 
              onClick={handleApply}
              disabled={isApplying}
              className="login-btn !bg-neonGreen !text-black flex items-center justify-center gap-3 group shadow-neon-green h-14 disabled:opacity-50 transition-all active:scale-95"
            >
              {isApplying ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  <span className="animate-pulse tracking-[0.2em] font-black text-xs">SYNCHRONIZING</span>
                </>
              ) : (
                <>
                  <span className="tracking-[0.2em] font-black text-xs">APPLY & FINALIZE</span>
                  <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
            
            {!isApplying && (
              <button 
                onClick={onDecline}
                className="w-full text-[9px] font-mono text-gray-600 hover:text-white transition-colors uppercase tracking-[0.4em] font-bold"
              >
                Configure later in settings
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
