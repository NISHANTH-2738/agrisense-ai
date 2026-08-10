import React, { useEffect, useState } from 'react';
import { farmApi } from '../services/api';
import { Activity, Battery, Thermometer, Droplets, Wind, Search } from 'lucide-react';
import { LoadingSpinner, ErrorState } from '../components/UIStates';

export function Sensors() {
  const [sensors, setSensors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    farmApi.getSensors()
      .then(data => setSensors(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading sensors..." />;
  if (error) return <ErrorState message={error} />;

  const filteredSensors = sensors.filter(s => 
    s.id.toLowerCase().includes(search.toLowerCase()) || 
    s.farmId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sensor Management</h1>
          <p className="text-gray-500">Configure and monitor IoT devices</p>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search sensors..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 w-full md:w-64"
          />
        </div>
      </div>

      <div className="glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="p-4 font-semibold">Sensor ID</th>
                <th className="p-4 font-semibold">Location</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Battery</th>
                <th className="p-4 font-semibold">Last Reading</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredSensors.map(sensor => (
                <tr key={sensor.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="p-4 font-bold text-gray-900">
                    <div className="flex items-center gap-2">
                      <Activity size={16} className="text-gray-400" />
                      {sensor.id}
                    </div>
                  </td>
                  <td className="p-4 text-gray-600">
                    {sensor.farmId} <span className="text-gray-400 mx-1">/</span> {sensor.fieldId}
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-bold ${
                      sensor.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {sensor.status === 'ACTIVE' && <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5 animate-pulse" />}
                      {sensor.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Battery size={16} className={sensor.battery < 20 ? 'text-red-500' : 'text-green-500'} />
                      {sensor.battery}%
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-4 text-gray-500">
                      <span className="flex items-center gap-1" title="Temperature">
                        <Thermometer size={14} className="text-orange-400" /> {sensor.temperature.toFixed(1)}°
                      </span>
                      <span className="flex items-center gap-1" title="Humidity">
                        <Wind size={14} className="text-blue-400" /> {sensor.humidity.toFixed(1)}%
                      </span>
                      <span className="flex items-center gap-1" title="Soil Moisture">
                        <Droplets size={14} className="text-teal-400" /> {sensor.soilMoisture.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
