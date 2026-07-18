import React from 'react';
import { LayoutDashboard, MessageSquare, History, FlaskConical } from 'lucide-react';

interface NavigationHubProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const NavigationHub: React.FC<NavigationHubProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'dashboard', label: 'DASHBOARD', icon: LayoutDashboard },
    { id: 'coach', label: 'COACH_IA', icon: MessageSquare },
    { id: 'timeline', label: 'BIO_TIMELINE', icon: History },
    { id: 'lab', label: 'RECIPE_LAB', icon: FlaskConical },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-black/90 backdrop-blur-xl border-t border-white/10 px-4 pb-6 pt-3 z-50">
      <div className="max-w-md mx-auto flex justify-between items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center gap-1 transition-all duration-300 ${
                isActive ? 'text-neonGreen' : 'text-white/40 hover:text-white/60'
              }`}
            >
              <div className={`p-2 rounded-xl transition-all ${isActive ? 'bg-neonGreen/10 shadow-[0_0_15px_rgba(0,255,153,0.2)]' : ''}`}>
                <Icon size={20} strokeWidth={isActive ? 2.5 : 1.5} />
              </div>
              <span className="text-[9px] font-mono tracking-[0.15em] font-bold">
                [{tab.label}]
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default NavigationHub;
