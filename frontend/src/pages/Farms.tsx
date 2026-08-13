import React, { useEffect, useState } from 'react';
import { farmApi } from '../services/api';
import { Map as MapIcon, MapPin, Activity, Thermometer, Droplets, Wind, Sprout, Plus, Edit2, Grid } from 'lucide-react';
import { LoadingSpinner, ErrorState } from '../components/UIStates';
import { Modal } from '../components/Modal';

export function Farms() {
  const [farms, setFarms] = useState<any[]>([]);
  const [fields, setFields] = useState<any[]>([]);
  const [sensors, setSensors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // View State
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFarmId, setEditingFarmId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    crop: '',
    health: 'Healthy'
  });

  const fetchData = () => {
    setLoading(true);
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
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openModal = (farm?: any) => {
    if (farm) {
      setEditingFarmId(farm.id);
      setFormData({
        name: farm.name,
        location: farm.location,
        crop: farm.crop,
        health: farm.health
      });
    } else {
      setEditingFarmId(null);
      setFormData({ name: '', location: '', crop: '', health: 'Healthy' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingFarmId) {
        await farmApi.updateFarm(editingFarmId, formData);
      } else {
        await farmApi.addFarm(formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      alert('Error saving farm: ' + err.message);
    }
  };

  if (loading && farms.length === 0) return <LoadingSpinner message="Loading farms..." />;
  if (error && farms.length === 0) return <ErrorState message={error} />;

  const getGrowthStage = (crop: string) => {
    const c = crop.toLowerCase();
    if(c.includes('wheat')) return { stage: 'Flowering', progress: 65 };
    if(c.includes('cotton')) return { stage: 'Vegetative', progress: 40 };
    return { stage: 'Maturity', progress: 85 };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Farm Management</h1>
          <p className="text-gray-500">View and manage agricultural sites</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 bg-white rounded-lg p-1 border border-gray-200">
            <button 
              onClick={() => setViewMode('grid')} 
              className={`p-2 rounded ${viewMode === 'grid' ? 'bg-primary/10 text-primary' : 'text-gray-400 hover:text-gray-600'}`}
              title="Grid View"
            >
              <Grid size={18} />
            </button>
            <button 
              onClick={() => setViewMode('map')} 
              className={`p-2 rounded ${viewMode === 'map' ? 'bg-primary/10 text-primary' : 'text-gray-400 hover:text-gray-600'}`}
              title="Spatial Map View"
            >
              <MapIcon size={18} />
            </button>
          </div>
          <button 
            onClick={() => openModal()}
            className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg font-bold transition-colors"
          >
            <Plus size={18} /> Add Farm
          </button>
        </div>
      </div>

      {viewMode === 'map' && (
        <div className="glass-panel p-2 aspect-[16/9] flex flex-col relative overflow-hidden bg-gray-50">
          <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur p-3 rounded-lg border border-gray-100 shadow-sm">
            <h3 className="font-bold text-sm text-gray-900 mb-2">NDVI Health Index</h3>
            <div className="flex items-center gap-2 text-xs text-gray-600"><span className="w-3 h-3 rounded-full bg-green-500"></span> Healthy (&gt;0.7)</div>
            <div className="flex items-center gap-2 text-xs text-gray-600 mt-1"><span className="w-3 h-3 rounded-full bg-orange-500"></span> Warning (0.4 - 0.7)</div>
            <div className="flex items-center gap-2 text-xs text-gray-600 mt-1"><span className="w-3 h-3 rounded-full bg-red-500"></span> Critical (&lt;0.4)</div>
          </div>
          
          <svg viewBox="0 0 1000 600" className="w-full h-full opacity-90 drop-shadow-sm">
            {/* Generic Grid Background */}
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e5e7eb" strokeWidth="1"/>
            </pattern>
            <rect width="1000" height="600" fill="url(#grid)" />
            
            {fields.map((field, i) => {
              // Mock geometric polygons for fields
              const polygons = [
                "150,100 450,100 400,300 100,300",
                "480,100 800,100 800,450 550,450",
                "120,330 380,330 350,550 90,550",
                "400,350 530,350 530,550 430,550",
              ];
              const poly = polygons[i % polygons.length];
              const color = field.health === 'Healthy' ? '#22c55e' : (field.health === 'Warning' ? '#f97316' : '#ef4444');
              const startX = parseInt(poly.split(' ')[0].split(',')[0]);
              const startY = parseInt(poly.split(' ')[0].split(',')[1]);
              
              return (
                <g key={field.id} className="transition-all hover:opacity-80 cursor-pointer group">
                  <polygon 
                    points={poly} 
                    fill={color} 
                    fillOpacity="0.15" 
                    stroke={color} 
                    strokeWidth="3" 
                    strokeDasharray="8,4" 
                    className="transition-all duration-300 group-hover:fill-opacity-30"
                  />
                  <rect x={startX + 10} y={startY + 10} width="160" height="45" fill="white" fillOpacity="0.9" rx="4" />
                  <text x={startX + 20} y={startY + 28} fill="#111827" className="text-sm font-bold">{field.name}</text>
                  <text x={startX + 20} y={startY + 45} fill="#4b5563" className="text-xs">{field.crop} • {field.area}ac</text>
                </g>
              )
            })}
          </svg>
        </div>
      )}

      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {farms.map(farm => {
            const farmFields = fields.filter(f => f.farmId === farm.id);
            const farmSensors = sensors.filter(s => s.farmId === farm.id);
            const growth = getGrowthStage(farm.crop);
            
            return (
              <div key={farm.id} className="glass-panel p-6 overflow-hidden relative transition-all hover:shadow-xl">
                <div className={`absolute top-0 left-0 w-full h-1 ${farm.health === 'Healthy' ? 'bg-green-500' : (farm.health === 'Warning' ? 'bg-orange-500' : 'bg-red-500')}`} />
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{farm.name}</h2>
                    <div className="flex items-center text-sm text-gray-500 mt-1 gap-1">
                      <MapPin size={14} /> {farm.location}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className={`px-2 py-1 rounded text-xs font-bold ${farm.health === 'Healthy' ? 'bg-green-100 text-green-700' : (farm.health === 'Warning' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700')}`}>
                      {farm.health}
                    </div>
                    <button 
                      onClick={() => openModal(farm)}
                      className="text-gray-400 hover:text-primary transition-colors"
                    >
                      <Edit2 size={16} />
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 mb-4 text-sm text-gray-600 bg-gray-50 p-2 rounded border border-gray-100">
                  <Sprout size={16} className="text-primary" />
                  <span className="font-semibold">Crop:</span> {farm.crop}
                </div>

                <div className="mb-6">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-gray-500">Phenology: <strong className="text-gray-700">{growth.stage}</strong></span>
                    <span className="text-primary font-bold">{growth.progress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${growth.progress}%` }} />
                  </div>
                </div>
                
                <div className="space-y-4 border-t border-gray-100 pt-4">
                  <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wider">Fields ({farmFields.length})</h3>
                  {farmFields.map(field => {
                    const fieldSensors = farmSensors.filter(s => s.fieldId === field.id);
                    return (
                      <div key={field.id} className="bg-white border border-gray-100 p-3 rounded-lg flex justify-between items-center group hover:border-primary/30 transition-colors">
                        <div>
                          <div className="font-semibold text-gray-900 text-sm group-hover:text-primary transition-colors">{field.name}</div>
                          <div className="text-xs text-gray-500">{field.area} Acres • {fieldSensors.length} Sensors</div>
                        </div>
                        <div className={`h-2 w-2 rounded-full shadow-sm ${field.health === 'Healthy' ? 'bg-green-500' : (field.health === 'Warning' ? 'bg-orange-500' : 'bg-red-500')}`}></div>
                      </div>
                    )
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title={editingFarmId ? 'Edit Farm' : 'Add New Farm'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Farm Name</label>
            <input 
              required
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-primary/50 outline-none" 
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <input 
              required
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-primary/50 outline-none" 
              value={formData.location}
              onChange={e => setFormData({ ...formData, location: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Primary Crop</label>
            <input 
              required
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-primary/50 outline-none" 
              value={formData.crop}
              onChange={e => setFormData({ ...formData, crop: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Health Status</label>
            <select 
              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-primary/50 outline-none bg-white"
              value={formData.health}
              onChange={e => setFormData({ ...formData, health: e.target.value })}
            >
              <option value="Healthy">Healthy</option>
              <option value="Warning">Warning</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
          <div className="pt-4 flex justify-end gap-2">
            <button 
              type="button" 
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-gray-300 rounded font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded font-medium"
            >
              Save Farm
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
