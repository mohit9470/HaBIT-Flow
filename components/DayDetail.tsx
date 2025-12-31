import React, { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import { Habit, AppData } from '../types';
import { format } from 'date-fns';
import { Check, XCircle } from 'lucide-react';

interface DayDetailProps {
  dateStr: string | null;
  data: AppData;
  onClose: () => void;
  onSaveNote: (dateStr: string, note: string) => void;
}

export const DayDetail: React.FC<DayDetailProps> = ({ dateStr, data, onClose, onSaveNote }) => {
  const [note, setNote] = useState('');

  useEffect(() => {
    if (dateStr) {
      setNote(data.notes[dateStr] || '');
    }
  }, [dateStr, data.notes]);

  if (!dateStr) return null;

  const date = new Date(dateStr);
  const completedIds = data.completions[dateStr] || [];
  const completedHabits: Habit[] = [];
  const missedHabits: Habit[] = [];

  data.habits.forEach(h => {
    if (completedIds.includes(h.id)) {
      completedHabits.push(h);
    } else {
      missedHabits.push(h);
    }
  });

  const handleSave = () => {
    onSaveNote(dateStr, note);
    onClose();
  };

  return (
    <Modal isOpen={!!dateStr} onClose={onClose} title={format(date, 'MMMM do, yyyy')}>
      <div className="space-y-6">
        {/* Stats Summary */}
        <div className="flex items-center gap-4 bg-gradient-to-r from-slate-50 to-slate-100 p-4 rounded-xl border border-slate-200">
          <div className="text-center flex-1">
            <div className="text-2xl font-bold text-green-600">{completedHabits.length}</div>
            <div className="text-xs text-gray-500 uppercase font-semibold">Done</div>
          </div>
          <div className="w-px h-8 bg-gray-200"></div>
          <div className="text-center flex-1">
            <div className="text-2xl font-bold text-red-400">{missedHabits.length}</div>
            <div className="text-xs text-gray-500 uppercase font-semibold">Missed</div>
          </div>
        </div>

        {/* Lists */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
            <Check size={16} className="text-green-500" />
            Completed
          </h4>
          {completedHabits.length === 0 && <p className="text-xs text-gray-400 italic pl-6">No habits completed.</p>}
          <ul className="space-y-1.5">
            {completedHabits.map(h => (
              <li key={h.id} className="text-sm text-gray-700 flex items-center gap-2.5 pl-6">
                <Check size={16} className="text-green-500 flex-shrink-0" />
                <span className="truncate">{h.name}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
            <XCircle size={16} className="text-red-400" />
            Missed
          </h4>
          {missedHabits.length === 0 && <p className="text-xs text-gray-400 italic pl-6">Everything done! Great job.</p>}
          <ul className="space-y-1.5">
            {missedHabits.map(h => (
              <li key={h.id} className="text-sm text-gray-500 flex items-center gap-2.5 pl-6">
                <XCircle size={16} className="text-gray-300 flex-shrink-0" />
                <span className="truncate">{h.name}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Notes */}
        <div>
          <h4 className="text-sm font-semibold text-gray-800 mb-2">Daily Note</h4>
          <textarea 
            className="w-full border border-slate-200 rounded-xl p-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none resize-none bg-slate-50 focus:bg-white transition-all shadow-sm placeholder:text-slate-400"
            rows={4} 
            placeholder="Ex: Sick day, traveling, or feeling great..." 
            value={note} 
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
        
        <button 
          onClick={handleSave}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg shadow-blue-200"
        >
          Save Note
        </button>
      </div>
    </Modal>
  );
};