import React, { useEffect } from 'react';
import { useDashboardStore } from '../stores/dashboardStore';
import { useRealtimeStore } from '../stores/realtimeStore';
import { useUiStore } from '../stores/uiStore';
import { dashboardApi } from '../services/api';
import { LoadingSpinner, ErrorState } from '../components/UIStates';
import { Droplets, Thermometer, Wind, Sun, Activity, AlertCircle, Database } from 'lucide-react';
import { LiveSensorFeed } from '../components/dashboard/LiveSensorFeed';
import { LiveCharts } from '../components/dashboard/LiveCharts';

export function Dashboard() {
  const { summary, isLoading, error, setSummary, setLoading, setError } = useDashboardStore();
  const { latestReading, status } = useRealtimeStore();
  const { useMockData, toggleMockData } = useUiStore();

  useEffect(() => {
    let mounted = true;
    
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const data = await dashboardApi.getSummary();
        if (mounted) {
          setSummary(data);
          setError(null);
        }
      } catch (err: any) {
        if (mounted) setError(err.message || 'Failed to fetch dashboard summary');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    
    fetchDashboard();
    
    // Poll REST api for slow-changing summary data (every 30s)
    const interval = setInterval(fetchDashboard, 30000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [setSummary, setLoading, setError]);

  if (isLoading && !summary) return <LoadingSpinner message="Loading dashboard..." />;
  if (error && !summary) return <ErrorState message={error} />;

  // Display value from REALTIME if available, fallback to REST
  const displayTemp = latestReading?.temperature ?? summary?.avgTemperature ?? 0;
  const displayHumidity = latestReading?.humidity ?? summary?.avgHumidity ?? 0;
  const displaySoil = latestReading?.soilMoisture ?? summary?.avgSoilMoisture ?? 0;
  const displaySunlight = latestReading?.lightIntensityLux ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">Farm Overview</h1>
            {useMockData && (
              <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded text-xs font-bold border border-orange-200">
                SIMULATION MODE
              </span>
            )}
          </div>
          <p className="text-gray-500">Real-time agriculture monitoring dashboard</p>
        </div>
        
        {/* Realtime Status Indicator Card */}
        <div className="flex gap-4">
          <button 
            onClick={toggleMockData}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all ${
              useMockData 
                ? 'bg-orange-100 text-orange-700 hover:bg-orange-200 border border-orange-300' 
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
            }`}
          >
            <Database size={18} />
            {useMockData ? 'Mock Data: ON' : 'Mock Data: OFF'}
          </button>
          
          {latestReading && (
            <div className="glass-panel p-4 flex items-center gap-6">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Latest Reading</p>
                <p className="text-lg font-bold text-gray-900">{latestReading.sensorId}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">{new Date(latestReading.timestamp).toLocaleTimeString()}</p>
                <p className="text-xs text-gray-500">{latestReading.farmId} - {latestReading.fieldId}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Micro-Climate Forecast Widget */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary opacity-20 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between gap-6 md:items-center">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Sun size={20} className="text-yellow-400" /> Agronomic Forecast
            </h2>
            <p className="text-gray-400 text-sm mt-1">Simulated conditions for optimal field operations.</p>
          </div>
          <div className="flex flex-wrap gap-8">
            <div>
              <div className="text-gray-400 text-xs uppercase tracking-wider mb-1 font-semibold flex items-center gap-1"><Wind size={12}/> Wind Speed</div>
              <div className="text-2xl font-bold flex items-end gap-1">4.2 <span className="text-sm font-normal text-gray-500 mb-1">km/h</span></div>
              <div className="text-xs text-green-400 mt-1">✓ Safe to spray</div>
            </div>
            <div>
              <div className="text-gray-400 text-xs uppercase tracking-wider mb-1 font-semibold flex items-center gap-1"><Droplets size={12}/> Evapotranspiration</div>
              <div className="text-2xl font-bold flex items-end gap-1">5.1 <span className="text-sm font-normal text-gray-500 mb-1">mm/d</span></div>
              <div className="text-xs text-orange-400 mt-1">! High crop stress</div>
            </div>
            <div>
              <div className="text-gray-400 text-xs uppercase tracking-wider mb-1 font-semibold flex items-center gap-1"><Thermometer size={12}/> Dew Point</div>
              <div className="text-2xl font-bold flex items-end gap-1">12.5 <span className="text-sm font-normal text-gray-500 mb-1">°C</span></div>
              <div className="text-xs text-green-400 mt-1">✓ No frost risk</div>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard 
          title="Avg Temperature" 
          value={`${displayTemp.toFixed(1)}°C`} 
          icon={Thermometer} 
          color="text-orange-500" 
          bg="bg-orange-100" 
          realtime={!!latestReading}
        />
        <SummaryCard 
          title="Avg Humidity" 
          value={`${displayHumidity.toFixed(1)}%`} 
          icon={Wind} 
          color="text-blue-500" 
          bg="bg-blue-100" 
          realtime={!!latestReading}
        />
        <SummaryCard 
          title="Avg Soil Moisture" 
          value={`${displaySoil.toFixed(1)}%`} 
          icon={Droplets} 
          color="text-teal-500" 
          bg="bg-teal-100" 
          realtime={!!latestReading}
        />
        <SummaryCard 
          title="Light Intensity" 
          value={`${displaySunlight.toFixed(0)} Lux`} 
          icon={Sun} 
          color="text-yellow-500" 
          bg="bg-yellow-100" 
          realtime={!!latestReading}
        />
        <SummaryCard 
          title="Active Sensors" 
          value={summary?.totalSensors ?? 0} 
          icon={Activity} 
          color="text-indigo-500" 
          bg="bg-indigo-100" 
        />
        <SummaryCard 
          title="Active Alerts" 
          value={summary?.activeAlerts ?? 0} 
          icon={AlertCircle} 
          color={summary?.activeAlerts && summary.activeAlerts > 0 ? "text-red-500" : "text-green-500"} 
          bg={summary?.activeAlerts && summary.activeAlerts > 0 ? "bg-red-100" : "bg-green-100"} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-6">
          <h2 className="text-lg font-bold mb-4">Live Trends</h2>
          <LiveCharts />
        </div>
        <div className="glass-panel p-0 overflow-hidden flex flex-col h-[500px]">
          <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center shrink-0">
            <h2 className="text-lg font-bold">Live Sensor Feed</h2>
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                {status === 'LIVE' && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>}
                <span className={`relative inline-flex rounded-full h-3 w-3 ${status === 'LIVE' ? 'bg-green-500' : 'bg-gray-400'}`}></span>
              </span>
              <span className="text-xs font-medium text-gray-500">{status}</span>
            </div>
          </div>
          <div className="flex-1 overflow-hidden relative">
            <LiveSensorFeed />
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, icon: Icon, color, bg, realtime = false }: any) {
  return (
    <div className="glass-panel p-6 flex items-start gap-4 relative overflow-hidden">
      {realtime && (
        <div className="absolute top-2 right-2 flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
        </div>
      )}
      <div className={`p-3 rounded-xl ${bg} ${color}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      </div>
    </div>
  );
}
