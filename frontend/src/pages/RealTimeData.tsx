import React from 'react';
import { useRealtimeStore } from '../stores/realtimeStore';
import { Database } from 'lucide-react';
import { format } from 'date-fns';

export function RealTimeData() {
  // Use the central store's history so the table populates instantly with past data
  const history = useRealtimeStore((state) => state.history);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-primary-light text-primary-dark p-3 rounded-xl">
          <Database size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Real Time Data</h1>
          <p className="text-gray-500">Live stream of normalized sensor telemetry</p>
        </div>
      </div>

      <div className="glass-panel overflow-hidden border border-gray-200">
        <div className="overflow-x-auto max-h-[70vh]">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 sticky top-0 border-b border-gray-200 z-10 shadow-sm">
              <tr>
                <th className="px-6 py-4 font-semibold text-gray-700">Timestamp</th>
                <th className="px-6 py-4 font-semibold text-gray-700">ID</th>
                <th className="px-6 py-4 font-semibold text-gray-700">Sensor ID</th>
                <th className="px-6 py-4 font-semibold text-gray-700">Temperature (°C)</th>
                <th className="px-6 py-4 font-semibold text-gray-700">Humidity (%)</th>
                <th className="px-6 py-4 font-semibold text-gray-700">Soil Moisture (%)</th>
                <th className="px-6 py-4 font-semibold text-gray-700">Lux</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    Waiting for sensor data stream...
                  </td>
                </tr>
              ) : (
                history.map((row, idx) => (
                  <tr key={`${row.id}-${idx}`} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 text-gray-500">
                      {format(new Date(row.timestamp), 'HH:mm:ss.SSS')}
                    </td>
                    <td className="px-6 py-3 font-mono text-xs text-gray-400">{row.id}</td>
                    <td className="px-6 py-3 font-medium text-gray-900">{row.sensorId}</td>
                    <td className="px-6 py-3 font-semibold text-orange-600">{row.temperature?.toFixed(2)}</td>
                    <td className="px-6 py-3 font-semibold text-blue-600">{row.humidity?.toFixed(2)}</td>
                    <td className="px-6 py-3 font-semibold text-teal-600">{row.soilMoisture?.toFixed(2)}</td>
                    <td className="px-6 py-3 font-semibold text-yellow-600">{(row.lightIntensityLux || 0)?.toFixed(0)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
