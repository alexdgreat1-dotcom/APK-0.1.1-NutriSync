import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Mic, X, Check, Zap, Info, ScanLine, Volume2, History } from 'lucide-react';

const VisionScanner = () => {
  const [detectedFood, setDetectedFood] = useState<any[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Simulate camera access
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => console.error("Camera access denied", err));
    }

    // Simulate food detection
    const timer = setTimeout(() => {
      setDetectedFood([
        { id: 'CHICKEN_BREAST', weight: '150G', x: 40, y: 30 },
        { id: 'BROCCOLI_FLORETS', weight: '80G', x: 60, y: 55 },
      ]);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative w-full h-full bg-black overflow-hidden rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,1)]">
      {/* Camera Feed Placeholder */}
      <video 
        ref={videoRef}
        autoPlay 
        playsInline 
        className="w-full h-full object-cover opacity-60 grayscale brightness-125 contrast-125"
      />

      {/* Scanner Overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Laser Line */}
        <div className="absolute left-0 right-0 h-[2px] bg-neonGreen shadow-[0_0_15px_#00FF99] animate-laser z-20" />
        
        {/* Corner Brackets */}
        <div className="absolute top-8 left-8 w-12 h-12 border-t-2 border-l-2 border-neonGreen rounded-tl-xl opacity-50" />
        <div className="absolute top-8 right-8 w-12 h-12 border-t-2 border-r-2 border-neonGreen rounded-tr-xl opacity-50" />
        <div className="absolute bottom-8 left-8 w-12 h-12 border-b-2 border-l-2 border-neonGreen rounded-bl-xl opacity-50" />
        <div className="absolute bottom-8 right-8 w-12 h-12 border-b-2 border-r-2 border-neonGreen rounded-br-xl opacity-50" />

        {/* Grid Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,153,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,153,0.03)_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      {/* Floating AR Labels */}
      <AnimatePresence>
        {detectedFood.map((food) => (
          <motion.div
            key={food.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute z-30"
            style={{ left: `${food.x}%`, top: `${food.y}%` }}
          >
            <div className="relative">
              {/* Connector Line */}
              <div className="absolute -left-4 -top-4 w-4 h-4 border-l border-t border-neonGreen opacity-50" />
              
              <div className="bg-black/80 backdrop-blur-md border border-neonGreen/30 p-2 rounded-lg shadow-[0_0_20px_rgba(0,255,153,0.2)]">
                <div className="flex items-center gap-2 mb-1">
                  <Zap size={10} className="text-neonGreen" />
                  <span className="text-[9px] font-mono font-black text-neonGreen tracking-widest">
                    [FOOD_ID: {food.id} | {food.weight}]
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Info size={10} className="text-white/40" />
                  <span className="text-[9px] font-mono text-white/80 uppercase">
                    Neural_Confidence: 98.4%
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* HUD HUD Data */}
      <div className="absolute top-6 left-6 right-6 flex justify-between items-start z-40 pointer-events-none">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <ScanLine size={14} className="text-neonGreen animate-pulse" />
            <span className="text-[10px] font-mono font-bold text-neonGreen tracking-[0.2em]">VISION_SYNC_ACTIVE</span>
          </div>
          <span className="text-[8px] font-mono text-white/40">LATENCY: 12ms | RESOLUTION: 4K_RAW</span>
        </div>
        <div className="bg-black/60 backdrop-blur-sm border border-white/10 px-3 py-1 rounded-full">
          <span className="text-[10px] font-mono text-white/80">FPS: 60.0</span>
        </div>
      </div>
    </div>
  );
};

const AudioLog = () => {
  const [isListening, setIsListening] = useState(false);
  const [bars, setBars] = useState<number[]>(new Array(24).fill(10));

  useEffect(() => {
    let interval: any;
    if (isListening) {
      interval = setInterval(() => {
        setBars(new Array(24).fill(0).map(() => Math.random() * 30 + 5));
      }, 100);
    }
    return () => {
      if (interval) clearInterval(interval);
      setBars(new Array(24).fill(10));
    };
  }, [isListening]);

  return (
    <div className="flex flex-col items-center gap-12">
      <div className="relative w-48 h-48 flex items-center justify-center">
        {/* Circular Spectrogram */}
        <div className="absolute inset-0 flex items-center justify-center">
          {bars.map((height, i) => (
            <motion.div
              key={i}
              animate={{ height: isListening ? height * 1.5 : 10 }}
              style={{ 
                transform: `rotate(${i * (360 / 24)}deg) translateY(-60px)`,
                transformOrigin: 'bottom center'
              }}
              className={`absolute w-1 rounded-full transition-colors duration-300 ${isListening ? 'bg-neonPink shadow-[0_0_10px_rgba(255,0,204,0.5)]' : 'bg-white/10'}`}
            />
          ))}
        </div>

        <motion.button
          onMouseDown={() => setIsListening(true)}
          onMouseUp={() => setIsListening(false)}
          onTouchStart={() => setIsListening(true)}
          onTouchEnd={() => setIsListening(false)}
          whileTap={{ scale: 0.9 }}
          className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center transition-all duration-500 ${
            isListening 
              ? 'bg-neonPink shadow-[0_0_40px_rgba(255,0,204,0.6)]' 
              : 'bg-charcoal border border-white/10 shadow-[0_0_20px_rgba(0,0,0,0.5)]'
          }`}
        >
          <Mic size={40} className={isListening ? 'text-white' : 'text-white/40'} />
        </motion.button>
        
        {isListening && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute -bottom-16 left-1/2 -translate-x-1/2 whitespace-nowrap"
          >
            <span className="text-[10px] font-mono font-bold text-neonPink tracking-widest animate-pulse">
              [LISTENING_TO_FUEL_LOG...]
            </span>
          </motion.div>
        )}
      </div>

      <p className="text-[9px] font-mono text-white/40 uppercase tracking-[0.3em]">Hold to record bio-data</p>
    </div>
  );
};

const SmartInputSystem: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [mode, setMode] = useState<'vision' | 'audio'>('vision');

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 50 }}
      className="fixed inset-0 z-[100] bg-black p-6 flex flex-col"
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-neonGreen/10 rounded-xl border border-neonGreen/20">
            <Zap size={20} className="text-neonGreen" />
          </div>
          <div>
            <h2 className="text-xl font-futuristic font-black tracking-tighter">SMART_INPUT</h2>
            <p className="text-[9px] font-mono text-white/40 uppercase tracking-widest">Neural_Sync_Active</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-charcoal border border-white/10 flex items-center justify-center text-white/60 hover:text-white"
        >
          <X size={20} />
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="flex bg-charcoal border border-white/10 p-1 rounded-2xl mb-6">
        <button 
          onClick={() => setMode('vision')}
          className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
            mode === 'vision' ? 'bg-neonGreen text-black font-black' : 'text-white/40'
          }`}
        >
          <Camera size={18} />
          <span className="text-[10px] font-mono tracking-widest uppercase">Vision_Sync</span>
        </button>
        <button 
          onClick={() => setMode('audio')}
          className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
            mode === 'audio' ? 'bg-neonPink text-white font-black' : 'text-white/40'
          }`}
        >
          <Mic size={18} />
          <span className="text-[10px] font-mono tracking-widest uppercase">Audio_Log</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 relative mb-8 min-h-0">
        {mode === 'vision' ? (
          <VisionScanner />
        ) : (
          <div className="h-full flex flex-col items-center justify-center glass-panel-cyan p-8">
            <div className="mb-12 text-center">
              <div className="w-16 h-16 bg-neonPink/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-neonPink/20">
                <Volume2 size={32} className="text-neonPink" />
              </div>
              <h3 className="text-lg font-futuristic font-black mb-2">VOICE_RECOGNITION</h3>
              <p className="text-[10px] font-mono text-white/40 leading-relaxed max-w-[200px] mx-auto">
                Speak naturally to log your meals. Our neural engine will parse the data.
              </p>
            </div>
            <AudioLog />
          </div>
        )}
      </div>

      {/* Action Bar */}
      <div className="flex gap-4">
        <button className="flex-1 py-4 bg-charcoal border border-white/10 rounded-2xl flex items-center justify-center gap-3 text-white/60 hover:text-white transition-all">
          <History size={18} />
          <span className="text-[10px] font-mono font-bold tracking-[0.2em]">RECENT_LOGS</span>
        </button>
        <button className="flex-1 py-4 bg-neonGreen text-black rounded-2xl flex items-center justify-center gap-3 font-black shadow-[0_0_30px_rgba(0,255,153,0.3)] hover:scale-[1.02] transition-all">
          <Check size={20} />
          <span className="text-[10px] font-mono font-black tracking-[0.2em]">CONFIRM_SYNC</span>
        </button>
      </div>
    </motion.div>
  );
};

export default SmartInputSystem;
