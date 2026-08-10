import { apiClient } from './client';
import type { DashboardSummary } from '../../stores/dashboardStore';
import { mockDb } from '../mock/mockDatabase';
import { mockSimulator } from '../mock/mockSimulator';

const isMock = import.meta.env.VITE_USE_MOCK_DATA === 'true';

export const dashboardApi = {
  getSummary: async (): Promise<DashboardSummary> => {
    if (isMock) return mockDb.getSummary();
    const { data } = await apiClient.get('/api/v1/dashboard/summary');
    return data;
  }
};

export const alertsApi = {
  getAlerts: async () => {
    if (isMock) return mockDb.alerts;
    const { data } = await apiClient.get('/api/v1/alerts');
    return data;
  },
};

export const anomaliesApi = {
  getAnomalies: async () => {
    if (isMock) return mockDb.anomalies;
    const { data } = await apiClient.get('/api/v1/anomalies');
    return data;
  },
};

export const simulationApi = {
  start: async () => {
    if (isMock) { mockSimulator.start(); return { status: 'started' }; }
    const { data } = await apiClient.post('/simulation/start');
    return data;
  },
  stop: async () => {
    if (isMock) { mockSimulator.stop(); return { status: 'stopped' }; }
    const { data } = await apiClient.post('/simulation/stop');
    return data;
  },
  reset: async () => {
    if (isMock) { mockSimulator.reset(); return { status: 'reset' }; }
    const { data } = await apiClient.post('/simulation/reset');
    return data;
  },
  getStatus: async () => {
    if (isMock) return mockSimulator.getStatus();
    const { data } = await apiClient.get('/simulation/status');
    return data;
  },
  setScenario: async (scenario: any) => {
    if (isMock) { mockSimulator.setScenario(scenario); return { status: 'updated' }; }
    // No backend equivalent for this yet, so just ignore or mock
    return { status: 'unsupported_in_backend' };
  }
};

export const healthApi = {
  getHealth: async () => {
    if (isMock) {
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
    if (isMock) return mockDb.farms;
    // Missing backend endpoint
    throw new Error('Farm management API not implemented on backend');
  },
  getFields: async () => {
    if (isMock) return mockDb.fields;
    throw new Error('Field management API not implemented on backend');
  },
  getSensors: async () => {
    if (isMock) return mockDb.sensors;
    throw new Error('Sensor management API not implemented on backend');
  }
};
