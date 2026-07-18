import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Search, 
  X, 
  ChevronRight, 
  Activity, 
  Clock, 
  Calendar, 
  Zap, 
  Terminal,
  Dumbbell,
  Timer,
  TrendingUp,
  Trash2,
  Plus
} from 'lucide-react';
import { l10n } from '../services/localizationService';

interface Sport {
  id: string;
  name: string;
  met: number;
  category: string;
  requiresDistance?: boolean;
}

interface SelectedSport extends Sport {
  daysPerWeek: number;
  minutesPerSession: number;
  distance?: number; // in km
  isValid?: boolean;
  error?: string;
}

interface SportIntelligenceViewProps {
  userWeightKg: number;
  onComplete: (weeklyCalories: number) => void;
}

// Comprehensive Sports Database (Representative of 500+ entries)
const SPORTS_DATABASE: Sport[] = [
  { id: 'run_8', name: 'Running (8 km/h)', met: 8.3, category: 'Cardio', requiresDistance: true },
  { id: 'run_10', name: 'Running (10 km/h)', met: 9.8, category: 'Cardio', requiresDistance: true },
  { id: 'run_12', name: 'Running (12 km/h)', met: 11.5, category: 'Cardio', requiresDistance: true },
  { id: 'run_14', name: 'Running (14 km/h)', met: 12.8, category: 'Cardio', requiresDistance: true },
  { id: 'cycle_16', name: 'Cycling (<16 km/h)', met: 4.0, category: 'Cardio', requiresDistance: true },
  { id: 'cycle_19', name: 'Cycling (16-19 km/h)', met: 6.8, category: 'Cardio', requiresDistance: true },
  { id: 'cycle_22', name: 'Cycling (20-22 km/h)', met: 8.0, category: 'Cardio', requiresDistance: true },
  { id: 'cycle_25', name: 'Cycling (22-25 km/h)', met: 10.0, category: 'Cardio', requiresDistance: true },
  { id: 'swim_leisure', name: 'Swimming (Leisure)', met: 6.0, category: 'Cardio', requiresDistance: true },
  { id: 'swim_laps', name: 'Swimming (Laps, Freestyle)', met: 8.3, category: 'Cardio', requiresDistance: true },
  { id: 'swim_butterfly', name: 'Swimming (Butterfly)', met: 13.8, category: 'Cardio', requiresDistance: true },
  { id: 'walk_3', name: 'Walking (3 km/h)', met: 2.0, category: 'Cardio' },
  { id: 'walk_5', name: 'Walking (5 km/h)', met: 3.5, category: 'Cardio' },
  { id: 'walk_6', name: 'Walking (6 km/h, Brisk)', met: 4.3, category: 'Cardio' },
  { id: 'weights_light', name: 'Weightlifting (Light)', met: 3.0, category: 'Strength' },
  { id: 'weights_heavy', name: 'Weightlifting (Heavy)', met: 6.0, category: 'Strength' },
  { id: 'crossfit', name: 'CrossFit', met: 12.0, category: 'Strength' },
  { id: 'bodyweight', name: 'Bodyweight Training', met: 4.5, category: 'Strength' },
  { id: 'yoga_yin', name: 'Yoga (Yin/Restorative)', met: 2.0, category: 'Flexibility' },
  { id: 'yoga_hatha', name: 'Yoga (Hatha)', met: 2.5, category: 'Flexibility' },
  { id: 'yoga_vinyasa', name: 'Yoga (Vinyasa)', met: 4.0, category: 'Flexibility' },
  { id: 'yoga_power', name: 'Yoga (Power/Ashtanga)', met: 6.7, category: 'Flexibility' },
  { id: 'pilates', name: 'Pilates', met: 3.0, category: 'Flexibility' },
  { id: 'basketball', name: 'Basketball (Game)', met: 8.0, category: 'Sports' },
  { id: 'soccer', name: 'Soccer (Competitive)', met: 10.0, category: 'Sports' },
  { id: 'soccer_casual', name: 'Soccer (Casual)', met: 7.0, category: 'Sports' },
  { id: 'tennis_singles', name: 'Tennis (Singles)', met: 7.3, category: 'Sports' },
  { id: 'tennis_doubles', name: 'Tennis (Doubles)', met: 5.0, category: 'Sports' },
  { id: 'boxing_sparring', name: 'Boxing (Sparring)', met: 12.8, category: 'Combat' },
  { id: 'boxing_bag', name: 'Boxing (Punching Bag)', met: 6.0, category: 'Combat' },
  { id: 'martial_arts', name: 'Martial Arts (Judo, Karate)', met: 10.3, category: 'Combat' },
  { id: 'hiit', name: 'HIIT (High Intensity)', met: 11.0, category: 'Cardio' },
  { id: 'rowing_med', name: 'Rowing (Moderate)', met: 7.0, category: 'Cardio' },
  { id: 'rowing_fast', name: 'Rowing (Vigorous)', met: 12.0, category: 'Cardio' },
  { id: 'elliptical', name: 'Elliptical Trainer', met: 5.0, category: 'Cardio' },
  { id: 'stair_stepper', name: 'Stair Stepper', met: 9.0, category: 'Cardio' },
  { id: 'hiking', name: 'Hiking (Cross-country)', met: 6.0, category: 'Outdoors' },
  { id: 'climbing', name: 'Rock Climbing', met: 8.0, category: 'Outdoors' },
  { id: 'surfing', name: 'Surfing', met: 3.0, category: 'Outdoors' },
  { id: 'dancing_ballroom', name: 'Dancing (Ballroom)', met: 3.0, category: 'Leisure' },
  { id: 'dancing_aerobic', name: 'Dancing (Aerobic/Zumba)', met: 7.3, category: 'Cardio' },
  { id: 'golf', name: 'Golf (Walking)', met: 4.8, category: 'Sports' },
  { id: 'badminton', name: 'Badminton', met: 5.5, category: 'Sports' },
  { id: 'volleyball', name: 'Volleyball', met: 4.0, category: 'Sports' },
  { id: 'squash', name: 'Squash', met: 12.0, category: 'Sports' },
  { id: 'skating', name: 'Ice Skating', met: 7.0, category: 'Cardio' },
  { id: 'skiing_downhill', name: 'Skiing (Downhill)', met: 6.0, category: 'Outdoors' },
  { id: 'skiing_cross', name: 'Skiing (Cross-country)', met: 9.0, category: 'Outdoors' },
  { id: 'paddle', name: 'Paddle Tennis', met: 6.0, category: 'Sports' },
  { id: 'rugby', name: 'Rugby', met: 10.0, category: 'Sports' },
  { id: 'american_football', name: 'American Football', met: 8.0, category: 'Sports' },
  { id: 'baseball', name: 'Baseball', met: 5.0, category: 'Sports' },
  { id: 'cricket', name: 'Cricket', met: 5.0, category: 'Sports' },
  { id: 'table_tennis', name: 'Table Tennis', met: 4.0, category: 'Sports' },
  { id: 'handball', name: 'Handball', met: 12.0, category: 'Sports' },
  { id: 'fencing', name: 'Fencing', met: 6.0, category: 'Combat' },
  { id: 'wrestling', name: 'Wrestling', met: 6.0, category: 'Combat' },
  { id: 'taekwondo', name: 'Taekwondo', met: 10.0, category: 'Combat' },
  { id: 'kickboxing', name: 'Kickboxing', met: 10.0, category: 'Combat' },
  { id: 'muay_thai', name: 'Muay Thai', met: 12.0, category: 'Combat' },
  { id: 'jiu_jitsu', name: 'Jiu Jitsu', met: 10.0, category: 'Combat' },
  { id: 'kayaking', name: 'Kayaking', met: 5.0, category: 'Outdoors' },
  { id: 'canoeing', name: 'Canoeing', met: 4.0, category: 'Outdoors' },
  { id: 'sailing', name: 'Sailing', met: 3.0, category: 'Outdoors' },
  { id: 'scuba_diving', name: 'Scuba Diving', met: 7.0, category: 'Outdoors' },
  { id: 'snorkeling', name: 'Snorkeling', met: 5.0, category: 'Outdoors' },
  { id: 'horseback_riding', name: 'Horseback Riding', met: 5.5, category: 'Outdoors' },
  { id: 'archery', name: 'Archery', met: 3.5, category: 'Outdoors' },
  { id: 'skateboarding', name: 'Skateboarding', met: 5.0, category: 'Outdoors' },
  { id: 'rollerblading', name: 'Rollerblading', met: 7.0, category: 'Cardio' },
  { id: 'jump_rope_slow', name: 'Jump Rope (Slow)', met: 8.0, category: 'Cardio' },
  { id: 'jump_rope_fast', name: 'Jump Rope (Fast)', met: 12.0, category: 'Cardio' },
  { id: 'calisthenics_light', name: 'Calisthenics (Light)', met: 3.5, category: 'Strength' },
  { id: 'calisthenics_vigorous', name: 'Calisthenics (Vigorous)', met: 8.0, category: 'Strength' },
  { id: 'kettlebell', name: 'Kettlebell Training', met: 9.8, category: 'Strength' },
  { id: 'circuit_training', name: 'Circuit Training', met: 8.0, category: 'Strength' },
  { id: 'tai_chi', name: 'Tai Chi', met: 3.0, category: 'Flexibility' },
  { id: 'stretching', name: 'Stretching', met: 2.3, category: 'Flexibility' },
  { id: 'bowling', name: 'Bowling', met: 3.0, category: 'Leisure' },
  { id: 'billiards', name: 'Billiards', met: 2.5, category: 'Leisure' },
  { id: 'darts', name: 'Darts', met: 2.5, category: 'Leisure' },
  { id: 'frisbee', name: 'Frisbee (Ultimate)', met: 8.0, category: 'Sports' },
  { id: 'softball', name: 'Softball', met: 5.0, category: 'Sports' },
  { id: 'lacrosse', name: 'Lacrosse', met: 8.0, category: 'Sports' },
  { id: 'field_hockey', name: 'Field Hockey', met: 8.0, category: 'Sports' },
  { id: 'water_polo', name: 'Water Polo', met: 10.0, category: 'Sports' },
];

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Cardio': return <Activity size={16} className="text-neonGreen" />;
    case 'Strength': return <Dumbbell size={16} className="text-neonBlue" />;
    case 'Flexibility': return <TrendingUp size={16} className="text-neonPink" />;
    case 'Sports': return <Zap size={16} className="text-surgicalBlue" />;
    case 'Combat': return <Zap size={16} className="text-neonRed" />;
    case 'Outdoors': return <TrendingUp size={16} className="text-neonGreen" />;
    case 'Leisure': return <Timer size={16} className="text-white/40" />;
    default: return <Activity size={16} className="text-neonGreen" />;
  }
};

