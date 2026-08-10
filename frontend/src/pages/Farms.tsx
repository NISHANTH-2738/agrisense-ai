import React, { useEffect, useState } from 'react';
import { farmApi } from '../services/api';
import { Map, MapPin, Activity, Thermometer, Droplets, Wind, Sprout } from 'lucide-react';
import { LoadingSpinner, ErrorState } from '../components/UIStates';

export function Farms() {
  const [farms, setFarms] = useState<any[]>([]);
  const [fields, setFields] = useState<any[]>([]);
  const [sensors, setSensors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      farmApi.getFarms(),
      farmApi.getFields(),
      farmApi.getSensors()
    ])
    .then(([farmsData, fieldsData, sensorsData]) => {
      setFarms(farmsData);
      setFields(fieldsData);
      setSensors(sensorsData);
    })
    .catch(err => setError(err.message))
    .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading farms..." />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Farm Management</h1>
        <p className="text-gray-500">View and manage agricultural sites</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {farms.map(farm => {
          const farmFields = fields.filter(f => f.farmId === farm.id);
          const farmSensors = sensors.filter(s => s.farmId === farm.id);
          
          return (
            <div key={farm.id} className="glass-panel p-6 overflow-hidden relative">
              <div className={`absolute top-0 left-0 w-full h-1 ${farm.health === 'Healthy' ? 'bg-green-500' : 'bg-orange-500'}`} />
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{farm.name}</h2>
                  <div className="flex items-center text-sm text-gray-500 mt-1 gap-1">
                    <MapPin size={14} /> {farm.location}
                  </div>
                </div>
                <div className={`px-2 py-1 rounded text-xs font-bold ${farm.health === 'Healthy' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                  {farm.health}
                </div>
              </div>
              
              <div className="flex items-center gap-2 mb-6 text-sm text-gray-600 bg-gray-50 p-2 rounded">
                <Sprout size={16} className="text-primary" />
                <span className="font-semibold">Crop:</span> {farm.crop}
              </div>
              
              <div className="space-y-4 border-t border-gray-100 pt-4">
                <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wider">Fields ({farmFields.length})</h3>
                {farmFields.map(field => {
                  const fieldSensors = farmSensors.filter(s => s.fieldId === field.id);
                  return (
                    <div key={field.id} className="bg-white border border-gray-100 p-3 rounded-lg flex justify-between items-center">
                      <div>
                        <div className="font-semibold text-gray-900 text-sm">{field.name}</div>
                        <div className="text-xs text-gray-500">{field.area} Acres • {fieldSensors.length} Sensors</div>
                      </div>
                      <div className={`h-2 w-2 rounded-full ${field.health === 'Healthy' ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                    </div>
                  )
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
