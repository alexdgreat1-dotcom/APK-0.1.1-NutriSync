import React, { useState, useEffect } from 'react';
import { Lock, Mail, Eye, EyeOff, ChevronRight, Shield, Fingerprint } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PasswordRecoveryView } from './PasswordRecoveryView';
import { BiometricBottomSheet } from './BiometricBottomSheet';
import { supabase } from '../services/supabaseClient';
import { useLanguage } from '../context/LanguageContext';

interface LoginViewProps {
  onLogin: (email: string) => void;
  onRegister: () => void;
  initialEmail?: string;
  initialNotice?: string;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin, onRegister, initialEmail, initialNotice }) => {
  const { t } = useLanguage();
  const [email, setEmail] = useState(initialEmail ?? '');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showRecovery, setShowRecovery] = useState(false);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('ACCESS_DENIED_IDENT_FAILURE');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [showBiometricSheet, setShowBiometricSheet] = useState(false);
  const [hasStoredSession, setHasStoredSession] = useState(false);

  useEffect(() => {
    supabase.auth.getSession()
      .then(({ data }) => setHasStoredSession(!!data.session))
      .catch(() => setHasStoredSession(false));
  }, []);

  // Arrives already prefilled from IdentitySyncView when signUp detected the email was taken —
  // give the user a moment to read why they landed here before the box auto-clears.
  useEffect(() => {
    if (initialNotice) triggerError(initialNotice, 4000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      triggerError('MISSING_CREDENTIALS');
      return;
    }

    setIsSyncing(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        setIsSyncing(false);
        triggerError(error.message);
        return;
      }

      setIsSuccess(true);
      setTimeout(() => {
        onLogin(email);
      }, 800);
    } catch {
      setIsSyncing(false);
      triggerError('NETWORK_UNREACHABLE');
    }
  };

  const triggerError = (message: string, duration = 2000) => {
    setErrorMessage(message);
    setIsError(true);
    setTimeout(() => setIsError(false), duration);
  };

  const handleBiometric = () => {
    if (!hasStoredSession) {
      triggerError('NO_ACTIVE_SESSION_ON_DEVICE');
      return;
    }
    setShowBiometricSheet(true);
  };

  const onBiometricSuccess = async () => {
    setShowBiometricSheet(false);
    try {
      const { data } = await supabase.auth.getSession();
      setIsSuccess(true);
      setTimeout(() => onLogin(data.session?.user.email || email), 800);
    } catch {
      triggerError('NETWORK_UNREACHABLE');
    }
  };

  if (isSyncing) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center p-4 z-50 overflow-hidden">
        <div className="flex flex-col items-center gap-6 animate-pulse">
          <Shield size={64} className="text-neonGreen" />
          <div className="text-center space-y-2">
            <h2 className="text-xl font-mono text-neonGreen font-black tracking-tighter uppercase">
              {t('authenticating')}
            </h2>
            <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest">
              {t('verifying_neural_signature')}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`fixed inset-0 bg-black flex flex-col items-center justify-center p-4 z-50 overflow-hidden ${isSuccess ? 'animate-success-flash' : ''}`}>
      <AnimatePresence>
        {showRecovery && (
          <PasswordRecoveryView onBack={() => setShowRecovery(false)} />
        )}
        {showBiometricSheet && (
          <BiometricBottomSheet 
            onSuccess={onBiometricSuccess} 
            onCancel={() => setShowBiometricSheet(false)} 
          />
        )}
      </AnimatePresence>

      {/* Background Grid */}
      <div className="absolute inset-0 opacity-5 pointer-events-none" 
           style={{backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.1) 1px, transparent 0)', backgroundSize: '24px 24px'}}>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`w-full max-w-md glass-panel-cyan p-8 relative border-surgicalBlue/20 transition-all duration-300 ${isError ? 'animate-error-flash border-red-500' : ''}`}
      >
        <header className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Shield size={20} className="text-surgicalBlue shadow-[0_0_10px_rgba(0,229,255,0.5)]" />
            <h2 className="text-xl font-futuristic text-white tracking-[0.3em] uppercase">
              {t('access_protocol')}
            </h2>
          </div>
          <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-surgicalBlue/30 to-transparent" />
        </header>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-1">
            <label className="text-[9px] font-mono text-white/30 uppercase tracking-widest ml-1">{t('email_address')}</label>
            <div className="cyber-input-group !rounded-xl flex items-center h-12 border border-white/5 focus-within:border-surgicalBlue/50 transition-all">
              <Mail size={16} className="text-surgicalBlue mr-2" />
              <input 
                type="email" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                className="cyber-input-field !py-0 text-sm text-white font-mono bg-transparent outline-none w-full" 
                placeholder="USER@BIO.NET" 
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-mono text-white/30 uppercase tracking-widest ml-1">{t('access_key')}</label>
            <div className={`cyber-input-group !rounded-xl flex items-center h-12 border transition-all ${isFocused ? 'border-surgicalBlue/50 shadow-[0_0_15px_rgba(0,229,255,0.1)]' : 'border-white/5'}`}>
              <button
                type="button"
                onClick={handleBiometric}
                className="flex items-center justify-center p-2 transition-colors"
                title={t('biometric_login')}
              >
                <AnimatePresence mode="wait">
                  {isFocused ? (
                    <motion.div
                      key="fingerprint"
                      initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                      exit={{ opacity: 0, scale: 0.5, rotate: 45 }}
                      className="text-neonBlue drop-shadow-[0_0_8px_rgba(0,243,255,0.6)]"
                    >
                      <Fingerprint size={18} />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="lock"
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      className="text-gray-500"
                    >
                      <Lock size={16} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>

              <input 
                type={showPass ? "text" : "password"} 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                className="cyber-input-field !py-0 text-sm text-white font-mono bg-transparent outline-none w-full" 
                placeholder="●●●●●●●●" 
                required
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="text-white/20 hover:text-surgicalBlue p-1 mr-2">
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <div className="flex justify-end mt-1">
              <button 
                type="button"
                onClick={() => setShowRecovery(true)}
                className="text-[10px] font-mono text-gray-500 hover:text-neonBlue transition-colors uppercase tracking-widest"
              >
                {t('forgot_password')}
              </button>
            </div>
          </div>

          {isError && (
            <div className="text-center">
              <p className="text-[10px] font-mono text-red-500 font-bold uppercase tracking-widest animate-pulse">
                [ERROR]: {errorMessage}
              </p>
            </div>
          )}

          <button 
            type="submit"
            className="w-full py-5 rounded-2xl bg-surgicalBlue text-black font-futuristic font-black uppercase tracking-[0.4em] shadow-[0_0_30px_rgba(0,229,255,0.4)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-3 mt-4"
          >
            {t('authorize')} <ChevronRight size={20} />
          </button>
        </form>

        <footer className="mt-8 text-center">
          <button
            onClick={onRegister}
            className="w-full py-4 rounded-xl border border-neonGreen/30 text-neonGreen font-mono text-[12px] uppercase tracking-[0.2em] hover:bg-neonGreen/10 animate-glow-pulse active:scale-95 transition-all"
          >
            {t('create_account_link')}
          </button>
        </footer>
      </motion.div>
    </div>
  );
};
