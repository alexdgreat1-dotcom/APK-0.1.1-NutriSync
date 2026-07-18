import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { Fingerprint, CheckCircle2, AlertCircle } from 'lucide-react';

import { LocalAuthentication } from '../services/biometricService';

interface BiometricBottomSheetProps {
  onSuccess: () => void;
  onCancel: () => void;
}

type AuthState = 'SCANNING' | 'SUCCESS' | 'ERROR';

export const BiometricBottomSheet: React.FC<BiometricBottomSheetProps> = ({ onSuccess, onCancel }) => {
  const [state, setState] = useState<AuthState>('SCANNING');

  const [retryTrigger, setRetryTrigger] = useState(0);

  const handleBiometricAuth = useCallback(async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        console.error("Dispositivo no compatible");
        onCancel();
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'AUTHENTICATING_USER...',
        fallbackLabel: 'Enter Password',
      });

      if (result.success) {
        setState('SUCCESS');
        console.log("ACCESS_GRANTED");
        setTimeout(onSuccess, 1000);
      } else {
        setState('ERROR');
        setTimeout(() => {
          setState('SCANNING');
          setRetryTrigger(prev => prev + 1); // Trigger retry via state
        }, 2000);
      }
    } catch (error) {
      console.error("Biometric Auth Error:", error);
      setState('ERROR');
    }
  }, [onSuccess, onCancel]);

  useEffect(() => {
    let isMounted = true;
    const runAuth = async () => {
      if (isMounted) {
        await handleBiometricAuth();
      }
    };
    runAuth();
    return () => { isMounted = false; };
  }, [handleBiometricAuth, retryTrigger]);

  const getStatusText = () => {
    switch (state) {
      case 'SCANNING': return '[AWAITING_BIO_SIGNAL...]';
      case 'SUCCESS': return '[IDENTITY_VERIFIED]';
      case 'ERROR': return '[ERROR: MATCH_NOT_FOUND]';
    }
  };

  const getIconColor = () => {
    switch (state) {
      case 'SCANNING': return 'text-neonBlue';
      case 'SUCCESS': return 'text-neonGreen';
      case 'ERROR': return 'text-red-600';
    }
  };

  const getBorderColor = () => {
    switch (state) {
      case 'SCANNING': return 'border-neonBlue/50';
      case 'SUCCESS': return 'border-neonGreen';
      case 'ERROR': return 'border-red-600';
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onCancel}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      {/* Sheet */}
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className={`relative w-full max-w-md bg-black/90 border-t-2 ${getBorderColor()} rounded-t-[32px] p-8 pb-12 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] transition-colors duration-300`}
      >
        {/* Handle */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1 bg-white/10 rounded-full" />

        <div className="flex flex-col items-center gap-8 mt-4">
          <header className="text-center">
            <h3 className="text-[10px] font-mono text-white/40 uppercase tracking-[0.3em] mb-2">
              Biometric_Handshake
            </h3>
            <div className="h-[1px] w-32 bg-gradient-to-r from-transparent via-white/10 to-transparent mx-auto" />
          </header>

          <div className="relative">
            {/* Outer Ring */}
            <motion.div 
              animate={state === 'SCANNING' ? { scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] } : { scale: 1, opacity: 1 }}
              transition={{ repeat: Infinity, duration: 2 }}
              className={`absolute inset-[-20px] rounded-full border-2 ${getBorderColor()} opacity-20`}
            />
            
            <motion.div
              animate={state === 'ERROR' ? { x: [-5, 5, -5, 5, 0] } : {}}
              transition={{ duration: 0.4 }}
              className={`relative z-10 p-6 rounded-full bg-white/5 border border-white/10 ${state === 'SUCCESS' ? 'shadow-[0_0_30px_rgba(0,255,159,0.3)]' : ''} transition-all duration-300`}
            >
              {state === 'SUCCESS' ? (
                <CheckCircle2 size={64} className="text-neonGreen" />
              ) : state === 'ERROR' ? (
                <AlertCircle size={64} className="text-red-600" />
              ) : (
                <motion.div
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  <Fingerprint size={64} className="text-neonBlue drop-shadow-[0_0_15px_rgba(0,243,255,0.5)]" />
                </motion.div>
              )}
            </motion.div>
          </div>

          <div className="text-center space-y-2">
            <p className={`text-xs font-mono font-bold tracking-widest ${getIconColor()} transition-colors duration-300`}>
              {getStatusText()}
            </p>
            <p className="text-[9px] font-mono text-white/20 uppercase tracking-tighter">
              {state === 'SCANNING' ? 'Touch_Sensor_to_Authenticate' : state === 'SUCCESS' ? 'Access_Granted' : 'Verification_Failed'}
            </p>
          </div>

          <button 
            onClick={onCancel}
            className="mt-4 px-6 py-2 rounded-full border border-white/5 text-[10px] font-mono text-white/40 hover:text-white/60 hover:bg-white/5 transition-all uppercase tracking-widest"
          >
            Cancel_Protocol
          </button>
        </div>
      </motion.div>
    </div>
  );
};
