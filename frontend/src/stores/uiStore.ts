import { create } from 'zustand';

interface UiState {
  sidebarOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
  toggleSidebar: () => void;
  
  selectedFarmId: string | null;
  setSelectedFarmId: (id: string | null) => void;
  
  selectedSensorId: string | null;
  setSelectedSensorId: (id: string | null) => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: true,
  setSidebarOpen: (isOpen) => set({ sidebarOpen: isOpen }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  
  selectedFarmId: null,
  setSelectedFarmId: (id) => set({ selectedFarmId: id }),
  
  selectedSensorId: null,
  setSelectedSensorId: (id) => set({ selectedSensorId: id }),
}));
