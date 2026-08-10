import React, { useEffect, useState } from 'react';
import { simulationApi } from '../services/api';
import { Play, Square, RotateCcw, Activity, Server, Settings } from 'lucide-react';
import { useRealtimeStore } from '../stores/realtimeStore';
import { mockScenarios, type ScenarioType } from '../services/mock/mockScenarios';

interface SimulationStatus {
  running: boolean;
  interval?: number;
  current_row?: number;
  total_rows_replayed?: number;
  scenario?: string;
}

export function Simulation() {
  const [status, setStatus] = useState<SimulationStatus>({ running: false });
  const [loading, setLoading] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<ScenarioType>('Normal');
  const realtimeStatus = useRealtimeStore((s) => s.status);

  const fetchStatus = async () => {
    try {
      const data = await simulationApi.getStatus();
      setStatus(data);
      if (data.scenario) {
        setSelectedScenario(data.scenario as ScenarioType);
      }
    } catch (e) {
      console.error('Failed to fetch sim status', e);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleStart = async () => {
    setLoading(true);
    try {
      await simulationApi.start();
      await fetchStatus();
    } finally {
      setLoading(false);
    }
  };

  const handleStop = async () => {
    setLoading(true);
    try {
      await simulationApi.stop();
      await fetchStatus();
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setLoading(true);
    try {
      await simulationApi.reset();
      await fetchStatus();
    } finally {
      setLoading(false);
    }
  };

  const handleScenarioChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value as ScenarioType;
    setSelectedScenario(val);
    await simulationApi.setScenario(val);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Simulation Control</h1>
        <p className="text-gray-500">Manage the data generator and scenarios</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel p-6 space-y-6">
          <h2 className="text-lg font-bold">Controls</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Scenario Profile</label>
              <select 
                value={selectedScenario}
                onChange={handleScenarioChange}
                disabled={!import.meta.env.VITE_USE_MOCK_DATA || import.meta.env.VITE_USE_MOCK_DATA !== 'true'}
                className="w-full border border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-primary/20 focus:outline-none bg-white"
              >
                {Object.keys(mockScenarios).map(scen => (
                  <option key={scen} value={scen}>{scen}</option>
                ))}
              </select>
              {import.meta.env.VITE_USE_MOCK_DATA !== 'true' && (
                <p className="text-xs text-orange-500 mt-1">Scenario selection requires VITE_USE_MOCK_DATA=true</p>
              )}
            </div>
            
            <div className="flex gap-4 pt-2">
              <button
                onClick={handleStart}
                disabled={loading || status.running}
                className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-3 px-4 rounded-xl font-medium transition-colors"
              >
                <Play size={20} />
                Start
              </button>
              <button
                onClick={handleStop}
                disabled={loading || !status.running}
                className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white py-3 px-4 rounded-xl font-medium transition-colors"
              >
                <Square size={20} />
                Stop
              </button>
              <button
                onClick={handleReset}
                disabled={loading}
                className="flex items-center justify-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 px-4 rounded-xl font-medium transition-colors"
              >
                <RotateCcw size={20} />
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100">
            <h3 className="font-semibold text-gray-700 mb-4">Engine Status</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-500">State</span>
                <span className={`font-bold ${status.running ? 'text-green-600' : 'text-gray-600'}`}>
                  {status.running ? 'RUNNING' : 'STOPPED'}
                </span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-500">Interval</span>
                <span className="font-medium text-gray-900">{status.interval ? `${status.interval}s` : '-'}</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-500">Rows Generated</span>
                <span className="font-medium text-gray-900">{status.total_rows_replayed ?? 0}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6">
          <h2 className="text-lg font-bold mb-6">Data Flow Visualizer</h2>
          
          <div className="space-y-4 relative before:absolute before:inset-0 before:ml-[1.125rem] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
            
            <FlowStep 
              label={import.meta.env.VITE_USE_MOCK_DATA === 'true' ? "Mock Simulator" : "Backend Simulator"}
              status={status.running ? 'PROCESSING' : 'WAITING'}
              icon={Settings}
            />
            
            <FlowStep 
              label={import.meta.env.VITE_USE_MOCK_DATA === 'true' ? "Mock Database" : "Postgres (live_sensor_readings)"}
              status={status.running ? 'PROCESSING' : 'WAITING'}
              icon={Server}
            />
            
            <FlowStep 
              label={import.meta.env.VITE_USE_MOCK_DATA === 'true' ? "mockRealtime EventEmitter" : "Supabase Realtime"}
              status={realtimeStatus === 'LIVE' ? 'CONNECTED' : (realtimeStatus === 'ERROR' ? 'ERROR' : 'WAITING')}
              icon={Activity}
            />
            
            <FlowStep 
              label="AgriSense Dashboard" 
              status={realtimeStatus === 'LIVE' ? 'CONNECTED' : 'WAITING'}
              icon={Play}
            />

          </div>
        </div>
      </div>
    </div>
  );
}

function FlowStep({ label, status, icon: Icon }: any) {
  const getStatusColor = () => {
    switch (status) {
      case 'PROCESSING': return 'bg-blue-500 text-white border-blue-600';
      case 'CONNECTED': return 'bg-green-500 text-white border-green-600';
      case 'ERROR': return 'bg-red-500 text-white border-red-600';
      default: return 'bg-gray-200 text-gray-500 border-gray-300';
    }
  };

  return (
    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
      <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 ${getStatusColor()}`}>
        <Icon size={16} />
      </div>
      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between space-x-2 mb-1">
          <div className="font-bold text-gray-900">{label}</div>
        </div>
        <div className={`text-xs font-semibold ${status === 'ERROR' ? 'text-red-500' : (status === 'PROCESSING' || status === 'CONNECTED' ? 'text-primary' : 'text-gray-400')}`}>
          {status}
        </div>
      </div>
    </div>
  );
}
