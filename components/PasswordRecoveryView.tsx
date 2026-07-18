import React, { useState } from 'react';
import { Mail, Shield, ChevronRight, ArrowLeft, Key, Lock, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PasswordRecoveryViewProps {
  onBack: () => void;
}

type RecoveryStep = 'email' | 'code' | 'reset' | 'success';

export const PasswordRecoveryView: React.FC<PasswordRecoveryViewProps> = ({ onBack }) => {
  const [step, setStep] = useState<RecoveryStep>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSendCode = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setStep('code');
    }, 1500);
  };

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) return;
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setStep('reset');
    }, 1200);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) return;
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setStep('success');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-center p-4 z-[60] overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-5 pointer-events-none" 
           style={{backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(0,243,255,0.1) 1px, transparent 0)', backgroundSize: '24px 24px'}}>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md glass-panel-cyan p-8 relative border-neonBlue/20"
      >
        <header className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Shield size={20} className="text-neonBlue shadow-[0_0_10px_rgba(0,243,255,0.5)]" />
            <h2 className="text-xl font-futuristic text-white tracking-[0.3em] uppercase">
              RECOVERY_PROTOCOL
            </h2>
          </div>
          <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-neonBlue/30 to-transparent" />
        </header>

        <AnimatePresence mode="wait">
          {step === 'email' && (
            <motion.form 
              key="email"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              onSubmit={handleSendCode} 
              className="space-y-6"
            >
              <div className="space-y-1">
                <label className="text-[9px] font-mono text-white/30 uppercase tracking-widest ml-1">Identity_Email</label>
                <div className="cyber-input-group !rounded-xl flex items-center h-12 border border-neonBlue/20 focus-within:border-neonBlue/50 transition-all bg-black/40">
                  <Mail size={16} className="text-neonBlue mr-2" />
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
              <button 
                type="submit"
                disabled={isProcessing}
                className="w-full py-4 rounded-xl bg-neonBlue text-black font-futuristic font-black uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(0,243,255,0.3)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
              >
                {isProcessing ? 'PROCESSING...' : 'SEND_RECOVERY_CODE'} <ChevronRight size={18} />
              </button>
            </motion.form>
          )}

          {step === 'code' && (
            <motion.form 
              key="code"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              onSubmit={handleVerifyCode} 
              className="space-y-6"
            >
              <div className="space-y-1 text-center">
                <p className="text-[10px] font-mono text-white/60 uppercase tracking-widest mb-4">
                  Enter the 6-digit sequence sent to your terminal
                </p>
                <div className="cyber-input-group !rounded-xl flex items-center h-14 border border-neonBlue/20 focus-within:border-neonBlue/50 transition-all bg-black/40">
                  <Key size={18} className="text-neonBlue mr-3" />
                  <input 
                    type="text" 
                    maxLength={6}
                    value={code} 
                    onChange={e => setCode(e.target.value.replace(/\D/g, ''))} 
                    className="cyber-input-field !py-0 text-2xl text-white font-mono bg-transparent outline-none w-full tracking-[0.5em] text-center" 
                    placeholder="000000" 
                    required
                  />
                </div>
              </div>
              <button 
                type="submit"
                disabled={isProcessing || code.length !== 6}
                className="w-full py-4 rounded-xl bg-neonBlue text-black font-futuristic font-black uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(0,243,255,0.3)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:grayscale"
              >
                {isProcessing ? 'VERIFYING...' : 'VALIDATE_CODE'} <ChevronRight size={18} />
              </button>
            </motion.form>
          )}

          {step === 'reset' && (
            <motion.form 
              key="reset"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              onSubmit={handleResetPassword} 
              className="space-y-6"
            >
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-white/30 uppercase tracking-widest ml-1">New_Access_Key</label>
                  <div className="cyber-input-group !rounded-xl flex items-center h-12 border border-neonBlue/20 focus-within:border-neonBlue/50 transition-all bg-black/40">
                    <Lock size={16} className="text-neonBlue mr-2" />
                    <input 
                      type="password" 
                      value={newPassword} 
                      onChange={e => setNewPassword(e.target.value)} 
                      className="cyber-input-field !py-0 text-sm text-white font-mono bg-transparent outline-none w-full" 
                      placeholder="NEW_PASSWORD" 
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-white/30 uppercase tracking-widest ml-1">Confirm_Key</label>
                  <div className="cyber-input-group !rounded-xl flex items-center h-12 border border-neonBlue/20 focus-within:border-neonBlue/50 transition-all bg-black/40">
                    <Lock size={16} className="text-neonBlue mr-2" />
                    <input 
                      type="password" 
                      value={confirmPassword} 
                      onChange={e => setConfirmPassword(e.target.value)} 
                      className="cyber-input-field !py-0 text-sm text-white font-mono bg-transparent outline-none w-full" 
                      placeholder="CONFIRM_PASSWORD" 
                      required
                    />
                  </div>
                </div>
              </div>
              <button 
                type="submit"
                disabled={isProcessing || !newPassword || newPassword !== confirmPassword}
                className="w-full py-4 rounded-xl bg-neonBlue text-black font-futuristic font-black uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(0,243,255,0.3)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isProcessing ? 'UPDATING...' : 'OVERWRITE_KEY'} <ChevronRight size={18} />
              </button>
            </motion.form>
          )}

          {step === 'success' && (
            <motion.div 
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-6"
            >
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-neonGreen/10 border border-neonGreen/30 flex items-center justify-center text-neonGreen shadow-[0_0_20px_rgba(0,255,153,0.2)]">
                  <CheckCircle size={32} />
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-neonGreen font-mono text-xs font-bold tracking-widest uppercase">
                  [SYSTEM_UPDATE]: PASSWORD_RESET_SUCCESSFUL
                </p>
                <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest">
                  Your neural access key has been updated.
                </p>
              </div>
              <button 
                onClick={onBack}
                className="w-full py-4 rounded-xl border border-neonGreen/30 text-neonGreen font-futuristic font-black uppercase tracking-[0.2em] hover:bg-neonGreen/10 transition-all"
              >
                RETURN_TO_LOGIN
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {step !== 'success' && (
          <footer className="mt-8 text-center">
            <button 
              onClick={onBack}
              className="flex items-center justify-center gap-2 mx-auto text-[10px] font-mono text-white/40 hover:text-neonBlue transition-colors uppercase tracking-widest"
            >
              <ArrowLeft size={12} /> BACK_TO_LOGIN
            </button>
          </footer>
        )}
      </motion.div>
    </div>
  );
};
