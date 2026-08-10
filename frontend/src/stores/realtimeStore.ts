import { create } from 'zustand';
import type { NormalizedSensorReading } from '../types/sensor';

export type ConnectionStatus = 'LIVE' | 'CONNECTING' | 'RECONNECTING' | 'OFFLINE' | 'ERROR';

interface RealtimeState {
  status: ConnectionStatus;
  setStatus: (status: ConnectionStatus) => void;
  
  latestReading: NormalizedSensorReading | null;
  history: NormalizedSensorReading[]; // Bounded history for charts/feed
  
  // Appends a new reading to the start (newest first) and maintains bounded history
  addReading: (reading: NormalizedSensorReading) => void;
  
  // Replaces history entirely (used when fetching initial history via REST)
  setHistory: (readings: NormalizedSensorReading[]) => void;
}

const MAX_HISTORY = 1000;

export const useRealtimeStore = create<RealtimeState>((set) => ({
  status: 'OFFLINE',
  setStatus: (status) => set({ status }),
  
  latestReading: null,
  history: [],
  
  addReading: (reading) => set((state) => {
    // Check if we already have this reading based on ID or sourceRowId to prevent duplicates
    const isDuplicate = state.history.some(
      (h) => h.id === reading.id || (h.sourceRowId === reading.sourceRowId && h.sensorId === reading.sensorId)
    );
    
    if (isDuplicate) {
      return state;
    }
    
    const newHistory = [reading, ...state.history].slice(0, MAX_HISTORY);
    return {
      latestReading: reading,
      history: newHistory,
    };
  }),
  
  setHistory: (readings) => set({
    history: readings.slice(0, MAX_HISTORY),
    latestReading: readings[0] || null,
  }),
}));
