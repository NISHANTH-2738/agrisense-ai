import React from 'react';
import { useRealtimeStore } from '../../stores/realtimeStore';
import { Thermometer, Droplets, Wind } from 'lucide-react';
import { EmptyState } from '../UIStates';

export function LiveSensorFeed() {
  const history = useRealtimeStore((state) => state.history);

  if (history.length === 0) {
    return <EmptyState title="Waiting for data" message="Live feed will populate when sensors report." />;
  }

  return (
    <div className="h-full overflow-y-auto p-4 space-y-3">
      {history.slice(0, 50).map((reading, i) => (
        <div key={reading.id} className="bg-white border border-gray-100 rounded-lg p-3 shadow-sm hover:border-primary-light transition-colors animate-fade-in-down">
          <div className="flex justify-between items-start mb-2">
            <div>
              <span className="font-bold text-gray-900">{reading.sensorId}</span>
              <span className="text-xs text-gray-500 ml-2">{reading.farmId} / {reading.fieldId}</span>
            </div>
            <span className="text-xs font-mono text-gray-400">
              {new Date(reading.timestamp).toLocaleTimeString()}
            </span>
          </div>
          
          <div className="flex gap-4 mt-2">
            <div className="flex items-center gap-1 text-sm text-gray-600">
              <Thermometer size={14} className="text-orange-500" />
              {reading.temperature.toFixed(1)}°C
            </div>
            <div className="flex items-center gap-1 text-sm text-gray-600">
              <Wind size={14} className="text-blue-500" />
              {reading.humidity.toFixed(1)}%
            </div>
            <div className="flex items-center gap-1 text-sm text-gray-600">
              <Droplets size={14} className="text-teal-500" />
              {reading.soilMoisture.toFixed(1)}%
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
