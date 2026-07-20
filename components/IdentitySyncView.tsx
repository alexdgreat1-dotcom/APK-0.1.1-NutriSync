import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Mail, Lock, Eye, EyeOff, ChevronRight, ShieldCheck, CheckCircle2, Circle, Info, AlertTriangle } from 'lucide-react';
import type { AuthError } from '@supabase/supabase-js';
import { l10n } from '../services/localizationService';
import { LocalAuthentication } from '../services/biometricService';
import { supabase } from '../services/supabaseClient';

interface IdentitySyncViewProps {
  regData: any;
  setRegData: (data: any) => void;
  onBack: () => void;
  onComplete: () => void;
  onEmailConfirmationRequired: () => void;
  onAccountAlreadyExists: (email: string) => void;
}

// Supabase reports "this email is already registered" in two different shapes depending on
// GoTrue version/config: either an explicit error (older/self-hosted setups), or — for a
// *confirmed* existing user — a 200 response with a real user object but an empty
// `identities` array and no session, specifically to avoid leaking which emails are
// registered (see Supabase's signUp docs on email enumeration protection).
const isAlreadyRegisteredError = (error: AuthError | null): boolean => {
  if (!error) return false;
  const code = (error as { code?: string }).code;
  if (code === 'user_already_exists' || code === 'email_exists') return true;
  return /already registered|already exists/i.test(error.message);
};

const PasswordRequirement = ({ met, text }: { met: boolean, text: string }) => (
  <div className={`flex items-center gap-2 transition-all duration-300 ${met ? 'text-neonGreen' : 'text-white/20'}`}>
    {met ? <CheckCircle2 size={10} className="shrink-0" /> : <Circle size={10} className="shrink-0" />}
    <span className="text-[8px] font-mono uppercase tracking-tighter">{text}</span>
  </div>
);

