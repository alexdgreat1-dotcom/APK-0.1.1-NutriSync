import React, { useState, useEffect } from 'react';
import { SystemInitializationView } from './components/SystemInitializationView';
import { IdentitySyncView } from './components/IdentitySyncView';
import { BiometricScannerView } from './components/BiometricScannerView';
import { FinalCalibrationView } from './components/FinalCalibrationView';
import BioSynthesisView from './components/BioSynthesisView';
import { DashboardShell } from './components/DashboardShell';
import { LoginView } from './components/LoginView';
import { Gender, ActivityLevel, Goal, UserProfile } from './types';
import { calculateBMR, calculateMacronutrients } from './services/metabolicService';
import { supabase } from './services/supabaseClient';
import { fetchProfile, saveProfile } from './services/profileService';

const DEFAULT_PROFILE: UserProfile = {
  name: '',
  email: '',
  gender: Gender.Male,
  age: 25,
  height: 175,
  weight: 75,
  language: 'en',
  activityLevel: ActivityLevel.ModeratelyActive,
  disciplines: [],
  goal: Goal.Maintain,
  bmr: 1700,
  tdee: 2200,
  dailyCalorieGoal: 2714,
  macros: { protein: 180, carbs: 300, fats: 90 },
  avatarId: 'default',
  units: { weight: 'kg', height: 'cm', liquids: 'L' },
  notifications: {
    push: true,
    email: true,
    mealReminders: true,
    hydrationAlerts: true,
    motivation: true,
    weeklySummary: true,
    quietHoursStart: '22:00',
    quietHoursEnd: '07:00',
  },
  security: { skipBiometricsOnTrusted: false },
};

