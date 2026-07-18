
import React, { useEffect, useState } from 'react';
import { Check, Fingerprint, ShieldCheck, ArrowRight } from 'lucide-react';

interface BiometricSuccessViewProps {
  onProceed: () => void;
}

export const BiometricSuccessView: React.FC<BiometricSuccessViewProps> = ({ onProceed }) => {
  const [syncId] = useState(() => {
    // Generate a mock Secure ID hash
    const chars = '0123456789ABCDEF';
    const segment = (len: number) => Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `SYNC_ID: ${segment(2)}${segment(1).toLowerCase()}-${segment(3)}-${segment(1)}`;
  });

  return (
    <div className="fixed inset-0 z-[110] bg-midnight flex items-center justify-center p-6 animate-fade-in">
      <div className="absolute inset-0 bg-cyber-engineered opacity-40"></div>
      
      {/* Decorative scan lines overlay */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-10">
        <div className="w-full h-1 bg-neonGreen animate-[scan_4s_linear_infinite]"></div>
      </div>

      <div className="max-w-sm w-full glass-panel-cyan p-10 border border-neonGreen/40 shadow-[0_0_60px_rgba(0,255,153,0.2)] relative z-10 flex flex-col items-center">
        
        {/* Animated Icon Core */}
        <div className="relative mb-10">
          {/* Pulsing radiating rings */}
          <div className="absolute inset-0 rounded-full border border-neonGreen animate-[ping] opacity-20 duration-1000"></div>
          <div className="absolute -inset-4 rounded-full border border-neonGreen/10 animate-[ping] opacity-10 duration-1500 delay-300"></div>
          
          <div className="relative w-24 h-24 rounded-full bg-black/60 border-2 border-neonGreen flex items-center justify-center shadow-[0_0_30px_rgba(0,255,153,0.3)]">
            <Fingerprint size={48} strokeWidth={1} className="text-neonGreen/30 absolute opacity-50" />
            <div className="bg-neonGreen rounded-full p-3 shadow-[0_0_20px_#00FF99] animate-bounce-short">
              <Check size={32} strokeWidth={4} className="text-black" />
            </div>
          </div>
        </div>

        {/* Success Content */}
        <div className="text-center space-y-4 mb-10">
          <h2 className="text-xl font-futuristic text-white tracking-[0.2em] uppercase font-black">
            Biometric Link <span className="text-neonGreen">Established</span>
          </h2>
          <div className="w-12 h-1 bg-neonGreen/30 mx-auto rounded-full"></div>
          <p className="text-[11px] font-mono leading-relaxed text-gray-400 uppercase tracking-tight px-2">
            Identity confirmed. Your biometric key has been encrypted and stored in the local <span className="text-neonGreen">secure enclave</span>. 
          </p>
          <p className="text-[11px] font-mono leading-relaxed text-white/50 uppercase tracking-tight">
            You can now login using your fingerprint.
          </p>
        </div>

        {/* Action Button */}
        <button 
          onClick={onProceed}
          className="login-btn !bg-neonGreen !text-black flex items-center justify-center gap-3 group shadow-neon-green py-4 w-full"
        >
          Proceed to Terminal
          <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
        </button>

        {/* Subtle Security Detail */}
        <div className="mt-8 flex flex-col items-center gap-1 opacity-40">
           <span className="text-[9px] font-mono text-gray-500 uppercase tracking-[0.2em]">{syncId}</span>
           <div className="flex items-center gap-1">
             <ShieldCheck size={10} className="text-neonGreen" />
             <span className="text-[8px] font-mono text-gray-600 uppercase">Hardware_Encrypted</span>
           </div>
        </div>

      </div>
      
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes bounce-short {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        .animate-bounce-short {
          animation: bounce-short 2s ease-in-out infinite;
        }
      `}} />
    </div>
  );
};
