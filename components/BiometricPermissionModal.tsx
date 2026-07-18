import React from 'react';
import { ShieldCheck, Fingerprint, Lock, ChevronRight, X } from 'lucide-react';

interface BiometricPermissionModalProps {
  onConfirm: () => void;
  onDecline: () => void;
}

export const BiometricPermissionModal: React.FC<BiometricPermissionModalProps> = ({ onConfirm, onDecline }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="max-w-sm w-full glass-panel-cyan p-8 border border-neonGreen/30 shadow-[0_0_50px_rgba(0,255,153,0.15)] relative overflow-hidden flex flex-col items-center">
        
        {/* Background circuit decoration */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-neonGreen/40 to-transparent"></div>
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-neonGreen/5 rounded-full blur-3xl"></div>

        {/* Header Icon */}
        <div className="relative mb-6">
          <div className="absolute inset-0 bg-neonGreen/20 blur-xl rounded-full"></div>
          <div className="relative w-20 h-20 rounded-full border-2 border-neonGreen/30 flex items-center justify-center bg-black/40">
            <ShieldCheck size={40} className="text-neonGreen absolute -top-1 -right-1 bg-black rounded-full" />
            <Fingerprint size={38} strokeWidth={1.5} className="text-neonGreen animate-pulse" />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-lg font-futuristic text-white tracking-[0.2em] uppercase mb-4 text-center">
          Secure <span className="text-neonGreen">Biometric</span> Link
        </h2>

        {/* Privacy Statement */}
        <div className="space-y-4 mb-8">
          <p className="text-[11px] font-mono leading-relaxed text-gray-400 text-center uppercase tracking-tight">
            NutriSync uses your device's <span className="text-white font-bold">secure enclave</span> to authenticate your identity. 
          </p>
          <p className="text-[11px] font-mono leading-relaxed text-gray-500 text-center uppercase tracking-tight">
            Your biometric data is <span className="text-neonGreen font-bold underline">never stored on our servers</span> and never leaves this device. 
          </p>
          <p className="text-[11px] font-mono leading-relaxed text-white/60 text-center uppercase tracking-tight">
            Do you wish to enable Biometric Login for faster, secure access?
          </p>
        </div>

        {/* Action Buttons */}
        <div className="w-full space-y-4">
          <button 
            onClick={onConfirm}
            className="login-btn !bg-neonGreen !text-black flex items-center justify-center gap-2 group shadow-neon-green"
          >
            Enable Biometrics
            <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>

          <button 
            onClick={onDecline}
            className="w-full py-2 text-[10px] font-mono text-gray-500 hover:text-white transition-colors uppercase tracking-[0.2em] font-bold"
          >
            Not now, use key only
          </button>
        </div>

        {/* Security Badge */}
        <div className="mt-8 flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
          <Lock size={12} className="text-neonGreen/60" />
          <span className="text-[8px] font-mono text-gray-600 uppercase tracking-widest">
            Encryption Level: <span className="text-gray-400">AES-256-GCM</span>
          </span>
        </div>

      </div>
    </div>
  );
};
