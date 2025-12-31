import React, { useState, useEffect, useMemo } from 'react';
import { AppData, Habit, ViewMode } from './types';
import { loadData, saveData, generateId, validateHabitName } from './services/storage';
import { HabitGrid } from './components/HabitGrid';
import { Analyzer } from './components/Analyzer';
import { DayDetail } from './components/DayDetail';
import { Modal } from './components/ui/Modal';
import { addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, format } from 'date-fns';
import { ChevronLeft, ChevronRight, BarChart2, Calendar, LayoutGrid } from 'lucide-react';
import { checkAndSendCongratulation, requestNotificationPermission } from './services/notifications';

const App: React.FC = () => {
  // State
  const [data, setData] = useState<AppData>(loadData());
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  
  // Modals
  const [isAddHabitOpen, setIsAddHabitOpen] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  
  // Derived state
  const daysInMonth = useMemo(() => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    return eachDayOfInterval({ start, end });
  }, [currentDate]);
  
  // Effects
  useEffect(() => {
    saveData(data);
  }, [data]);
  
  useEffect(() => {
    requestNotificationPermission();
    // Check if we need to send a reminder immediately (simplified "on load" check)
    // In a real app, you'd check time vs stored last_reminder timestamp
    const today = new Date().toISOString().split('T')[0];
    const completedToday = data.completions[today]?.length || 0;
    const total = data.habits.length;
    if (total > 0 && completedToday < total) {
      // Optional: Toast "Don't forget your habits!"
      // We won't annoy user with native notifications on load, just passive UI
    }
  }, []);
  
  // Handlers
  const handleToggleHabit = (habitId: string, dateStr: string) => {
    setData(prev => {
      const currentCompletions = prev.completions[dateStr] || [];
      const isCompleted = currentCompletions.includes(habitId);
      let newCompletions;
      
      if (isCompleted) {
        newCompletions = currentCompletions.filter(id => id !== habitId);
      } else {
        newCompletions = [...currentCompletions, habitId];
      }
      
      const newData = {
        ...prev,
        completions: {
          ...prev.completions,
          [dateStr]: newCompletions
        }
      };
      
      // Check for congratulation logic
      if (!isCompleted) {
        // Only check if we just COMPLETED something
        // Calculate new counts
        const completedCount = newCompletions.length;
        const total = prev.habits.length;
        
        // Store a "lastCongratulated" flag in localStorage to avoid spam if they toggle off/on
        const lastCongrat = localStorage.getItem('last_congrat_date');
        const sentDate = checkAndSendCongratulation(completedCount, total, lastCongrat);
        if (sentDate) {
          localStorage.setItem('last_congrat_date', sentDate);
        }
      }
      
      return newData;
    });
  };
  
  const handleAddHabit = () => {
    const validatedName = validateHabitName(newHabitName);
    if (!validatedName) return;
    
    const newHabit: Habit = {
      id: generateId(),
      name: validatedName,
      createdAt: new Date().toISOString(),
      archived: false
    };
    
    setData(prev => ({
      ...prev,
      habits: [...prev.habits, newHabit]
    }));
    
    setNewHabitName('');
    setIsAddHabitOpen(false);
  };
  
  const handleSaveNote = (dateStr: string, note: string) => {
    setData(prev => ({
      ...prev,
      notes: {
        ...prev.notes,
        [dateStr]: note
      }
    }));
  };
  
  const deleteHabit = (id: string) => {
    if(window.confirm("Are you sure you want to archive this habit?")) {
      setData(prev => ({
        ...prev,
        habits: prev.habits.filter(h => h.id !== id)
      }));
    }
  };
  
  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-slate-50 to-slate-100 text-slate-900 font-sans overflow-hidden">
      {/* Top Navigation Bar */}
      <header className="flex-none bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between z-40 sticky top-0 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-blue-600 to-indigo-500 text-white w-10 h-10 rounded-xl flex items-center justify-center shadow-md shadow-blue-200">
            <LayoutGrid size={22} />
          </div>
          <h1 className="font-bold text-xl tracking-tight text-slate-800">HabitFlow</h1>
        </div>
        <div className="flex items-center bg-slate-100/50 p-1 rounded-xl border border-slate-200/50 shadow-inner">
          <button 
            onClick={() => setViewMode('grid')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              viewMode === 'grid' 
                ? 'bg-white shadow-sm text-blue-600' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Calendar size={16} />
            <span className="hidden sm:inline">Journal</span>
          </button>
          <button 
            onClick={() => setViewMode('analyzer')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              viewMode === 'analyzer' 
                ? 'bg-white shadow-sm text-blue-600' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <BarChart2 size={16} />
            <span className="hidden sm:inline">Insights</span>
          </button>
        </div>
      </header>
      
      {/* Date Navigation (Only for Grid) */}
      {viewMode === 'grid' && (
        <div className="flex-none px-6 py-4 flex items-center justify-between max-w-6xl w-full mx-auto animate-in slide-in-from-top-2 fade-in-0 duration-300">
          <button 
            onClick={() => setCurrentDate(subMonths(currentDate, 1))}
            className="p-2.5 hover:bg-white hover:shadow-sm rounded-full transition-all text-slate-500 hover:text-blue-600 shadow-sm border border-slate-100"
          >
            <ChevronLeft size={24} />
          </button>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">
            {format(currentDate, 'MMMM yyyy')}
          </h2>
          <button 
            onClick={() => setCurrentDate(addMonths(currentDate, 1))}
            className="p-2.5 hover:bg-white hover:shadow-sm rounded-full transition-all text-slate-500 hover:text-blue-600 shadow-sm border border-slate-100"
          >
            <ChevronRight size={24} />
          </button>
        </div>
      )}
      
      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden flex flex-col relative w-full max-w-6xl mx-auto px-2 pb-2 md:px-6 md:pb-6">
        {viewMode === 'grid' ? (
          <HabitGrid 
            habits={data.habits} 
            daysInMonth={daysInMonth} 
            completions={data.completions} 
            onToggle={handleToggleHabit} 
            onDayClick={(d) => setSelectedDate(d)}
            onAddHabit={() => setIsAddHabitOpen(true)}
            onDeleteHabit={deleteHabit}
          />
        ) : (
          <div className="flex-1 overflow-y-auto custom-scrollbar animate-in fade-in zoom-in-95 duration-300">
            <Analyzer currentDate={currentDate} data={data} />
          </div>
        )}
      </main>
      
      {/* Add Habit Modal */}
      <Modal 
        isOpen={isAddHabitOpen} 
        onClose={() => setIsAddHabitOpen(false)}
        title="Start a New Habit"
      >
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              What do you want to achieve?
            </label>
            <input
              autoFocus
              type="text"
              className="w-full border border-slate-300 rounded-xl p-4 text-lg outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm placeholder:text-slate-400 bg-slate-50 focus:bg-white"
              placeholder="e.g., Read 10 pages, Meditate..."
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddHabit()}
              maxLength={100}
            />
            <div className="text-xs text-slate-500 mt-1 text-right">
              {newHabitName.length}/100 characters
            </div>
          </div>
          <button
            onClick={handleAddHabit}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-200 active:scale-[0.98]"
          >
            Create Habit
          </button>
        </div>
      </Modal>
      
      {/* Day Detail Modal */}
      <DayDetail 
        dateStr={selectedDate} 
        data={data} 
        onClose={() => setSelectedDate(null)} 
        onSaveNote={handleSaveNote} 
      />
    </div>
  );
};

export default App;