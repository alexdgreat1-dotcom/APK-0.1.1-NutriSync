import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

const BioSynthesisView: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1;
      });
    }, 30);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-screen w-screen bg-black flex flex-col items-center justify-center overflow-hidden relative">
      {/* Background Matrix Effect */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
           style={{backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(0,255,153,0.2) 1px, transparent 0)', backgroundSize: '32px 32px'}}>
      </div>

      {/* DNA Helix Animation */}
      <div className="relative w-64 h-96 flex items-center justify-center">
        {[...Array(20)].map((_, i) => (
          <React.Fragment key={i}>
            <motion.div
              className="absolute w-3 h-3 bg-neonGreen rounded-full shadow-[0_0_10px_#00FF9F]"
              animate={{
                x: Math.sin(i * 0.5 + progress * 0.1) * 60,
                y: i * 20 - 200,
                scale: Math.cos(i * 0.5 + progress * 0.1) * 0.5 + 1,
                opacity: Math.cos(i * 0.5 + progress * 0.1) * 0.5 + 0.5,
              }}
              transition={{ duration: 0, ease: "linear" }}
            />
            <motion.div
              className="absolute w-3 h-3 bg-neonBlue rounded-full shadow-[0_0_10px_#00F3FF]"
              animate={{
                x: Math.sin(i * 0.5 + progress * 0.1 + Math.PI) * 60,
                y: i * 20 - 200,
                scale: Math.cos(i * 0.5 + progress * 0.1 + Math.PI) * 0.5 + 1,
                opacity: Math.cos(i * 0.5 + progress * 0.1 + Math.PI) * 0.5 + 0.5,
              }}
              transition={{ duration: 0, ease: "linear" }}
            />
            {/* Connecting Line */}
            <motion.div
              className="absolute h-[1px] bg-white/20"
              animate={{
                width: Math.abs(Math.sin(i * 0.5 + progress * 0.1) - Math.sin(i * 0.5 + progress * 0.1 + Math.PI)) * 60,
                x: (Math.sin(i * 0.5 + progress * 0.1) + Math.sin(i * 0.5 + progress * 0.1 + Math.PI)) * 30,
                y: i * 20 - 200,
              }}
              transition={{ duration: 0, ease: "linear" }}
            />
          </React.Fragment>
        ))}
      </div>

      {/* Synthesis Text */}
      <div className="mt-12 text-center z-10">
        <h2 className="text-xl font-mono font-black tracking-[0.4em] text-white mb-2">BIO_SYNTHESIS_IN_PROGRESS</h2>
        <div className="w-64 h-1 bg-white/10 rounded-full overflow-hidden mx-auto mb-4">
          <motion.div 
            className="h-full bg-neonGreen shadow-[0_0_15px_#00FF9F]"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] font-mono text-neonGreen/60 tracking-widest">
          <span>{progress}%_COMPLETE</span>
          <span className="animate-pulse">ANALYZING_GENOME...</span>
        </div>
      </div>

      {/* Terminal Logs */}
      <div className="absolute bottom-12 left-12 right-12 h-24 overflow-hidden pointer-events-none">
        <div className="text-[8px] font-mono text-white/20 space-y-1">
          <p>[SYS]: INITIALIZING_NEURAL_MAPPING...</p>
          <p>[DATA]: CALIBRATING_METABOLIC_ENGINE: 2714 KCAL_TARGET</p>
          <p>[BIO]: [SYNTHESIZING_MACROS...]</p>
          <p>[LINK]: ESTABLISHING_BIO_TIMELINE_SYNC...</p>
          <p>[WARN]: ADRENALINE_SPIKE_DETECTED_DURING_CALIBRATION</p>
          <p>[SYS]: OPTIMIZING_NUTRIENT_ABSORPTION_VECTORS...</p>
        </div>
      </div>
    </div>
  );
};

export default BioSynthesisView;