const App: React.FC = () => {
  // 1. Estado de Navegación Central
  const [currentStage, setCurrentStage] = useState<'bootstrapping' | 'language' | 'auth' | 'identity' | 'biometrics' | 'calibration' | 'synthesis' | 'dashboard'>('bootstrapping');

  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_PROFILE);

  const [regData, setRegData] = useState({
    fullName: '',
    email: '',
    createKey: '',
    confirmKey: ''
  });

  // Set when signUp discovers the email is already registered, so the login screen can open
  // prefilled with it and show a clear notice instead of the user re-typing everything.
  const [loginPrefill, setLoginPrefill] = useState<{ email: string; notice?: string } | null>(null);

  // Consumes the Supabase Auth link the user lands on after clicking "confirm your email"
  // (or a magic link / recovery link). Supabase's email templates can redirect back in three
  // different shapes depending on project config, so all three are handled:
  //   1. ?token_hash=...&type=signup      → supabase.auth.verifyOtp(...)
  //   2. ?code=...                        → supabase.auth.exchangeCodeForSession(...)
  //   3. #access_token=...&refresh_token=... → already auto-consumed by supabase-js
  //      (detectSessionInUrl, on by default) before this effect even runs.
  // Returns true if the URL was an auth link (regardless of success), so the caller can skip
  // the plain "restore an existing session" path below.
  const consumeAuthRedirect = async (): Promise<boolean> => {
    const url = new URL(window.location.href);
    const hashParams = new URLSearchParams(url.hash.startsWith('#') ? url.hash.slice(1) : url.hash);
    const tokenHash = url.searchParams.get('token_hash');
    const otpType = url.searchParams.get('type');
    const code = url.searchParams.get('code');
    const hasImplicitToken = hashParams.has('access_token');
    const clearUrl = () => window.history.replaceState({}, document.title, url.pathname);

    if (!tokenHash && !code && !hasImplicitToken) return false;

    try {
      if (tokenHash && otpType) {
        const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: otpType as any });
        if (error) throw error;
      } else if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) throw error;
      }
      // hasImplicitToken case: nothing to do, supabase-js already set the session.
    } catch (error) {
      console.error('Could not establish session from email confirmation link:', error);
    }
    clearUrl();
    return true;
  };

  // Al montar: si venimos de un link de confirmación/recuperación de Supabase, procesarlo y
  // resolver a dónde ir con la misma lógica que un login normal. Si no, restaurar la sesión
  // existente (recarga de página) y saltar directo al dashboard solo si el onboarding ya
  // terminó — de lo contrario retomarlo en biometría.
  useEffect(() => {
    (async () => {
      const cameFromAuthLink = await consumeAuthRedirect();
      if (cameFromAuthLink) {
        await handleLoginComplete('');
        return;
      }

      supabase.auth.getSession()
        .then(async ({ data }) => {
          const session = data.session;
          if (!session) {
            setCurrentStage('language');
            return;
          }
          const result = await fetchProfile(session.user.id);
          if (result) setUserProfile(result.profile);
          setCurrentStage(result?.isOnboardingComplete ? 'dashboard' : 'biometrics');
        })
        .catch(() => setCurrentStage('language'));
    })();
  }, []);

  // 2. Manejadores de Transición
  const handleLanguageComplete = (lang: string) => {
    console.log(`Language selected: ${lang}`);
    setCurrentStage('auth');
  };

  const handleLoginComplete = async (email: string) => {
    console.log(`User logged in: ${email}`);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        // No session — either an invalid/expired confirmation link, or (for the normal login
        // call site) something odd happened right after sign-in. Either way there's nothing to
        // show a dashboard with; send back to login instead of faking one with default data.
        setCurrentStage('auth');
        return;
      }
      const result = await fetchProfile(user.id);
      if (result) {
        setUserProfile(result.profile);
      } else {
        setUserProfile(prev => ({ ...prev, email: user.email ?? email }));
      }
      // Mirrors the session-restore check above: a login right after confirming an email
      // (never having reached calibration) resumes onboarding instead of entering the
      // dashboard with placeholder bio-data.
      setCurrentStage(result?.isOnboardingComplete ? 'dashboard' : 'biometrics');
    } catch (error) {
      console.error('Could not load profile after login:', error);
      setCurrentStage('auth');
    }
  };

  const handleRegisterClick = () => {
    setCurrentStage('identity');
  };

  const handleIdentityComplete = () => {
    console.log("Identity synced.");
    setUserProfile(prev => ({ ...prev, name: regData.fullName, email: regData.email }));
    setCurrentStage('biometrics');
  };

  const handleBiometricsComplete = (data: {
    gender: Gender;
    age: number;
    height: number;
    weight: number;
    bodyFat?: number;
    goal: Goal;
    activityLevel: ActivityLevel;
  }) => {
    console.log("Biometrics scanned:", data);
    setUserProfile(prev => ({
      ...prev,
      gender: data.gender,
      age: data.age,
      height: data.height,
      weight: data.weight,
      bodyFatPercentage: data.bodyFat,
      goal: data.goal,
      activityLevel: data.activityLevel,
    }));
    setCurrentStage('calibration');
  };

  const handleCalibrationComplete = async (data: {
    activityLevel: ActivityLevel;
    goal: Goal;
    dailySteps: number;
    tdee: number;
    targetCalories: number;
  }) => {
    console.log("Calibration complete:", data);
    const bmr = Math.round(calculateBMR(userProfile.weight, userProfile.height, userProfile.age, userProfile.gender, userProfile.bodyFatPercentage));
    const macros = calculateMacronutrients(data.targetCalories, userProfile.weight, data.goal);
    const updatedProfile: UserProfile = {
      ...userProfile,
      activityLevel: data.activityLevel,
      goal: data.goal,
      bmr,
      tdee: data.tdee,
      dailyCalorieGoal: data.targetCalories,
      macros,
    };
    setUserProfile(updatedProfile);
    setCurrentStage('synthesis');

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        await saveProfile(session.user.id, updatedProfile);
      } else {
        console.warn('No active Supabase session — profile will persist once the user confirms and logs in.');
      }
    } catch (error) {
      console.error('Could not persist profile after calibration:', error);
    }

    // Simulamos la carga de datos del "Sistema"
    setTimeout(() => {
      setCurrentStage('dashboard'); // Finalmente entramos al Dashboard
    }, 3000);
  };

  return (
    <div className="min-h-screen w-full bg-black flex items-center justify-center md:p-6">
      {/* Fondo ambiental — solo visible cuando el marco del dispositivo deja espacio alrededor (tablet/escritorio) */}
      <div className="hidden md:block fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(0,255,157,0.10),transparent_55%)]" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.6) 1px, transparent 0)', backgroundSize: '32px 32px' }}
        />
      </div>

      {/* Marco del dispositivo — en celular ocupa toda la pantalla; en pantallas grandes queda centrado como una app.
          El transform crea un nuevo "containing block", así que todo lo que use position:fixed adentro
          (modales, barra inferior, overlays) respeta este marco en vez de escaparse a la ventana real. */}
      <div
        className="relative w-full h-screen max-w-[480px] md:h-[min(960px,calc(100vh-3rem))] md:rounded-[2.5rem] md:border md:border-white/10 md:shadow-[0_0_80px_rgba(0,255,157,0.12)] overflow-hidden bg-black text-white font-mono selection:bg-neonGreen/30"
        style={{ transform: 'translateZ(0)' }}
      >
      {/* 3. Renderizado Condicional de Interfaces */}

      {currentStage === 'bootstrapping' && (
        <div className="h-screen w-screen flex items-center justify-center">
          <p className="text-xs font-mono text-neonGreen/60 uppercase tracking-[0.3em] animate-pulse">
            SYSTEM_BOOT...
          </p>
        </div>
      )}

      {currentStage === 'language' && (
        <SystemInitializationView onComplete={handleLanguageComplete} />
      )}

      {currentStage === 'auth' && (
        <LoginView
          onLogin={handleLoginComplete}
          onRegister={handleRegisterClick}
          initialEmail={loginPrefill?.email}
          initialNotice={loginPrefill?.notice}
        />
      )}

      {currentStage === 'identity' && (
        <IdentitySyncView
          regData={regData}
          setRegData={setRegData}
          onBack={() => setCurrentStage('language')}
          onComplete={handleIdentityComplete}
          onEmailConfirmationRequired={() => setCurrentStage('auth')}
          onAccountAlreadyExists={(email) => {
            setLoginPrefill({ email, notice: 'ACCOUNT_ALREADY_EXISTS_PLEASE_LOGIN' });
            setCurrentStage('auth');
          }}
        />
      )}

      {currentStage === 'biometrics' && (
        <BiometricScannerView onComplete={handleBiometricsComplete} />
      )}

      {currentStage === 'calibration' && (
        <FinalCalibrationView
          userBiometrics={{
            gender: userProfile.gender,
            age: userProfile.age,
            height: userProfile.height,
            weight: userProfile.weight
          }}
          weeklyExerciseCalories={500}
          onComplete={handleCalibrationComplete}
        />
      )}

      {currentStage === 'synthesis' && (
        <BioSynthesisView />
      )}

      {currentStage === 'dashboard' && (
        <DashboardShell
          userProfile={userProfile}
          onLogout={() => setCurrentStage('language')}
          onRestartCalibration={() => setCurrentStage('calibration')}
        />
      )}

      {/* Overlay Global de Terminal para errores de sistema */}
      <div className="fixed bottom-2 left-2 text-[10px] text-gray-600 opacity-50 z-[100]">
        SYS_STATUS: {currentStage.toUpperCase()} | ENCRYPT_ENABLED: TRUE
      </div>
      </div>
    </div>
  );
};

export default App;
