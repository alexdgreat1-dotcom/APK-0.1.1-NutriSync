import React, { useState, useEffect } from 'react';
import { BarChart2 } from 'lucide-react';
import { AppView, UserProfile, ChatMessage, Macronutrients } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { supabase } from '../services/supabaseClient';
import { saveProfile } from '../services/profileService';
import { chatWithNexus } from '../services/aiProxyClient';
import { Navigation } from './Navigation';
import { MainDashboardView } from './MainDashboardView';
import { NexusCoachView } from './NexusCoachView';
import { SettingsView } from './SettingsView';
import { EditProfileView } from './EditProfileView';
import { NotificationsView } from './NotificationsView';
import { UnitPreferencesView } from './UnitPreferencesView';
import { DeviceSync } from './DeviceSync';
import { AddFoodModal, FoodEntrySource } from './AddFoodModal';
import { LanguageModal } from './LanguageModal';
import { CalorieAdjustmentModal } from './CalorieAdjustmentModal';
import { addFoodEntry } from '../services/foodEntriesService';

interface DashboardShellProps {
  userProfile: UserProfile;
  onLogout: () => void;
  onRestartCalibration: () => void;
}

const PlaceholderScreen: React.FC<{ icon: React.ElementType; title: string }> = ({ icon: Icon, title }) => (
  <div className="min-h-screen bg-cyber-engineered text-white flex flex-col items-center justify-center gap-4 pb-20">
    <Icon size={40} className="text-neonGreen/60" />
    <p className="text-xs font-mono text-white/40 uppercase tracking-widest">{title}_COMING_SOON</p>
  </div>
);

export const DashboardShell: React.FC<DashboardShellProps> = ({ userProfile, onLogout, onRestartCalibration }) => {
  const { language, setLanguage } = useLanguage();
  const [profile, setProfile] = useState<UserProfile>(userProfile);
  const [userId, setUserId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<AppView>(AppView.Home);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showCalorieModal, setShowCalorieModal] = useState(false);

  // Vive aquí (no dentro de NexusCoachView) para que la conversación sobreviva al cambiar de pestaña.
  const [nexusMessages, setNexusMessages] = useState<ChatMessage[]>([]);
  const [isNexusLoading, setIsNexusLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getUser()
      .then(({ data }) => setUserId(data.user?.id ?? null))
      .catch(() => setUserId(null));
  }, []);

  const sendNexusMessage = async (text: string) => {
    const userMessage: ChatMessage = { id: crypto.randomUUID(), role: 'user', text };
    const updated = [...nexusMessages, userMessage];
    setNexusMessages(updated);
    setIsNexusLoading(true);

    // Solo se envían los últimos 30 turnos: mantiene el payload liviano y dentro del límite del servidor.
    const recentHistory = updated.slice(-30).map(m => ({ role: m.role, text: m.text }));
    const reply = await chatWithNexus(recentHistory);

    setNexusMessages(prev => [...prev, {
      id: crypto.randomUUID(),
      role: 'model',
      text: reply ?? 'NEXUS_OFFLINE: no se pudo conectar. Intenta de nuevo.',
    }]);
    setIsNexusLoading(false);
  };

  // Actualiza el estado local al instante y persiste en Supabase en segundo plano.
  const updateProfile = (partial: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...partial }));
    if (userId) saveProfile(userId, partial);
  };

  // MainDashboardView fetches "today's entries" on its own mount effect, and it unmounts while
  // AddFoodModal is open (separate AppView branch) — so navigating back to Home after saving
  // naturally remounts it with fresh data. No extra refetch signal needed here.
  const handleAddFood = async (
    name: string,
    calories: number,
    macros: Macronutrients,
    volumeMl: number,
    isBeverage: boolean,
    source: FoodEntrySource,
  ) => {
    if (!userId) return;
    await addFoodEntry(userId, { name, calories, macros, volumeMl, isBeverage, source });
    handleNavigate(AppView.Home);
  };

  const handleNavigate = (view: AppView) => {
    if (view === AppView.Onboarding) {
      onRestartCalibration();
      return;
    }
    setActiveView(view);
  };

  const showBottomNav = [AppView.Home, AppView.Coach, AppView.Progress, AppView.Profile].includes(activeView);

  return (
    <>
      {activeView === AppView.Home && (
        <MainDashboardView userProfile={profile} userId={userId} onNavigate={handleNavigate} />
      )}

      {activeView === AppView.Coach && (
        <NexusCoachView messages={nexusMessages} isLoading={isNexusLoading} onSend={sendNexusMessage} />
      )}

      {activeView === AppView.Progress && (
        <PlaceholderScreen icon={BarChart2} title="Bio_Timeline" />
      )}

      {(activeView === AppView.Profile || activeView === AppView.Settings) && (
        <SettingsView
          userProfile={profile}
          onBack={() => handleNavigate(AppView.Home)}
          onLogout={onLogout}
          onNavigate={handleNavigate}
          onOpenLanguage={() => setShowLanguageModal(true)}
          onOpenCalorieAdjustment={() => setShowCalorieModal(true)}
          currentLanguage={language}
          currentCalories={profile.dailyCalorieGoal}
          onToggleSecurity={(key) => updateProfile({
            security: { ...profile.security, [key]: !profile.security[key] },
          })}
        />
      )}

      {activeView === AppView.EditProfile && (
        <EditProfileView
          userProfile={profile}
          onBack={() => handleNavigate(AppView.Profile)}
          onSave={(updatedData) => {
            updateProfile(updatedData);
            handleNavigate(AppView.Profile);
          }}
        />
      )}

      {activeView === AppView.UnitPreferences && (
        <UnitPreferencesView
          currentUnits={profile.units}
          onBack={() => handleNavigate(AppView.Profile)}
          onSave={(units) => {
            updateProfile({ units });
            handleNavigate(AppView.Profile);
          }}
        />
      )}

      {activeView === AppView.Notifications && (
        <NotificationsView
          currentPreferences={profile.notifications}
          onBack={() => handleNavigate(AppView.Profile)}
          onSave={(prefs) => {
            updateProfile({ notifications: prefs });
            handleNavigate(AppView.Profile);
          }}
        />
      )}

      {activeView === AppView.DeviceConfig && (
        <DeviceSync
          currentUser={profile}
          onBack={() => handleNavigate(AppView.Profile)}
          onSyncComplete={(updatedProfile) => {
            updateProfile(updatedProfile);
            handleNavigate(AppView.Profile);
          }}
        />
      )}

      {activeView === AppView.SmartInput && (
        <AddFoodModal onClose={() => handleNavigate(AppView.Home)} onAdd={handleAddFood} />
      )}

      {showLanguageModal && (
        <LanguageModal
          currentLanguage={language}
          onSelect={(lang) => {
            setLanguage(lang);
            setShowLanguageModal(false);
          }}
          onClose={() => setShowLanguageModal(false)}
        />
      )}

      {showCalorieModal && (
        <CalorieAdjustmentModal
          userProfile={profile}
          onClose={() => setShowCalorieModal(false)}
          onSave={(newGoal) => {
            updateProfile({ dailyCalorieGoal: newGoal });
            setShowCalorieModal(false);
          }}
        />
      )}

      {showBottomNav && (
        <Navigation currentView={activeView} onChangeView={handleNavigate} />
      )}
    </>
  );
};
