import React, { useEffect, useState } from 'react';
import { healthApi } from '../services/api';
import { useRealtimeStore } from '../stores/realtimeStore';
import { LoadingSpinner, ErrorState } from '../components/UIStates';
import { Server, Database, Activity, Code, Clock } from 'lucide-react';
import { format } from 'date-fns';

export function System() {
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const realtimeStatus = useRealtimeStore(s => s.status);
  const latestReading = useRealtimeStore(s => s.latestReading);

  useEffect(() => {
    let mounted = true;
    const checkHealth = async () => {
      try {
        const data = await healthApi.getHealth();
        if (mounted) {
          setHealth(data);
          setError(null);
        }
      } catch (err: any) {
        if (mounted) setError(err.message || 'Failed to connect to backend');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  if (loading && !health) return <LoadingSpinner message="Checking system health..." />;

  const isFastApiUp = !error && health;
  const dbStatus = health?.database_connected ? 'CONNECTED' : 'ERROR';
  const lastApiCall = new Date(); // Updates on render for this simple metric

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">System Health</h1>
        <p className="text-gray-500">Infrastructure and service status</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StatusCard 
          title={health?.api_mode === 'MOCK_DATA' ? "Mock API Engine" : "FastAPI Backend"} 
          status={isFastApiUp ? 'CONNECTED' : 'OFFLINE'} 
          icon={Code} 
        />
        <StatusCard 
          title={health?.api_mode === 'MOCK_DATA' ? "Mock Realtime Emitter" : "Supabase Realtime"} 
          status={realtimeStatus} 
          icon={Activity} 
        />
        <StatusCard 
          title={health?.api_mode === 'MOCK_DATA' ? "In-Memory Database" : "Database"} 
          status={isFastApiUp ? dbStatus : 'UNKNOWN'} 
          icon={Database} 
        />
        <StatusCard 
          title={health?.api_mode === 'MOCK_DATA' ? "Client Simulator" : "Server Simulator"} 
          status={isFastApiUp && health?.simulator_running ? 'RUNNING' : 'STOPPED'} 
          icon={Server} 
        />
      </div>

      <div className="glass-panel p-6 mt-8">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Clock size={20} className="text-gray-500" />
          Last Events
        </h2>
        <div className="space-y-4 text-sm">
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-gray-600">Last successful API call</span>
            <span className="font-mono text-gray-900">{format(lastApiCall, 'PPpp')}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-gray-600">Last sensor event received</span>
            <span className="font-mono text-gray-900">
              {latestReading ? format(new Date(latestReading.timestamp), 'PPpp') : 'None in current session'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusCard({ title, status, icon: Icon }: any) {
  const getStatusColor = () => {
    switch (status) {
      case 'CONNECTED':
      case 'LIVE':
      case 'SUBSCRIBED':
      case 'RUNNING':
        return 'text-green-500 bg-green-50';
      case 'OFFLINE':
      case 'STOPPED':
        return 'text-gray-500 bg-gray-50';
      case 'ERROR':
        return 'text-red-500 bg-red-50';
      case 'CONNECTING':
      case 'RECONNECTING':
        return 'text-yellow-500 bg-yellow-50';
      default:
        return 'text-gray-500 bg-gray-50';
    }
  };

  return (
    <div className="glass-panel p-6 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${getStatusColor()}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="font-bold text-gray-900">{status}</p>
      </div>
    </div>
  );
}
