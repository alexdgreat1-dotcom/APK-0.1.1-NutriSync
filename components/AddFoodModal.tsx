import React, { useState, useRef, useEffect } from 'react';
import { X, Sparkles, Check, Loader2, Camera, Aperture, Leaf, Zap, Droplets, GlassWater, Coffee, Utensils } from 'lucide-react';
import { estimateNutrition, analyzeFoodPhoto } from '../services/aiProxyClient';
import { Macronutrients } from '../types';

export type FoodEntrySource = 'manual' | 'ai_text' | 'ai_photo';

interface AddFoodModalProps {
  onClose: () => void;
  onAdd: (name: string, calories: number, macros: Macronutrients, volumeMl: number, isBeverage: boolean, source: FoodEntrySource) => void;
}

export const AddFoodModal: React.FC<AddFoodModalProps> = ({ onClose, onAdd }) => {
  const [activeTab, setActiveTab] = useState<'food' | 'liquid'>('food');

  // --- FOOD STATE ---
  const [foodName, setFoodName] = useState('');
  const [portion, setPortion] = useState('');
  const [calories, setCalories] = useState<number | ''>('');
  
  // Macros State - Default to 0 as requested
  const [protein, setProtein] = useState<number | ''>(0);
  const [carbs, setCarbs] = useState<number | ''>(0);
  const [fats, setFats] = useState<number | ''>(0);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiCalculated, setAiCalculated] = useState(false);
  const [scanMode, setScanMode] = useState(false); // True if processing image
  const [fileError, setFileError] = useState<string | null>(null);
  // Tracks which AI method last populated the numbers, so handleSave can record an accurate
  // `source` — cleared back to null whenever the user manually edits a value, since that means
  // whatever's being saved is no longer purely AI-estimated.
  const [lastAiMethod, setLastAiMethod] = useState<FoodEntrySource | null>(null);

  // --- LIQUID STATE ---
  const [liquidType, setLiquidType] = useState<'water' | 'other'>('water');
  const [drinkName, setDrinkName] = useState('Water');
  const [drinkVolume, setDrinkVolume] = useState<number | ''>(250);
  const [drinkCalories, setDrinkCalories] = useState<number | ''>(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLiquidTypeChange = (type: 'water' | 'other') => {
    setLiquidType(type);
    if (type === 'water') {
      setDrinkName('Water');
      setDrinkCalories(0);
    } else {
      setDrinkName('');
      setDrinkCalories('');
    }
  };

  // --- AI Logic: Text Estimate (Food) ---
  const handleAnalyze = async () => {
    if (!foodName) return;
    setIsAnalyzing(true);
    setAiCalculated(false);
    
    const queryPortion = portion.trim() || '1 serving';
    const result = await estimateNutrition(foodName, queryPortion);

    if (result) {
      if (result.calories) setCalories(result.calories);

      // Auto-fill Macros from AI Text Estimate
      if (result.macros) {
        setProtein(result.macros.protein);
        setCarbs(result.macros.carbs);
        setFats(result.macros.fats);
      }

      setAiCalculated(true);
      setLastAiMethod('ai_text');
    }
    setIsAnalyzing(false);
  };

  // --- AI Logic: Text Estimate (Drink) ---
  const handleAnalyzeDrink = async () => {
    if (!drinkName) return;
    setIsAnalyzing(true);
    
    const queryPortion = drinkVolume ? `${drinkVolume}ml` : '1 serving';
    const result = await estimateNutrition(drinkName, queryPortion);

    if (result && result.calories !== undefined) {
      setDrinkCalories(result.calories);
      setLastAiMethod('ai_text');
    }
    setIsAnalyzing(false);
  };

  // --- AI Logic: Image Analysis (Food Photo) ---
  const handleCameraClick = () => {
    fileInputRef.current?.click();
  };

  const MAX_IMAGE_SIZE_MB = 8;

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileError(null);
    if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
      setFileError(`Image too large (max ${MAX_IMAGE_SIZE_MB}MB).`);
      event.target.value = '';
      return;
    }

    setScanMode(true); // Show special scanner UI
    setIsAnalyzing(true);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      
      const result = await analyzeFoodPhoto(base64String);

      if (result) {
        if (result.foodName) setFoodName(result.foodName);
        if (result.portion) setPortion(result.portion);
        if (result.calories) setCalories(result.calories);
        if (result.macros) {
           setProtein(result.macros.protein);
           setCarbs(result.macros.carbs);
           setFats(result.macros.fats);
        }
        setAiCalculated(true);
        setLastAiMethod('ai_photo');
      }
      setIsAnalyzing(false);
      setScanMode(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    const source: FoodEntrySource = lastAiMethod ?? 'manual';

    if (activeTab === 'food') {
      if (foodName && calories !== '') {
        const macros: Macronutrients = {
           protein: Number(protein) || 0,
           carbs: Number(carbs) || 0,
           fats: Number(fats) || 0
        };
        // Save Food: Volume 0, isBeverage false
        onAdd(foodName, Number(calories), macros, 0, false, source);
      }
    } else {
      if (drinkName && drinkVolume !== '') {
         // Save Drink: Pass volume, isBeverage true
         // Macros are 0 by default for drinks unless specified (could add fields later)
         const macros: Macronutrients = { protein: 0, carbs: 0, fats: 0 };
         onAdd(
            drinkName,
            Number(drinkCalories) || 0,
            macros,
            Number(drinkVolume),
            true,
            source
         );
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-neon-card border border-neon-cyan/30 rounded-2xl w-full max-w-md shadow-[0_0_30px_rgba(10,255,240,0.15)] relative overflow-hidden flex flex-col max-h-[95vh]">
        
        {/* Hidden File Input for Camera */}
        <input 
          type="file" 
          ref={fileInputRef}
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Header - Compact */}
        <div className="p-3 border-b border-white/10 flex justify-between items-center bg-gray-900/50 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
              <span className="text-neon-cyan">LOG</span> BIO-FUEL
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors bg-white/5 p-1.5 rounded-full"
          >
            <X size={18} />
          </button>
        </div>

        {/* TABS - Compact */}
        <div className="flex border-b border-white/10 shrink-0">
          <button 
            className={`flex-1 py-2 text-[10px] font-bold tracking-widest uppercase transition-all flex items-center justify-center gap-2 ${
               activeTab === 'food' 
                 ? 'text-neon-cyan border-b-2 border-neon-cyan bg-neon-cyan/5' 
                 : 'text-gray-500 hover:text-white hover:bg-white/5'
            }`}
            onClick={() => setActiveTab('food')}
          >
            <Utensils size={14} /> Food
          </button>
          <button 
            className={`flex-1 py-2 text-[10px] font-bold tracking-widest uppercase transition-all flex items-center justify-center gap-2 ${
               activeTab === 'liquid' 
                 ? 'text-blue-400 border-b-2 border-blue-400 bg-blue-400/5' 
                 : 'text-gray-500 hover:text-white hover:bg-white/5'
            }`}
            onClick={() => setActiveTab('liquid')}
          >
            <Droplets size={14} /> Liquid
          </button>
        </div>

        {/* Body - Flex 1 to take remaining space, overflow auto for small screens */}
        <div className="p-4 space-y-3 relative overflow-y-auto flex-1">
          
          {/* Scanning Overlay Effect */}
          {isAnalyzing && (
            <div className="absolute inset-0 z-20 bg-black/80 flex flex-col items-center justify-center backdrop-blur-sm rounded-lg">
              <div className="relative w-48 h-48 border-2 border-neon-cyan/50 rounded-lg flex items-center justify-center overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-neon-cyan shadow-[0_0_15px_#0afff0] animate-[scan_2s_ease-in-out_infinite]" style={{ animationName: 'scan' }}></div>
                {scanMode ? (
                  <Aperture size={40} className="text-green-400 animate-spin duration-[3000ms]" />
                ) : (
                  <Loader2 size={40} className="text-neon-cyan animate-spin" />
                )}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(10,255,240,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(10,255,240,0.1)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
              </div>
              <p className={`font-mono text-[10px] mt-4 animate-pulse uppercase tracking-widest ${scanMode ? 'text-green-400' : 'text-neon-cyan'}`}>
                {scanMode ? 'VISION AI // ANALYZING...' : 'AI // CALCULATING...'}
              </p>
            </div>
          )}

          {/* === TAB CONTENT: FOOD === */}
          {activeTab === 'food' && (
            <div className="space-y-3 animate-fade-in">
              {/* Input: Food Name & Camera */}
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-widest text-neon-cyan mb-1">
                  Food Source / Dish
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={foodName}
                    onChange={(e) => setFoodName(e.target.value)}
                    placeholder="e.g. Grilled Chicken Salad"
                    className="flex-1 bg-neon-card border border-white/10 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan transition-all font-sans placeholder-gray-600 h-10"
                  />
                  <button
                    onClick={handleCameraClick}
                    className="w-10 h-10 flex items-center justify-center bg-green-500/10 border border-green-500/50 rounded-lg text-green-400 hover:bg-green-500/20 hover:shadow-[0_0_15px_rgba(34,197,94,0.3)] transition-all group shrink-0"
                    title="AI Camera Analysis"
                  >
                    <Camera size={18} className="group-hover:scale-110 transition-transform" />
                  </button>
                </div>
                {fileError && (
                  <p className="text-[10px] font-mono text-red-400 mt-1">{fileError}</p>
                )}
              </div>

              {/* Input: Portion */}
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-widest text-neon-cyan mb-1">
                  Portion Size
                </label>
                <input
                  type="text"
                  value={portion}
                  onChange={(e) => setPortion(e.target.value)}
                  placeholder="e.g. 350g (total)"
                  className="w-full bg-neon-card border border-white/10 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan transition-all font-sans placeholder-gray-600 h-10"
                />
              </div>

              {/* Input: Calories */}
              <div>
                 <div className="flex justify-between items-end mb-1">
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-neon-cyan">
                      Energy Content (kcal)
                    </label>
                    {aiCalculated && (
                      <span className="text-[10px] text-green-400 flex items-center gap-1 font-bold animate-fade-in">
                        <Sparkles size={10} /> {scanMode ? 'VISION' : 'ESTIMATED'}
                      </span>
                    )}
                 </div>
                 
                 <div className="flex gap-2 h-10">
                   <div className="relative flex-1 h-full">
                      <input
                        type="number"
                        value={calories}
                        onChange={(e) => {
                          setCalories(e.target.value === '' ? '' : Number(e.target.value));
                          setAiCalculated(false);
                          setLastAiMethod(null);
                        }}
                        placeholder="0"
                        className={`w-full h-full bg-neon-card border rounded-lg p-2 text-sm text-white focus:outline-none focus:ring-1 transition-all font-sans placeholder-gray-600 ${
                          aiCalculated 
                            ? 'border-green-500/50 shadow-[0_0_10px_rgba(34,197,94,0.2)] text-green-300 font-bold' 
                            : 'border-white/10 focus:border-neon-cyan focus:ring-neon-cyan'
                        }`}
                      />
                      <span className="absolute right-3 top-2.5 text-[10px] text-gray-500 font-mono">kcal</span>
                   </div>

                   <button
                     onClick={handleAnalyze}
                     disabled={!foodName}
                     className={`px-3 rounded-lg flex items-center gap-1 font-bold text-[10px] transition-all uppercase tracking-wide border shrink-0 ${
                       !foodName 
                         ? 'bg-gray-800 text-gray-500 border-transparent cursor-not-allowed'
                         : 'bg-neon-cyan/10 text-neon-cyan border-neon-cyan/30 hover:bg-neon-cyan/20 hover:border-neon-cyan hover:shadow-[0_0_15px_rgba(10,255,240,0.3)]'
                     }`}
                   >
                     <Sparkles size={14} />
                     <span>Calc</span>
                   </button>
                 </div>
              </div>

              {/* Macronutrients (PROTEIN, CARBS, FATS) */}
              <div className="grid grid-cols-3 gap-2">
                 <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1 flex items-center gap-1">
                       <Zap size={10} className="text-red-400"/> Protein (g)
                    </label>
                    <input
                        type="number"
                        value={protein}
                        onChange={(e) => setProtein(e.target.value === '' ? '' : Number(e.target.value))}
                        placeholder="0"
                        className="w-full h-10 bg-gray-900/50 border border-white/10 rounded-lg p-2 text-white text-sm focus:border-red-400 focus:outline-none"
                    />
                 </div>
                 <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1 flex items-center gap-1">
                       <Leaf size={10} className="text-green-400"/> Carbs (g)
                    </label>
                     <input
                        type="number"
                        value={carbs}
                        onChange={(e) => setCarbs(e.target.value === '' ? '' : Number(e.target.value))}
                        placeholder="0"
                        className="w-full h-10 bg-gray-900/50 border border-white/10 rounded-lg p-2 text-white text-sm focus:border-green-400 focus:outline-none"
                    />
                 </div>
                 <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1 flex items-center gap-1">
                       <Droplets size={10} className="text-yellow-400"/> Fats (g)
                    </label>
                     <input
                        type="number"
                        value={fats}
                        onChange={(e) => setFats(e.target.value === '' ? '' : Number(e.target.value))}
                        placeholder="0"
                        className="w-full h-10 bg-gray-900/50 border border-white/10 rounded-lg p-2 text-white text-sm focus:border-yellow-400 focus:outline-none"
                    />
                 </div>
              </div>
            </div>
          )}

          {/* === TAB CONTENT: LIQUID === */}
          {activeTab === 'liquid' && (
             <div className="space-y-3 animate-fade-in">
                
                {/* Liquid Type Toggle */}
                <div className="flex gap-3">
                   <button 
                     onClick={() => handleLiquidTypeChange('water')}
                     className={`flex-1 p-2 rounded-lg border flex flex-col items-center gap-1 transition-all ${
                       liquidType === 'water' 
                         ? 'bg-blue-500/20 border-blue-400 text-white shadow-[0_0_10px_rgba(96,165,250,0.3)]' 
                         : 'bg-gray-800 border-white/5 text-gray-500 hover:bg-white/5'
                     }`}
                   >
                      <GlassWater size={18} className={liquidType === 'water' ? 'text-blue-400' : 'text-gray-500'} />
                      <span className="text-[10px] font-bold uppercase">Water</span>
                   </button>
                   <button 
                     onClick={() => handleLiquidTypeChange('other')}
                     className={`flex-1 p-2 rounded-lg border flex flex-col items-center gap-1 transition-all ${
                       liquidType === 'other' 
                         ? 'bg-purple-500/20 border-purple-400 text-white shadow-[0_0_10px_rgba(192,132,252,0.3)]' 
                         : 'bg-gray-800 border-white/5 text-gray-500 hover:bg-white/5'
                     }`}
                   >
                      <Coffee size={18} className={liquidType === 'other' ? 'text-purple-400' : 'text-gray-500'} />
                      <span className="text-[10px] font-bold uppercase">Other Drink</span>
                   </button>
                </div>

                {/* Drink Name */}
                <div>
                   <label className="block text-[10px] font-mono uppercase tracking-widest text-blue-400 mb-1">
                      Source / Drink
                   </label>
                   <input
                      type="text"
                      value={drinkName}
                      onChange={(e) => {
                          setLiquidType('other');
                          setDrinkName(e.target.value);
                      }} // Switch to other if typing
                      readOnly={liquidType === 'water'}
                      className={`w-full border rounded-lg p-2 text-sm text-white focus:outline-none transition-all font-sans h-10 ${
                         liquidType === 'water' 
                           ? 'bg-gray-900 border-white/5 text-gray-400 cursor-not-allowed' 
                           : 'bg-neon-card border-white/10 focus:border-blue-400 focus:ring-1 focus:ring-blue-400'
                      }`}
                   />
                </div>

                {/* Quantity */}
                <div>
                   <label className="block text-[10px] font-mono uppercase tracking-widest text-blue-400 mb-1">
                      Quantity
                   </label>
                   <div className="relative h-10">
                      <input
                        type="number"
                        value={drinkVolume}
                        onChange={(e) => setDrinkVolume(e.target.value === '' ? '' : Number(e.target.value))}
                        placeholder="e.g. 250"
                        className="w-full h-full bg-neon-card border border-white/10 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-all font-sans placeholder-gray-600"
                      />
                      <span className="absolute right-3 top-2.5 text-[10px] text-gray-500 font-mono">ml</span>
                   </div>
                </div>

                {/* Calories (For Drinks) */}
                <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-blue-400 mb-1">
                      Energy (kcal)
                    </label>
                    <div className="flex gap-2 h-10">
                      <div className="relative flex-1 h-full">
                          <input
                            type="number"
                            value={drinkCalories}
                            onChange={(e) => {
                              setDrinkCalories(e.target.value === '' ? '' : Number(e.target.value));
                              setLastAiMethod(null);
                            }}
                            disabled={liquidType === 'water'}
                            placeholder="0"
                            className={`w-full h-full border rounded-lg p-2 text-sm text-white focus:outline-none transition-all font-sans ${
                              liquidType === 'water'
                                ? 'bg-gray-900 border-white/5 text-gray-500 cursor-not-allowed'
                                : 'bg-neon-card border-white/10 focus:border-blue-400 focus:ring-1 focus:ring-blue-400'
                            }`}
                          />
                          <span className="absolute right-3 top-2.5 text-[10px] text-gray-500 font-mono">kcal</span>
                      </div>
                      
                      {liquidType === 'other' && (
                         <button
                           onClick={handleAnalyzeDrink}
                           disabled={!drinkName}
                           className="px-3 rounded-lg flex items-center gap-1 font-bold text-[10px] transition-all uppercase tracking-wide border bg-purple-500/10 text-purple-400 border-purple-500/30 hover:bg-purple-500/20 hover:border-purple-500 shrink-0"
                         >
                           <Sparkles size={14} />
                           <span>AI Calc</span>
                         </button>
                      )}
                    </div>
                </div>

             </div>
          )}

        </div>

        {/* Footer - Compact */}
        <div className="p-3 border-t border-white/10 bg-gray-900/50 flex gap-2 shrink-0">
          <button 
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition-colors text-xs font-bold uppercase tracking-wider"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            disabled={(activeTab === 'food' && (!foodName || calories === '')) || (activeTab === 'liquid' && (!drinkName || drinkVolume === ''))}
            className={`flex-[2] py-2.5 rounded-lg font-bold uppercase tracking-wider shadow-[0_0_15px_rgba(10,255,240,0.3)] transition-all disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed flex items-center justify-center gap-2 text-xs ${
               activeTab === 'food' 
                 ? 'bg-neon-cyan text-black hover:bg-cyan-300' 
                 : 'bg-blue-500 text-white hover:bg-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.3)]'
            }`}
          >
            <Check size={16} />
            {activeTab === 'food' ? 'Save Food' : 'Log Liquid'}
          </button>
        </div>
        
        {/* CSS for Scan Animation */}
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes scan {
            0% { top: 0%; opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { top: 100%; opacity: 0; }
          }
        `}} />

      </div>
    </div>
  );
};