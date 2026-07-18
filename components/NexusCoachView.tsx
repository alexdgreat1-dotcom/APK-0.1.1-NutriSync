import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send } from 'lucide-react';
import { ChatMessage } from '../types';

interface NexusCoachViewProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onSend: (text: string) => void;
}

const QUICK_PROMPTS = [
  'Dame una receta para hoy',
  '¿Cómo va mi progreso?',
  'Consejo de entrenamiento',
];

export const NexusCoachView: React.FC<NexusCoachViewProps> = ({ messages, isLoading, onSend }) => {
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isLoading]);

  const submit = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setDraft('');
  };

  return (
    <div className="bg-cyber-engineered min-h-screen text-white flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-3 p-6 pb-4 shrink-0">
        <div className="p-2 rounded-xl bg-neonGreen/10 border border-neonGreen/20">
          <Sparkles className="text-neonGreen" size={20} />
        </div>
        <div>
          <h1 className="text-lg font-futuristic text-white tracking-widest uppercase">NEXUS_COACH</h1>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-neonGreen animate-pulse shadow-neon-green" />
            <span className="text-[9px] font-mono text-neonGreen/70 uppercase tracking-[0.2em]">Online</span>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 space-y-4 pb-40">
        {messages.length === 0 && (
          <div className="space-y-6 pt-4">
            <div className="glass-panel-cyan p-4 rounded-2xl border-neonGreen/20">
              <p className="text-xs text-white/70 leading-relaxed font-sans">
                Bienvenido a NEXUS_COACH. Puedo ayudarte con bioenergética, entrenamiento, recetas ajustadas a tus macros, y dudas sobre tu progreso.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => submit(prompt)}
                  className="text-left text-xs font-mono text-neonGreen/80 border border-neonGreen/20 bg-neonGreen/5 rounded-xl px-4 py-3 hover:bg-neonGreen/10 hover:border-neonGreen/40 transition-all"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-xs leading-relaxed font-sans ${
                msg.role === 'user'
                  ? 'bg-surgicalBlue/20 border border-surgicalBlue/30 text-white'
                  : 'bg-neonGreen/5 border border-neonGreen/20 text-white/90'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-neonGreen/5 border border-neonGreen/20 rounded-2xl px-4 py-3">
              <span className="text-[10px] font-mono text-neonGreen/60 uppercase tracking-widest animate-pulse">
                NEXUS_PROCESSING...
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Input Bar */}
      <div className="fixed bottom-24 left-0 right-0 px-6">
        <div className="glass-panel-cyan rounded-2xl p-2 flex items-center gap-2 border-white/10">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') submit(draft); }}
            placeholder="Pregúntale algo a Nexus..."
            disabled={isLoading}
            className="flex-1 bg-transparent outline-none text-sm text-white font-sans px-3 disabled:opacity-50"
          />
          <button
            onClick={() => submit(draft)}
            disabled={isLoading || !draft.trim()}
            className="w-10 h-10 shrink-0 rounded-xl bg-neonGreen/20 border border-neonGreen/40 flex items-center justify-center text-neonGreen hover:bg-neonGreen hover:text-black transition-all disabled:opacity-30 disabled:hover:bg-neonGreen/20 disabled:hover:text-neonGreen"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
