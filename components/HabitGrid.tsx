import React, { useRef, useEffect } from 'react';
import { Habit } from '../types';
import { format, getDate, isToday, isWeekend } from 'date-fns';
import { Check, Plus, Trash2 } from 'lucide-react';

interface HabitGridProps {
  habits: Habit[];
  daysInMonth: Date[];
  completions: Record<string, string[]>; // date -> habitIds
  onToggle: (habitId: string, date: string) => void;
  onDayClick: (date: string) => void;
  onAddHabit: () => void;
  onDeleteHabit: (id: string) => void;
}

export const HabitGrid: React.FC<HabitGridProps> = ({
  habits,
  daysInMonth,
  completions,
  onToggle,
  onDayClick,
  onAddHabit,
  onDeleteHabit
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const todayRef = useRef<HTMLDivElement>(null);

  // Scroll to today on initial mount
  useEffect(() => {
    if (todayRef.current && scrollContainerRef.current) {
      todayRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    }
  }, [daysInMonth]);

  const isCompleted = (habitId: string, date: string) => {
    const list = completions[date] || [];
    return list.includes(habitId);
  };

  return (
    <div className="flex flex-col flex-1 h-full bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden relative">
      {/* CSS Grid Container */}
      <div 
        className="grid overflow-auto h-full w-full custom-scrollbar"
        style={{ 
          gridTemplateColumns: `minmax(200px, auto) repeat(${daysInMonth.length}, 52px)`,
          gridTemplateRows: `64px repeat(${Math.max(habits.length, 1)}, 60px)`
        }}
      >
        {/* --- TOP LEFT CORNER (Fixed) --- */}
        <div className="sticky left-0 top-0 z-40 bg-gradient-to-r from-slate-50 to-white border-r border-b border-slate-200 flex items-center justify-between px-6 shadow-sm">
          <span className="font-bold text-slate-800 text-lg tracking-tight">Habits</span>
          <button 
            onClick={onAddHabit}
            className="text-blue-600 bg-gradient-to-br from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 p-2 rounded-lg transition-all shadow-sm border border-blue-100"
            title="Add New Habit"
          >
            <Plus size={20} strokeWidth={2.5}/>
          </button>
        </div>

        {/* --- DATE HEADERS (Sticky Top) --- */}
        {daysInMonth.map((date) => {
          const isCurrentDay = isToday(date);
          const isWknd = isWeekend(date);
          const dateStr = date.toISOString().split('T')[0];
          
          return (
            <div 
              key={`header-${dateStr}`}
              ref={isCurrentDay ? todayRef : null}
              onClick={() => onDayClick(dateStr)}
              className={`sticky top-0 z-30 border-b border-r border-slate-100 flex flex-col items-center justify-center cursor-pointer select-none transition-all duration-200 ${
                isCurrentDay 
                  ? 'bg-gradient-to-b from-blue-500 to-indigo-500 text-white shadow-md' 
                  : 'bg-gradient-to-b from-white to-slate-50 hover:from-slate-50 hover:to-slate-100'
              }`}
            >
              <span className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${
                isCurrentDay 
                  ? 'text-blue-100' 
                  : isWknd 
                    ? 'text-slate-400' 
                    : 'text-slate-500'
              }`}>
                {format(date, 'EEE')}
              </span>
              <span className={`text-lg font-semibold ${
                isCurrentDay 
                  ? 'text-white' 
                  : 'text-slate-700'
              }`}>
                {getDate(date)}
              </span>
              {isCurrentDay && (
                <div className="absolute -bottom-1 w-1.5 h-1.5 bg-white rounded-full mx-auto" />
              )}
            </div>
          );
        })}

        {/* --- HABIT ROWS --- */}
        {habits.map((habit) => (
          <React.Fragment key={habit.id}>
            {/* Habit Name (Sticky Left) */}
            <div className="group sticky left-0 z-20 bg-gradient-to-r from-white to-slate-50 border-r border-b border-slate-100 px-6 flex items-center justify-between transition-all hover:from-slate-50 hover:to-slate-100">
              <span className="truncate font-medium text-slate-700 text-sm">{habit.name}</span>
              <button 
                onClick={() => onDeleteHabit(habit.id)}
                className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all p-1 rounded-full hover:bg-red-50"
                title="Archive/Delete Habit"
              >
                <Trash2 size={14} />
              </button>
            </div>

            {/* Checkboxes */}
            {daysInMonth.map((date) => {
              const dateStr = date.toISOString().split('T')[0];
              const completed = isCompleted(habit.id, dateStr);
              const isCurrentDay = isToday(date);
              const isWknd = isWeekend(date);
              
              return (
                <div 
                  key={`${habit.id}-${dateStr}`}
                  onClick={() => onToggle(habit.id, dateStr)}
                  className={`relative border-r border-b border-slate-100 flex items-center justify-center cursor-pointer transition-all duration-200 ${
                    isCurrentDay 
                      ? 'bg-blue-50/40' 
                      : 'bg-white'
                  } ${
                    isWknd && !isCurrentDay 
                      ? 'bg-slate-50/40' 
                      : ''
                  } hover:bg-blue-50`}
                >
                  {/* Vertical Highlight Line for Today */}
                  {isCurrentDay && (
                    <div className="absolute inset-y-0 left-0 w-[2px] bg-gradient-to-b from-blue-400 to-indigo-400 pointer-events-none" />
                  )}
                  {isCurrentDay && (
                    <div className="absolute inset-y-0 right-0 w-[2px] bg-gradient-to-b from-blue-400 to-indigo-400 pointer-events-none" />
                  )}
                  
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300 ease-out shadow-sm ${
                    completed 
                      ? 'bg-gradient-to-br from-blue-500 to-indigo-500 text-white scale-100 shadow-blue-200' 
                      : 'bg-white border-2 border-slate-200 text-transparent scale-90 hover:border-blue-300 hover:scale-95'
                  }`}>
                    <Check size={18} strokeWidth={3.5} />
                  </div>
                </div>
              );
            })}
          </React.Fragment>
        ))}

        {/* Empty State */}
        {habits.length === 0 && (
          <div className="col-span-full row-start-2 flex flex-col items-center justify-center p-12 text-center">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-2xl mb-5 shadow-sm">
              <Plus size={36} className="text-blue-500 mx-auto" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">No habits tracked yet</h3>
            <p className="text-slate-500 max-w-xs mx-auto mb-7">Start building your routine by adding your first habit.</p>
            <button 
              onClick={onAddHabit}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all font-medium shadow-lg shadow-blue-200"
            >
              Add First Habit
            </button>
          </div>
        )}
      </div>
    </div>
  );
};