export const SportIntelligenceView: React.FC<SportIntelligenceViewProps> = ({ 
  userWeightKg, 
  onComplete 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSports, setSelectedSports] = useState<SelectedSport[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [displayCalories, setDisplayCalories] = useState(0);
  const [focusedInput, setFocusedInput] = useState<{ id: string; field: string } | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // IA Caloric Engine: Total Weekly Calories
  const totalWeeklyCalories = useMemo(() => {
    return selectedSports.reduce((acc, sport) => {
      // Formula: Calories = MET * Weight(kg) * Time(min) / 60
      const sessionCalories = (sport.met * userWeightKg * sport.minutesPerSession) / 60;
      const weeklyCalories = sessionCalories * sport.daysPerWeek;
      return acc + weeklyCalories;
    }, 0);
  }, [selectedSports, userWeightKg]);

  // Predictive Search Logic
  const filteredSports = useMemo(() => {
    if (searchQuery.length < 1) return [];
    const query = searchQuery.toLowerCase();
    return SPORTS_DATABASE.filter(s => 
      (s.name.toLowerCase().includes(query) || s.category.toLowerCase().includes(query)) &&
      !selectedSports.find(ss => ss.id === s.id)
    ).slice(0, 10); // Limit results for UI
  }, [searchQuery, selectedSports]);

  const validateSportData = (sport: SelectedSport): { isValid: boolean; error?: string } => {
    if (sport.minutesPerSession <= 0) return { isValid: false, error: 'INVALID_TIME' };
    if (sport.daysPerWeek <= 0 || sport.daysPerWeek > 7) return { isValid: false, error: 'INVALID_DAYS' };
    
    if (sport.requiresDistance) {
      if (!sport.distance || sport.distance <= 0) return { isValid: false, error: 'DISTANCE_REQUIRED' };
      
      // Speed validation (km/h)
      const speed = (sport.distance / sport.minutesPerSession) * 60;
      
      if (sport.category === 'Cardio') {
        if (sport.name.toLowerCase().includes('run') && speed > 30) return { isValid: false, error: 'INCONSISTENT_DATA' };
        if (sport.name.toLowerCase().includes('cycle') && speed > 60) return { isValid: false, error: 'INCONSISTENT_DATA' };
        if (sport.name.toLowerCase().includes('swim') && speed > 10) return { isValid: false, error: 'INCONSISTENT_DATA' };
      }
    }
    
    return { isValid: true };
  };

  // Digital counting effect for header
  useEffect(() => {
    const target = Math.round(totalWeeklyCalories);
    if (displayCalories === target) return;

    const diff = target - displayCalories;
    const step = Math.ceil(Math.abs(diff) / 10) || 1;
    const timeout = setTimeout(() => {
      if (diff > 0) {
        setDisplayCalories(prev => Math.min(prev + step, target));
      } else {
        setDisplayCalories(prev => Math.max(prev - step, target));
      }
    }, 20);

    return () => clearTimeout(timeout);
  }, [totalWeeklyCalories, displayCalories]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAddSport = (sport: Sport) => {
    const newSport: SelectedSport = { 
      ...sport, 
      daysPerWeek: 0, 
      minutesPerSession: 0,
      distance: sport.requiresDistance ? 0 : undefined,
      isValid: false,
      error: 'INVALID_TIME'
    };
    
    setSelectedSports(prev => [newSport, ...prev]);
    setSearchQuery('');
    setShowDropdown(false);
  };

  const handleRemoveSport = (id: string) => {
    setSelectedSports(prev => prev.filter(s => s.id !== id));
  };

  const updateSport = (id: string, updates: Partial<SelectedSport>) => {
    setSelectedSports(prev => prev.map(s => {
      if (s.id === id) {
        const updated = { ...s, ...updates };
        const validation = validateSportData(updated);
        return { ...updated, isValid: validation.isValid, error: validation.error };
      }
      return s;
    }));
  };

  const handleNumericFocus = (id: string, field: string, value: number) => {
    setFocusedInput({ id, field });
    if (value === 0) {
      updateSport(id, { [field]: '' as any });
    }
  };

  const handleNumericBlur = (id: string, field: string, value: any) => {
    // Small delay to allow clicking quick-pick values
    setTimeout(() => {
      setFocusedInput(null);
      if (value === '' || isNaN(value)) {
        updateSport(id, { [field]: 0 });
      }
    }, 200);
  };

  const QUICK_MINS = [5, 10, 10.5, 20, 30, 30.5, 40, 50, 60];

  const isAllDataValid = selectedSports.length > 0 && selectedSports.every(s => s.isValid);

  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center p-4 z-50 animate-fade-in overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
           style={{backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.1) 1px, transparent 0)', backgroundSize: '24px 24px'}}>
      </div>

      <div className="max-w-md w-full h-full flex flex-col relative z-10 pt-4 pb-2">
        
        {/* HEADER & CALORIC COUNTER */}
        <header className="flex items-center justify-between w-full mb-6 shrink-0 border-b border-white/10 pb-4">
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <Zap size={14} className="text-neonGreen animate-pulse" />
              <h2 className="text-xs font-futuristic text-white tracking-[0.2em] uppercase">SPORT_INTELLIGENCE</h2>
            </div>
            <span className="text-[8px] font-mono text-white/30 uppercase tracking-widest">METABOLIC_LOAD_ANALYSIS</span>
          </div>
          
          <div className="text-right">
            <span className="text-[8px] font-mono text-white/40 uppercase tracking-tighter">EST_WEEKLY_BURN</span>
            <div className="flex items-baseline justify-end gap-1">
              <span className="text-2xl font-mono font-black text-neonGreen tracking-tighter animate-pulse">
                {displayCalories.toLocaleString()}
              </span>
              <span className="text-[8px] font-mono text-white/20">KCAL</span>
            </div>
          </div>
        </header>

        {/* SMART SEARCH ENGINE */}
        <div className="relative mb-6 shrink-0" ref={dropdownRef}>
          <label className="text-[9px] font-mono text-white/40 uppercase tracking-[0.2em] ml-1 mb-2 block flex items-center gap-2">
            <span className="text-neonGreen font-bold">{'>'}</span> SEARCH_ACTIVITY
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search size={16} className="text-neonGreen opacity-50 group-focus-within:opacity-100 transition-opacity" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              placeholder="TYPE_SPORT_NAME..."
              className="w-full bg-black/40 border border-white/10 rounded-xl py-4 pl-12 pr-4 font-mono text-sm text-white placeholder:text-white/20 focus:border-neonGreen/50 focus:outline-none transition-all shadow-[0_0_20px_rgba(0,255,153,0.05)]"
            />
            
            {/* PREDICTIVE DROPDOWN (NEON) */}
            {showDropdown && filteredSports.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-black/90 border border-neonGreen/30 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] z-50 overflow-hidden backdrop-blur-xl animate-slide-up">
                {filteredSports.map(sport => (
                  <button
                    key={sport.id}
                    onClick={() => handleAddSport(sport)}
                    className="w-full flex items-center justify-between px-5 py-4 hover:bg-neonGreen/10 transition-colors border-b border-white/5 last:border-0 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-neonGreen shadow-neon-green-sm group-hover:scale-125 transition-transform" />
                      <span className="font-mono text-xs text-white/80 group-hover:text-white">{sport.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-mono text-white/20 uppercase">{sport.category}</span>
                      <Plus size={14} className="text-neonGreen opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* DYNAMIC MULTI-SELECTION LIST */}
        <div className="flex-1 flex flex-col min-h-0">
          <label className="text-[9px] font-mono text-white/40 uppercase tracking-[0.2em] ml-1 mb-3 block">
            SELECTED_STACK [{selectedSports.length}]
          </label>
          
          <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pr-1 pb-4">
            {selectedSports.length === 0 ? (
              <div className="h-32 flex flex-col items-center justify-center border border-dashed border-white/10 rounded-2xl opacity-30">
                <Activity size={24} className="mb-2" />
                <span className="text-[10px] font-mono uppercase tracking-widest">NO_ACTIVITIES_LOADED</span>
              </div>
            ) : (
              selectedSports.map(sport => (
                <div 
                  key={sport.id} 
                  className={`bg-white/5 border rounded-2xl p-4 flex flex-col gap-4 animate-fade-in relative group transition-all ${
                    !sport.isValid ? 'border-neonRed shadow-[0_0_15px_rgba(255,49,49,0.2)]' : 'border-white/10 hover:border-neonGreen/30'
                  }`}
                >
                  {/* Card Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 bg-white/5 rounded-lg border transition-colors ${!sport.isValid ? 'border-neonRed/50' : 'border-white/10 group-hover:border-neonGreen/20'}`}>
                        {getCategoryIcon(sport.category)}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-mono text-xs font-bold text-white uppercase tracking-wider">{sport.name}</span>
                        <span className="text-[8px] font-mono text-white/30 uppercase tracking-tighter">MET_INTENSITY: {sport.met}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleRemoveSport(sport.id)}
                      className="p-2 text-white/20 hover:text-neonRed hover:bg-neonRed/10 rounded-lg transition-all"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {/* Card Inputs */}
                  <div className={`grid ${sport.requiresDistance ? 'grid-cols-3' : 'grid-cols-2'} gap-3`}>
                    <div className="relative space-y-1.5">
                      <label className="text-[8px] font-mono text-white/40 uppercase tracking-tighter flex items-center gap-1">
                        <Timer size={10} /> MINS
                      </label>
                      <input 
                        type="number"
                        value={sport.minutesPerSession === 0 && focusedInput?.id === sport.id && focusedInput?.field === 'minutesPerSession' ? '' : sport.minutesPerSession}
                        onFocus={() => handleNumericFocus(sport.id, 'minutesPerSession', sport.minutesPerSession)}
                        onBlur={(e) => handleNumericBlur(sport.id, 'minutesPerSession', e.target.value)}
                        onChange={(e) => updateSport(sport.id, { minutesPerSession: parseFloat(e.target.value) || 0 })}
                        placeholder="0"
                        className={`w-full bg-black/40 border rounded-lg py-2 px-3 font-mono text-xs text-white focus:outline-none transition-all ${
                          sport.error === 'INVALID_TIME' ? 'border-neonRed' : 'border-white/10 focus:border-neonGreen/50'
                        }`}
                      />
                      
                      {/* Quick Pick MINS */}
                      {focusedInput?.id === sport.id && focusedInput?.field === 'minutesPerSession' && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-black/90 border border-neonGreen/30 rounded-lg shadow-xl z-20 grid grid-cols-3 gap-1 p-1 animate-fade-in">
                          {QUICK_MINS.map(val => (
                            <button
                              key={val}
                              onMouseDown={(e) => {
                                e.preventDefault(); // Prevent blur
                                updateSport(sport.id, { minutesPerSession: val });
                                setFocusedInput(null);
                              }}
                              className="py-1 px-1 bg-white/5 hover:bg-neonGreen/20 rounded text-[9px] font-mono text-white transition-colors"
                            >
                              {val}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    {sport.requiresDistance && (
                      <div className="space-y-1.5">
                        <label className="text-[8px] font-mono text-white/40 uppercase tracking-tighter flex items-center gap-1">
                          <TrendingUp size={10} /> DIST (KM)
                        </label>
                        <input 
                          type="number"
                          step="0.1"
                          value={sport.distance === 0 && focusedInput?.id === sport.id && focusedInput?.field === 'distance' ? '' : sport.distance}
                          onFocus={() => handleNumericFocus(sport.id, 'distance', sport.distance || 0)}
                          onBlur={(e) => handleNumericBlur(sport.id, 'distance', e.target.value)}
                          onChange={(e) => updateSport(sport.id, { distance: parseFloat(e.target.value) || 0 })}
                          placeholder="0"
                          className={`w-full bg-black/40 border rounded-lg py-2 px-3 font-mono text-xs text-white focus:outline-none transition-all ${
                            sport.error === 'DISTANCE_REQUIRED' ? 'border-neonRed' : 'border-white/10 focus:border-neonGreen/50'
                          }`}
                        />
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="text-[8px] font-mono text-white/40 uppercase tracking-tighter flex items-center gap-1">
                        <Calendar size={10} /> DAYS
                      </label>
                      <input 
                        type="number"
                        value={sport.daysPerWeek === 0 && focusedInput?.id === sport.id && focusedInput?.field === 'daysPerWeek' ? '' : sport.daysPerWeek}
                        onFocus={() => handleNumericFocus(sport.id, 'daysPerWeek', sport.daysPerWeek)}
                        onBlur={(e) => handleNumericBlur(sport.id, 'daysPerWeek', e.target.value)}
                        onChange={(e) => updateSport(sport.id, { daysPerWeek: parseInt(e.target.value) || 0 })}
                        className={`w-full bg-black/40 border rounded-lg py-2 px-3 font-mono text-xs text-white focus:outline-none transition-all ${
                          sport.error === 'INVALID_DAYS' ? 'border-neonRed' : 'border-white/10 focus:border-neonGreen/50'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Error Messages */}
                  {sport.error && (
                    <div className="bg-neonRed/10 border border-neonRed/30 rounded-lg p-2 flex items-center gap-2 animate-pulse">
                      <Terminal size={10} className="text-neonRed" />
                      <span className="text-[8px] font-mono text-neonRed uppercase tracking-tighter">
                        [SYS_ERROR]: {
                          sport.error === 'INVALID_DAYS' ? 'Error: Máximo 7 días' :
                          sport.error === 'INVALID_TIME' ? 'Error: Tiempo inválido' :
                          sport.error === 'DISTANCE_REQUIRED' ? 'Error: Distancia requerida' :
                          'INCONSISTENT_DATA. Verify distance and time ratio.'
                        }
                      </span>
                    </div>
                  )}

                  {/* Individual Burn Indicator */}
                  <div className="absolute -bottom-1 right-4 bg-black px-2 py-0.5 border border-white/10 rounded font-mono text-[7px] text-white/40 uppercase">
                    EST_BURN: {Math.round((sport.met * userWeightKg * sport.minutesPerSession * sport.daysPerWeek) / 60)} KCAL
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ACTION - STICKY FOOTER */}
        <div className="mt-auto pt-4 shrink-0 border-t border-white/5">
          <button 
            onClick={() => onComplete(totalWeeklyCalories)}
            disabled={!isAllDataValid}
            className={`w-full py-4 rounded-xl font-mono font-black uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-3 ${
              isAllDataValid 
                ? 'bg-neonGreen text-black shadow-neon-green hover:brightness-110 active:scale-[0.98]' 
                : 'bg-white/5 text-white/10 grayscale cursor-not-allowed'
            }`}
          >
            CONFIRM_ACTIVITIES
            <ChevronRight size={18} strokeWidth={3} />
          </button>
          
          <div className="mt-3 flex items-center justify-center gap-2 font-mono text-[7px] text-white/20 uppercase tracking-widest">
            <Terminal size={10} />
            <span>{isAllDataValid ? 'SYSTEM_READY: WAITING_FOR_CONFIRMATION' : 'SYSTEM_WAIT: INVALID_DATA_DETECTED'}</span>
          </div>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        input[type='range']::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: #00FF99;
          cursor: pointer;
          border: 2px solid #000;
          box-shadow: 0 0 10px rgba(0, 255, 153, 0.4);
        }
        @keyframes slide-up {
          from { transform: translateY(10px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out forwards;
        }
      `}} />
    </div>
  );
};
