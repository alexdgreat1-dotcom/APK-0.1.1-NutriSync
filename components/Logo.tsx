import React from 'react';

interface LogoProps {
  className?: string;
  textClassName?: string;
  showText?: boolean;
  layout?: 'horizontal' | 'vertical';
}

export const Logo: React.FC<LogoProps> = ({ 
  className = "w-12 h-12", 
  textClassName = "text-2xl", 
  showText = true,
  layout = 'horizontal'
}) => {
  const isVertical = layout === 'vertical';

  return (
    <div className={`flex ${isVertical ? 'flex-col' : 'flex-row'} items-center ${isVertical ? 'gap-4' : 'gap-3'} select-none`}>
      <div className={`relative ${className} shrink-0`}>
        {/* 
          Bio-Digital Logo v2.0
          Description: Circular design integrating a stylized green leaf and a blue apple, 
          connected by a heartbeat pulse and surrounded by a tech circuit.
        */}
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_15px_rgba(0,168,150,0.3)]" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="circuitGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00A896" />
              <stop offset="100%" stopColor="#0afff0" />
            </linearGradient>
            <linearGradient id="appleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" /> {/* Blue */}
              <stop offset="100%" stopColor="#06b6d4" /> {/* Cyan */}
            </linearGradient>
            <linearGradient id="leafGradient" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#84cc16" /> {/* Lime */}
              <stop offset="100%" stopColor="#22c55e" /> {/* Green */}
            </linearGradient>
             <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          
          {/* --- Technological Circuit Ring --- */}
          <circle cx="50" cy="50" r="46" stroke="url(#circuitGradient)" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="10 6" opacity="0.8" />
          
          {/* Circuit Nodes */}
          <circle cx="50" cy="4" r="2.5" fill="#0afff0" filter="url(#glow)" />
          <circle cx="96" cy="50" r="2.5" fill="#00A896" />
          <circle cx="50" cy="96" r="2.5" fill="#00A896" />
          <circle cx="4" cy="50" r="2.5" fill="#00A896" />
          
          {/* Connecting Lines */}
          <path d="M50 4 L50 12" stroke="#0afff0" strokeWidth="1.5" />
          <path d="M96 50 L88 50" stroke="#00A896" strokeWidth="1.5" />
          <path d="M50 96 L50 88" stroke="#00A896" strokeWidth="1.5" />
          <path d="M4 50 L12 50" stroke="#00A896" strokeWidth="1.5" />

          {/* --- Organic Core --- */}
          <g transform="translate(0, 2)">
            {/* Green Leaf (Left Side) */}
            {/* Curve starts top center, goes wide left, comes back to bottom center */}
            <path 
              d="M50 20 Q 15 20, 15 55 Q 15 80, 50 85" 
              fill="url(#leafGradient)" 
              stroke="none"
            />
            
            {/* Blue Apple (Right Side) */}
            {/* Curve starts top center (dipped), goes wide right, comes back to bottom center */}
            <path 
              d="M50 25 Q 55 20, 60 25 Q 85 25, 85 50 Q 85 80, 50 85" 
              fill="url(#appleGradient)" 
              stroke="none"
            />
            
            {/* Small Apple Leaf/Stem Detail on top right */}
             <path 
              d="M58 24 Q 65 10, 75 18 Q 65 24, 58 24" 
              fill="#84cc16" 
            />
          </g>

          {/* --- Pulse Line (The Sync) --- */}
          {/* White heartbeat line crossing both organic elements */}
          <path 
            d="M20 56 L 35 56 L 42 42 L 52 70 L 62 48 L 68 56 L 80 56" 
            stroke="#ffffff" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            filter="url(#glow)"
            className="drop-shadow-md"
          />
          
        </svg>
      </div>
      
      {showText && (
        <div className={`font-sans font-bold tracking-tighter text-white ${textClassName} flex items-baseline`}>
          Nutri<span className="text-neon-cyan">Sync</span>
        </div>
      )}
    </div>
  );
};
