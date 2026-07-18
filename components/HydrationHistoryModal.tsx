import React, { useState } from 'react';
import { X, Droplets, Trash2 } from 'lucide-react';
import { FoodEntry } from '../types';

interface HydrationHistoryModalProps {
  entries: FoodEntry[];
  onClose: () => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, volumeMl: number) => void;
}

const formatTime = (date: Date) => {
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const HydrationRow: React.FC<{
  entry: FoodEntry;
  onDelete: (id: string) => void;
  onUpdate: (id: string, volumeMl: number) => void;
}> = ({ entry, onDelete, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftValue, setDraftValue] = useState(String(entry.volumeMl ?? 0));

  const commit = () => {
    const parsed = parseInt(draftValue);
    if (!isNaN(parsed) && parsed > 0) {
      onUpdate(entry.id, parsed);
    } else {
      setDraftValue(String(entry.volumeMl ?? 0));
    }
    setIsEditing(false);
  };

  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-cyan-400/10">
      <div className="flex items-center gap-3">
        <Droplets size={16} className="text-cyan-400" />
        <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">{formatTime(entry.timestamp)}</span>
      </div>
      <div className="flex items-center gap-3">
        {isEditing ? (
          <input
            type="number"
            autoFocus
            value={draftValue}
            onChange={(e) => setDraftValue(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => { if (e.key === 'Enter') commit(); }}
            className="w-20 bg-black border border-cyan-400/50 rounded-lg px-2 py-1 text-sm font-mono text-white text-right focus:outline-none"
          />
        ) : (
          <button
            onClick={() => { setDraftValue(String(entry.volumeMl ?? 0)); setIsEditing(true); }}
            className="text-sm font-mono text-cyan-400 hover:text-white transition-colors"
          >
            {entry.volumeMl} ML
          </button>
        )}
        <button
          onClick={() => onDelete(entry.id)}
          className="text-white/20 hover:text-neonRed transition-colors p-1"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
};

export const HydrationHistoryModal: React.FC<HydrationHistoryModalProps> = ({ entries, onClose, onDelete, onUpdate }) => {
  const sorted = [...entries].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-darkNavy border border-cyan-400/30 rounded-2xl w-full max-w-md shadow-[0_0_40px_rgba(34,211,238,0.15)] relative overflow-hidden flex flex-col max-h-[80vh]">
        <div className="p-5 border-b border-white/10 flex justify-between items-center bg-black/40 shrink-0">
          <div className="flex items-center gap-2">
            <Droplets size={20} className="text-cyan-400" />
            <div>
              <h2 className="text-lg font-bold text-white tracking-wide">Hydration Log</h2>
              <p className="text-[10px] text-gray-400 font-mono uppercase tracking-widest">Edit or Remove Entries</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors bg-white/5 p-2 rounded-full">
            <X size={20} />
          </button>
        </div>

        <div className="p-5 space-y-2 overflow-y-auto">
          {sorted.length === 0 ? (
            <p className="text-center text-xs font-mono text-white/30 uppercase tracking-widest py-8">No Entries Today</p>
          ) : (
            sorted.map(entry => (
              <HydrationRow key={entry.id} entry={entry} onDelete={onDelete} onUpdate={onUpdate} />
            ))
          )}
        </div>
      </div>
    </div>
  );
};
