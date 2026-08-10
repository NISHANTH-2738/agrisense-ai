import { create } from 'zustand';

interface UiState {
  sidebarOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
  toggleSidebar: () => void;
  
  selectedFarmId: string | null;
  setSelectedFarmId: (id: string | null) => void;
  
  selectedSensorId: string | null;
  setSelectedSensorId: (id: string | null) => void;

  useMockData: boolean;
  toggleMockData: () => void;
  setMockData: (val: boolean) => void;
}

const getInitialMockState = () => {
  const stored = localStorage.getItem('useMockData');
  if (stored !== null) return stored === 'true';
  return import.meta.env.VITE_USE_MOCK_DATA === 'true';
};

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: true,
  setSidebarOpen: (isOpen) => set({ sidebarOpen: isOpen }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  
  selectedFarmId: null,
  setSelectedFarmId: (id) => set({ selectedFarmId: id }),
  
  selectedSensorId: null,
  setSelectedSensorId: (id) => set({ selectedSensorId: id }),

  useMockData: getInitialMockState(),
  toggleMockData: () => set((state) => {
    const next = !state.useMockData;
    localStorage.setItem('useMockData', String(next));
    return { useMockData: next };
  }),
  setMockData: (val: boolean) => {
    localStorage.setItem('useMockData', String(val));
    set({ useMockData: val });
  }
}));