export const IdentitySyncView: React.FC<IdentitySyncViewProps> = ({
  regData,
  setRegData,
  onBack,
  onComplete,
  onEmailConfirmationRequired,
  onAccountAlreadyExists,
}) => {
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPassFocused, setIsPassFocused] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showBioPrivacyInfo, setShowBioPrivacyInfo] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authFailed, setAuthFailed] = useState(false);
  const [hardwareError, setHardwareError] = useState(false);
  const [regError, setRegError] = useState('');
  const [pendingConfirmation, setPendingConfirmation] = useState(false);
  const [accountExists, setAccountExists] = useState(false);

  const passValidation = useMemo(() => ({
    length: regData.createKey.length >= 8,
    mixed: /[a-z]/.test(regData.createKey) && /[A-Z]/.test(regData.createKey),
    number: /[0-9]/.test(regData.createKey),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(regData.createKey),
  }), [regData.createKey]);

  const securityScore = useMemo(() => {
    return Object.values(passValidation).filter(Boolean).length;
  }, [passValidation]);

  const securityLevel = useMemo(() => {
    if (securityScore <= 1) return { label: 'LOW', color: 'bg-neonRed', text: 'text-neonRed' };
    if (securityScore <= 3) return { label: 'MEDIUM', color: 'bg-yellow-400', text: 'text-yellow-400' };
    return { label: 'HIGH', color: 'bg-neonGreen', text: 'text-neonGreen' };
  }, [securityScore]);

  const isPassValid = securityScore === 4;
  const isMatch = regData.confirmKey === regData.createKey && regData.confirmKey !== '';
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regData.email);
  const isNameValid = regData.fullName.trim().length > 2;

  const canActivate = isNameValid && isValidEmail && isPassValid && isMatch;

  const handleBioToggle = async () => {
    if (regData.bioSync) {
      setRegData({ ...regData, bioSync: false });
      return;
    }

    setHardwareError(false);
    setAuthFailed(false);

    // 1. Verificamos si el hardware es compatible
    const compatible = await LocalAuthentication.hasHardwareAsync();
    if (!compatible) {
      setHardwareError(true);
      return;
    }

    setIsAuthenticating(true);
    
    try {
      // 2. Disparamos la autenticación
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'BIO_SYNC_PROTOCOL: AUTHENTICATING...',
        fallbackLabel: 'Enter Password',
      });
      
      // 3. Manejo de resultados
      if (result.success) {
        setRegData({ ...regData, bioSync: true });
      } else {
        setRegData({ ...regData, bioSync: false });
        setAuthFailed(true);
        // Resetear a Standby después de 3 segundos
        setTimeout(() => setAuthFailed(false), 3000);
      }
    } catch (error) {
      setAuthFailed(true);
      setTimeout(() => setAuthFailed(false), 3000);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleFinalize = async () => {
    setIsSyncing(true);
    setRegError('');

    try {
      const { data, error } = await supabase.auth.signUp({
        email: regData.email,
        password: regData.createKey,
        options: { data: { full_name: regData.fullName } },
      });

      if (error) {
        if (isAlreadyRegisteredError(error)) {
          setIsSyncing(false);
          setAccountExists(true);
          setTimeout(() => onAccountAlreadyExists(regData.email), 2500);
          return;
        }
        setIsSyncing(false);
        setRegError(error.message);
        return;
      }

      // No explicit error, but a confirmed account with this email already exists — Supabase's
      // email-enumeration protection returns a 200 with a real user object but zero identities
      // instead of an error. Treat that identically to the explicit-error case above.
      if (data.user && data.user.identities && data.user.identities.length === 0) {
        setIsSyncing(false);
        setAccountExists(true);
        setTimeout(() => onAccountAlreadyExists(regData.email), 2500);
        return;
      }

      if (!data.session) {
        // Email confirmation is required on this project — signUp did not return a session,
        // so there's nothing to persist biometrics/calibration against. Stop here instead of
        // silently advancing into onboarding with no active session.
        setIsSyncing(false);
        setPendingConfirmation(true);
        return;
      }

      setTimeout(() => {
        onComplete();
      }, 2000);
    } catch {
      setIsSyncing(false);
      setRegError('NETWORK_UNREACHABLE');
    }
  };

  if (accountExists) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center p-4 z-50 overflow-hidden">
        <div className="flex flex-col items-center gap-6 text-center max-w-xs">
          <AlertTriangle size={64} className="text-neonRed" />
          <div className="space-y-2">
            <h2 className="text-xl font-mono text-neonRed font-black tracking-tighter uppercase">
              ACCOUNT_ALREADY_EXISTS
            </h2>
            <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest leading-relaxed">
              Ya existe una cuenta con {regData.email}. Redirigiendo al login...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (pendingConfirmation) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center p-4 z-50 overflow-hidden">
        <div className="flex flex-col items-center gap-6 text-center max-w-xs">
          <Mail size={64} className="text-surgicalBlue" />
          <div className="space-y-2">
            <h2 className="text-xl font-mono text-surgicalBlue font-black tracking-tighter uppercase">
              CONFIRM_EMAIL_REQUIRED
            </h2>
            <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest leading-relaxed">
              Revisa {regData.email} y confirma tu cuenta desde el enlace que te enviamos. Luego inicia sesión para continuar.
            </p>
          </div>
          <button
            onClick={onEmailConfirmationRequired}
            className="mt-2 px-6 py-3 rounded-xl border border-surgicalBlue/30 text-surgicalBlue text-[10px] font-mono uppercase tracking-widest hover:bg-surgicalBlue/10 transition-colors"
          >
            {l10n.t('back_to_terminal')}
          </button>
        </div>
      </div>
    );
  }

  if (isSyncing) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center p-4 z-50 overflow-hidden">
        <div className="flex flex-col items-center gap-6 animate-pulse">
          <ShieldCheck size={64} className="text-neonGreen" />
          <div className="text-center space-y-2">
            <h2 className="text-xl font-mono text-neonGreen font-black tracking-tighter uppercase">
              {l10n.t('sync_complete')}
            </h2>
            <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest">
              ENCRYPTING_BIOMETRIC_HANDSHAKE...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-cyber-engineered flex flex-col items-center justify-center p-4 z-50 overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-5 pointer-events-none" 
           style={{backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.1) 1px, transparent 0)', backgroundSize: '24px 24px'}}>
      </div>

      <div className="w-full max-w-md h-full max-h-[700px] flex flex-col glass-panel-cyan p-6 relative border-surgicalBlue/20 overflow-y-auto no-scrollbar">
        
        <header className="flex flex-col items-center mb-6">
          <div className="flex items-center gap-2 mb-1">
            <User size={16} className="text-surgicalBlue shadow-[0_0_10px_rgba(0,229,255,0.5)]" />
            <h2 className="text-lg font-futuristic text-white tracking-[0.3em] uppercase">
              IDENTITY_SYNC_PROTOCOL
            </h2>
          </div>
          <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-surgicalBlue/30 to-transparent" />
        </header>

        <div className="space-y-6 flex-1">
          {/* IDENTITY SECTION */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-1 h-3 bg-surgicalBlue shadow-[0_0_5px_rgba(0,229,255,0.5)]" />
              <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Identity_Parameters</span>
            </div>
            
            <div className="space-y-1">
              <label className="text-[9px] font-mono text-white/30 uppercase tracking-widest ml-1">{l10n.t('full_name')}</label>
              <div className={`cyber-input-group !rounded-xl flex items-center h-12 border transition-all ${isNameValid ? 'border-neonGreen/30 shadow-[0_0_10px_rgba(0,255,153,0.05)]' : 'border-white/5'} focus-within:border-surgicalBlue/50 focus-within:shadow-[0_0_15px_rgba(0,229,255,0.1)]`}>
                <User size={16} className="text-surgicalBlue mr-2" />
                <input 
                  type="text" 
                  value={regData.fullName} 
                  onChange={e => setRegData({...regData, fullName: e.target.value})} 
                  className="cyber-input-field !py-0 text-sm text-white font-mono" 
                  placeholder="ALEXANDER_SYNC" 
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[9px] font-mono text-white/30 uppercase tracking-widest ml-1">{l10n.t('email_address')}</label>
                {regData.email && !isValidEmail && (
                  <span className="text-[8px] font-mono text-neonRed uppercase">{l10n.t('invalid_email')}</span>
                )}
              </div>
              <div className={`cyber-input-group !rounded-xl flex items-center h-12 border transition-all ${regData.email ? (isValidEmail ? 'border-neonGreen/30 shadow-[0_0_10px_rgba(0,255,153,0.05)]' : 'border-neonRed/30 shadow-[0_0_10px_rgba(255,49,49,0.05)]') : 'border-white/5'} focus-within:border-surgicalBlue/50 focus-within:shadow-[0_0_15px_rgba(0,229,255,0.1)]`}>
                <Mail size={16} className="text-surgicalBlue mr-2" />
                <input 
                  type="email" 
                  value={regData.email} 
                  onChange={e => setRegData({...regData, email: e.target.value})} 
                  className="cyber-input-field !py-0 text-sm text-white font-mono" 
                  placeholder="USER@BIO.NET" 
                />
              </div>
            </div>
          </section>

          {/* SECURITY SECTION */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-1 h-3 bg-surgicalBlue shadow-[0_0_5px_rgba(0,229,255,0.5)]" />
              <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Security_Protocol</span>
            </div>

            <div className="space-y-1 relative">
              <div className="flex justify-between items-center">
                <label className="text-[9px] font-mono text-white/30 uppercase tracking-widest ml-1">{l10n.t('password')}</label>
              </div>
              <div className={`cyber-input-group !rounded-xl flex items-center h-12 border transition-all ${regData.createKey ? (isPassValid ? 'border-neonGreen/30 shadow-[0_0_10px_rgba(0,255,153,0.05)]' : 'border-neonRed/30') : 'border-white/5'} focus-within:border-surgicalBlue/50 focus-within:shadow-[0_0_15px_rgba(0,229,255,0.1)]`}>
                <Lock size={16} className="text-surgicalBlue mr-2" />
                <input 
                  type={showPass ? "text" : "password"} 
                  value={regData.createKey} 
                  onFocus={() => setIsPassFocused(true)}
                  onBlur={() => setIsPassFocused(false)}
                  onChange={e => setRegData({...regData, createKey: e.target.value})} 
                  className="cyber-input-field !py-0 text-sm text-white font-mono" 
                  placeholder="●●●●●●●●" 
                />
                <button onClick={() => setShowPass(!showPass)} className="text-white/20 hover:text-surgicalBlue p-1">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* Security Bar */}
              {regData.createKey.length > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[7px] font-mono text-white/20 uppercase">Security_Level</span>
                    <span className={`text-[7px] font-mono font-bold uppercase ${securityLevel.text}`}>{securityLevel.label}</span>
                  </div>
                  <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${securityLevel.color}`}
                      style={{ width: `${(securityScore / 4) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Security Standard Panel - Conditional Visibility with Smooth Transition */}
              <AnimatePresence>
                {isPassFocused && !isPassValid && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0, marginTop: 0 }}
                    animate={{ height: 'auto', opacity: 1, marginTop: 12 }}
                    exit={{ height: 0, opacity: 0, marginTop: 0 }}
                    transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="bg-black/90 backdrop-blur-xl border border-surgicalBlue/20 p-3 rounded-xl space-y-2 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
                      <p className="text-[8px] font-mono text-surgicalBlue uppercase tracking-widest border-b border-white/5 pb-1">Security_Standard</p>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                        <PasswordRequirement met={passValidation.length} text={l10n.t('min_8_chars')} />
                        <PasswordRequirement met={passValidation.mixed} text={l10n.t('mixed_case')} />
                        <PasswordRequirement met={passValidation.number} text={l10n.t('include_numbers')} />
                        <PasswordRequirement met={passValidation.special} text={l10n.t('symbols')} />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[9px] font-mono text-white/30 uppercase tracking-widest ml-1">{l10n.t('confirm_password')}</label>
                {regData.confirmKey && !isMatch && (
                  <span className="text-[8px] font-mono text-neonRed uppercase">{l10n.t('passwords_mismatch')}</span>
                )}
              </div>
              <div className={`cyber-input-group !rounded-xl flex items-center h-12 border transition-all ${regData.confirmKey ? (isMatch ? 'border-neonGreen/30 shadow-[0_0_10px_rgba(0,255,153,0.05)]' : 'border-neonRed/30') : 'border-white/5'} focus-within:border-surgicalBlue/50 focus-within:shadow-[0_0_15px_rgba(0,229,255,0.1)]`}>
                <Lock size={16} className="text-surgicalBlue mr-2" />
                <input 
                  type={showConfirm ? "text" : "password"} 
                  value={regData.confirmKey} 
                  onChange={e => setRegData({...regData, confirmKey: e.target.value})} 
                  className="cyber-input-field !py-0 text-sm text-white font-mono" 
                  placeholder="●●●●●●●●" 
                />
                <button onClick={() => setShowConfirm(!showConfirm)} className="text-white/20 hover:text-surgicalBlue p-1">
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* BIOMETRIC TOGGLE */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-col p-4 rounded-2xl border border-neonBlue/20 bg-neonBlue/5 relative">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-white font-bold uppercase tracking-widest">BIO_SYNC_PROTOCOL</span>
                      <button 
                        onClick={() => setShowBioPrivacyInfo(!showBioPrivacyInfo)}
                        className="text-[10px] font-mono text-[#666666] hover:text-surgicalBlue transition-colors"
                      >
                        [i]
                      </button>
                    </div>
                    <p className="text-[8px] font-mono text-white/40 uppercase tracking-tighter">
                      {isAuthenticating ? '[SYSTEM_INFO]: AUTHENTICATING...' : 
                       hardwareError ? '[SYSTEM_INFO]: HARDWARE_NOT_SUPPORTED' :
                       authFailed ? '[SYSTEM_INFO]: AUTH_FAILED_RETRY_REQUIRED' :
                       regData.bioSync ? '[SYSTEM_INFO]: BIOMETRIC_LINK_ESTABLISHED' : '[SYSTEM_INFO]: BIOMETRIC_MODULE_STANDBY'}
                    </p>
                  </div>
                  <button 
                    type="button"
                    disabled={isAuthenticating}
                    onClick={handleBioToggle}
                    className={`w-12 h-6 rounded-full p-1 transition-all duration-200 ${regData.bioSync ? 'bg-surgicalBlue shadow-[0_0_15px_rgba(0,229,255,0.6)]' : 'bg-white/10'} ${isAuthenticating ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white transition-all duration-200 ${regData.bioSync ? 'translate-x-6' : 'translate-x-0'}`} />
                  </button>
                </div>

                {/* Floating Tooltip/Modal */}
                <AnimatePresence>
                  {showBioPrivacyInfo && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 10 }}
                      className="absolute bottom-full left-0 right-0 mb-2 z-30 bg-[#050505] border border-surgicalBlue p-3 rounded-xl shadow-[0_0_30px_rgba(0,229,255,0.2)]"
                    >
                      <p className="text-[7px] font-mono text-white/80 leading-relaxed">
                        [PROTOCOL_ENCRYPTION_OVERVIEW]: All biometric validation is handled by the local hardware keystore. NutriSync does not store or transmit biometric data.
                      </p>
                      <div className="mt-2 flex justify-end">
                        <button 
                          onClick={() => setShowBioPrivacyInfo(false)}
                          className="text-[7px] font-mono text-surgicalBlue uppercase tracking-widest border border-surgicalBlue/30 px-2 py-1 rounded hover:bg-surgicalBlue/10"
                        >
                          [CLOSE_OVERVIEW]
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </section>
        </div>

        {/* Footer Actions */}
        <footer className="mt-8 space-y-4">
          {regError && (
            <p className="text-[10px] font-mono text-neonRed font-bold uppercase tracking-widest text-center">
              [ERROR]: {regError}
            </p>
          )}
          <button
            onClick={handleFinalize}
            disabled={!canActivate}
            className={`w-full py-5 rounded-2xl font-futuristic font-black uppercase tracking-[0.4em] transition-all duration-500 flex items-center justify-center gap-3 ${
              canActivate 
                ? 'bg-surgicalBlue text-black shadow-[0_0_30px_rgba(0,229,255,0.4)] hover:brightness-110' 
                : 'bg-white/5 text-white/10 grayscale'
            }`}
          >
            ACTIVATE_PROFILE <ChevronRight size={20} />
          </button>
          
          <button 
            onClick={onBack}
            className="w-full py-2 text-[9px] font-mono text-white/20 hover:text-white transition-colors uppercase tracking-[0.4em] flex items-center justify-center gap-2"
          >
            {l10n.t('back_to_terminal')}
          </button>
        </footer>
      </div>
    </div>
  );
};
