export interface Habit {
  id: string;
  name: string;
  createdAt: string; // ISO Date
  archived: boolean;
}

export interface AppData {
  habits: Habit[];
  // Map of date (YYYY-MM-DD) to array of completed habit IDs
  completions: Record<string, string[]>; 
  // Map of date (YYYY-MM-DD) to note string
  notes: Record<string, string>;
}

export type ViewMode = 'grid' | 'analyzer';

export interface DayStats {
  date: string;
  totalHabits: number;
  completedCount: number;
  percentage: number;
}
