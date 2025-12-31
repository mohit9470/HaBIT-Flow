import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { Habit, AppData } from '../types';
import { eachDayOfInterval, endOfMonth, startOfMonth, format, isSameDay, getDay } from 'date-fns';
import { Flame, CheckCircle, TrendingUp, Calendar } from 'lucide-react';

interface AnalyzerProps {
  currentDate: Date;
  data: AppData;
}

export const Analyzer: React.FC<AnalyzerProps> = ({ currentDate, data }) => {
  const start = startOfMonth(currentDate);
  const end = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start, end });

  // --- 1. Monthly Progress Trend (Line Chart) ---
  const progressData = daysInMonth.map(day => {
    const dateStr = day.toISOString().split('T')[0];
    const completedIds = data.completions[dateStr] || [];
    const totalHabits = data.habits.length;
    const percentage = totalHabits === 0 ? 0 : Math.round((completedIds.length / totalHabits) * 100);
    return {
      day: format(day, 'd'),
      percentage,
      dateStr
    };
  });

  // --- 2. Habit Consistency (Bar Chart) ---
  const consistencyData = data.habits.map(habit => {
    let count = 0;
    daysInMonth.forEach(day => {
      const dateStr = day.toISOString().split('T')[0];
      if (data.completions[dateStr]?.includes(habit.id)) {
        count++;
      }
    });
    return {
      name: habit.name,
      count,
      percentage: (count / daysInMonth.length) * 100
    };
  }).sort((a, b) => b.count - a.count);

  // --- 3. Day of Week Performance (Bar Chart) ---
  const dayOfWeekCounts = [0, 0, 0, 0, 0, 0, 0]; // Sun, Mon, Tue...
  const dayOfWeekTotals = [0, 0, 0, 0, 0, 0, 0]; // Track how many Mondays passed, etc

  daysInMonth.forEach(day => {
    const dayIndex = getDay(day); // 0 = Sun
    const dateStr = day.toISOString().split('T')[0];
    const completedCount = data.completions[dateStr]?.length || 0;
    // Only count if there were habits to do
    if (data.habits.length > 0) {
      dayOfWeekCounts[dayIndex] += completedCount;
      dayOfWeekTotals[dayIndex] += data.habits.length;
    }
  });

  const weeklyPerformanceData = [
    { name: 'Sun', value: 0 },
    { name: 'Mon', value: 0 },
    { name: 'Tue', value: 0 },
    { name: 'Wed', value: 0 },
    { name: 'Thu', value: 0 },
    { name: 'Fri', value: 0 },
    { name: 'Sat', value: 0 }
  ].map((d, i) => {
    // Avoid div by zero
    const total = dayOfWeekTotals[i];
    const val = total === 0 ? 0 : Math.round((dayOfWeekCounts[i] / total) * 100);
    return {
      name: d.name,
      value: val
    };
  });

  // --- 4. Streak & Summary Stats ---
  let currentStreak = 0;
  const today = new Date();
  const checkDate = new Date(today);
  for (let i = 0; i < 365; i++) {
    const dateStr = checkDate.toISOString().split('T')[0];
    const completedToday = data.completions[dateStr] || [];
    const totalHabits = data.habits.length;
    if (totalHabits === 0) break;
    if (checkDate > today) {
      checkDate.setDate(checkDate.getDate() - 1);
      continue;
    }
    if (completedToday.length === totalHabits && totalHabits > 0) {
      currentStreak++;
    } else if (isSameDay(checkDate, today) && completedToday.length < totalHabits) {
      // Current day incomplete doesn't break yesterday's streak
    } else {
      break;
    }
    checkDate.setDate(checkDate.getDate() - 1);
  }

  // Calculate Monthly Average
  const monthlyTotalCompletions = progressData.reduce((acc, curr) => acc + curr.percentage, 0);
  const monthlyAverage = Math.round(monthlyTotalCompletions / daysInMonth.length);

  // Total Habits Done (Absolute Number)
  const totalDoneAbsolute = daysInMonth.reduce((acc, day) => {
    const dateStr = day.toISOString().split('T')[0];
    return acc + (data.completions[dateStr]?.length || 0);
  }, 0);

  return (
    <div className="space-y-6 pb-20 p-2">
      {/* --- Summary Cards --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Streak Card */}
        <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl p-6 text-white shadow-xl shadow-orange-200/30 relative overflow-hidden group transition-transform hover:scale-[1.02]">
          <div className="relative z-10">
            <h3 className="text-orange-100 text-sm font-medium mb-1 flex items-center gap-2">
              <Flame size={16} />
              Current Streak
            </h3>
            <p className="text-4xl font-bold tracking-tight mt-2">{currentStreak} <span className="text-lg font-normal opacity-80">days</span></p>
          </div>
          <Flame className="absolute right-4 bottom-4 text-white opacity-20 group-hover:scale-110 transition-transform duration-500" size={64} />
        </div>

        {/* Completion Rate Card */}
        <div className="bg-gradient-to-br from-white to-slate-50 rounded-2xl p-6 border border-slate-200 shadow-lg shadow-slate-200/20 relative overflow-hidden transition-transform hover:scale-[1.02]">
          <h3 className="text-slate-600 text-sm font-medium mb-1 flex items-center gap-2">
            <TrendingUp size={16} />
            Monthly Average
          </h3>
          <p className="text-4xl font-bold text-slate-800 tracking-tight mt-2">{monthlyAverage}%</p>
          <div className="absolute right-0 bottom-0 p-4 opacity-5">
            <TrendingUp size={80} />
          </div>
        </div>

        {/* Total Done Card */}
        <div className="bg-gradient-to-br from-white to-slate-50 rounded-2xl p-6 border border-slate-200 shadow-lg shadow-slate-200/20 relative overflow-hidden transition-transform hover:scale-[1.02]">
          <h3 className="text-slate-600 text-sm font-medium mb-1 flex items-center gap-2">
            <CheckCircle size={16} />
            Habits Completed
          </h3>
          <p className="text-4xl font-bold text-blue-600 tracking-tight mt-2">{totalDoneAbsolute}</p>
          <div className="absolute right-0 bottom-0 p-4 opacity-5">
            <CheckCircle size={80} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* --- Monthly Progress Line Chart --- */}
        <div className="bg-gradient-to-br from-white to-slate-50 p-6 rounded-2xl shadow-lg border border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-slate-800 font-bold text-lg">Consistency Trend</h3>
            <div className="px-3 py-1 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 text-xs font-bold rounded-full uppercase border border-green-200">
              {format(currentDate, 'MMMM')}
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={progressData}>
                <defs>
                  <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 11}} 
                  interval={4} 
                  padding={{ left: 10, right: 10 }} 
                />
                <YAxis 
                  domain={[0, 100]} 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 11}} 
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', 
                    backgroundColor: '#1e293b', 
                    color: '#fff' 
                  }} 
                  itemStyle={{ color: '#fff' }} 
                  labelStyle={{ color: '#94a3b8', marginBottom: '4px' }} 
                  cursor={{stroke: '#e2e8f0', strokeWidth: 1, strokeDasharray: '4 4'}}
                  formatter={(value) => [`${value}%`, 'Completion']}
                />
                <Line 
                  type="monotone" 
                  dataKey="percentage" 
                  stroke="#3b82f6" 
                  strokeWidth={3} 
                  dot={false} 
                  activeDot={{r: 6, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2}} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* --- Weekly Performance Bar Chart --- */}
        <div className="bg-gradient-to-br from-white to-slate-50 p-6 rounded-2xl shadow-lg border border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-slate-800 font-bold text-lg">Weekly Performance</h3>
            <span className="text-slate-400 text-xs font-medium">AVG % BY DAY</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyPerformanceData} barSize={32}>
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}} 
                />
                <YAxis 
                  domain={[0, 100]} 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 11}} 
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip 
                  cursor={{fill: '#f1f5f9'}} 
                  contentStyle={{ 
                    borderRadius: '8px', 
                    border: 'none', 
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    backgroundColor: '#fff',
                    color: '#334155'
                  }} 
                  formatter={(value) => [`${value}%`, 'Completion']}
                />
                <Bar dataKey="value" radius={[6, 6, 6, 6]}>
                  {weeklyPerformanceData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.value > 80 ? '#22c55e' : '#3b82f6'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* --- Habit Consistency List --- */}
      <div className="bg-gradient-to-br from-white to-slate-50 p-6 rounded-2xl shadow-lg border border-slate-200">
        <h3 className="text-slate-800 font-bold text-lg mb-6">Habit Ranking</h3>
        <div className="space-y-4">
          {consistencyData.length === 0 && <p className="text-slate-400 text-sm italic">No data to display.</p>}
          {consistencyData.map((item, idx) => (
            <div key={idx} className="group flex items-center gap-4">
              <span className="w-6 text-slate-400 font-mono text-sm">{idx + 1}</span>
              <div className="flex-1">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-700 font-medium group-hover:text-blue-600 transition-colors">{item.name}</span>
                  <span className="text-slate-500 font-medium">{Math.round(item.percentage)}%</span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{ 
                      width: `${item.percentage}%`, 
                      backgroundColor: item.percentage > 80 ? '#22c55e' : item.percentage > 50 ? '#3b82f6' : '#94a3b8' 
                    }} 
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};