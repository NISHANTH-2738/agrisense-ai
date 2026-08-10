import { create } from 'zustand';

export interface DashboardSummary {
  totalSensors: number;
  activeAlerts: number;
  avgTemperature: number;
  avgHumidity: number;
  avgSoilMoisture: number;
  farmHealthScore: number;
  systemHealth: string;
}

interface DashboardState {
  summary: DashboardSummary | null;
  isLoading: boolean;
  error: string | null;
  
  setSummary: (summary: DashboardSummary) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  summary: null,
  isLoading: false,
  error: null,
  
  setSummary: (summary) => set({ summary }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));
