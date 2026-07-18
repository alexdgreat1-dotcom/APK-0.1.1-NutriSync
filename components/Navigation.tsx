import React from 'react';
import { Home, MessageSquare, BarChart2, User } from 'lucide-react';
import { AppView } from '../types';

interface NavigationProps {
  currentView: AppView;
  onChangeView: (view: AppView) => void;
  labels?: {
    home: string;
    coach: string;
    progress: string;
    profile: string;
  };
}

export const Navigation: React.FC<NavigationProps> = ({ currentView, onChangeView, labels }) => {
  const defaultLabels = {
    home: 'Home',
    coach: 'Coach IA',
    progress: 'Progress',
    profile: 'Profile'
  };

  const finalLabels = { ...defaultLabels, ...labels };

  const navItems = [
    { view: AppView.Home, icon: Home, label: finalLabels.home },
    { view: AppView.Coach, icon: MessageSquare, label: finalLabels.coach },
    { view: AppView.Progress, icon: BarChart2, label: finalLabels.progress },
    { view: AppView.Profile, icon: User, label: finalLabels.profile },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full bg-neon-bg/90 backdrop-blur-md border-t border-white/10 px-6 py-4 z-50">
      <div className="flex justify-between items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = currentView === item.view;
          const Icon = item.icon;
          
          return (
            <button
              key={item.view}
              onClick={() => onChangeView(item.view)}
              className={`flex flex-col items-center justify-center transition-all duration-300 ${
                isActive ? 'text-neon-cyan -translate-y-2' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <div className={`p-2 rounded-full transition-all duration-300 ${
                isActive ? 'bg-neon-cyan/20 shadow-neon-blue' : ''
              }`}>
                <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className={`text-[10px] mt-1 font-sans font-medium tracking-wider ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};