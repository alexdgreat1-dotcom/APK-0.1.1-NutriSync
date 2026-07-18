import React, { useEffect, useState } from 'react';

export const Confetti: React.FC = () => {
  const [particles] = useState(() => {
    const colors = ['#0afff0', '#bc13fe', '#00f3ff', '#ffffff'];
    return Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100, // %
      y: Math.random() * 100, // %
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: `${Math.random() * 0.5}s`,
    }));
  });

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute w-2 h-2 rounded-full animate-ping"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            backgroundColor: p.color,
            animationDuration: '1s',
            animationDelay: p.delay,
            opacity: 0
          }}
        />
      ))}
    </div>
  );
};