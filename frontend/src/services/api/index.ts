import { apiClient } from './client';
import type { DashboardSummary } from '../../stores/dashboardStore';
import { mockDb } from '../mock/mockDatabase';
import { mockSimulator } from '../mock/mockSimulator';
import { useUiStore } from '../../stores/uiStore';

const getIsMock = () => useUiStore.getState().useMockData;

export const dashboardApi = {
  getSummary: async (): Promise<DashboardSummary> => {
    if (getIsMock()) return mockDb.getSummary();
    const { data } = await apiClient.get('/api/v1/dashboard/summary');
    return data;
  }
};

export const alertsApi = {
  getAlerts: async () => {
    if (getIsMock()) return mockDb.alerts;
    const { data } = await apiClient.get('/api/v1/alerts');
    return data;
  },
};

export const anomaliesApi = {
  getAnomalies: async () => {
    if (getIsMock()) return mockDb.anomalies;
    const { data } = await apiClient.get('/api/v1/anomalies');
    return data;
  },
};

export const simulationApi = {
  start: async () => {
    if (getIsMock()) { mockSimulator.start(); return { status: 'started' }; }
    const { data } = await apiClient.post('/simulation/start');
    return data;
  },
  stop: async () => {
    if (getIsMock()) { mockSimulator.stop(); return { status: 'stopped' }; }
    const { data } = await apiClient.post('/simulation/stop');
    return data;
  },
  reset: async () => {
    if (getIsMock()) { mockSimulator.reset(); return { status: 'reset' }; }
    const { data } = await apiClient.post('/simulation/reset');
    return data;
  },
  getStatus: async () => {
    if (getIsMock()) return mockSimulator.getStatus();
    const { data } = await apiClient.get('/simulation/status');
    return data;
  },
  setScenario: async (scenario: any) => {
    if (getIsMock()) { mockSimulator.setScenario(scenario); return { status: 'updated' }; }
    // No backend equivalent for this yet, so just ignore or mock
    return { status: 'unsupported_in_backend' };
  }
};

export const healthApi = {
  getHealth: async () => {
    if (getIsMock()) {
      return {
        database_connected: true,
        simulator_running: mockSimulator.isRunning,
        api_mode: 'MOCK_DATA'
      };
    }
    const { data } = await apiClient.get('/health');
    return data;
  },
};

export const farmApi = {
  getFarms: async () => {
    if (getIsMock()) return mockDb.farms;
    // Missing backend endpoint
    throw new Error('Farm management API not implemented on backend');
  },
  getFields: async () => {
    if (getIsMock()) return mockDb.fields;
    throw new Error('Field management API not implemented on backend');
  },
  getSensors: async () => {
    if (getIsMock()) return mockDb.sensors;
    throw new Error('Sensor management API not implemented on backend');
  },
  addFarm: async (farm: any) => {
    if (getIsMock()) return mockDb.addFarm(farm);
    throw new Error('API not implemented on backend');
  },
  updateFarm: async (id: string, updates: any) => {
    if (getIsMock()) return mockDb.updateFarm(id, updates);
    throw new Error('API not implemented on backend');
  },
  addSensor: async (sensor: any) => {
    if (getIsMock()) return mockDb.addSensor(sensor);
    throw new Error('API not implemented on backend');
  },
  updateSensor: async (id: string, updates: any) => {
    if (getIsMock()) return mockDb.updateSensor(id, updates);
    throw new Error('API not implemented on backend');
  }
};
