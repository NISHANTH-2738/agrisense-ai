export interface Farm {
  id: string;
  name: string;
  location: string;
  crop: string;
  health: string;
}

export interface Field {
  id: string;
  farmId: string;
  name: string;
  area: number;
  crop: string;
  health: string;
}

export interface Sensor {
  id: string;
  farmId: string;
  fieldId: string;
  type: string;
  status: string;
  battery: number;
  lastSeen: string;
  temperature: number;
  humidity: number;
  soilMoisture: number;
}

export interface MockAlert {
  id: string;
  sensor_id: string;
  condition: string;
  message: string;
  severity: string;
  recommended_action: string;
  timestamp: string;
}

export interface MockAnomaly {
  id: string;
  sensor_id: string;
  affected_metric: string;
  anomaly_score: number;
  reason: string;
  timestamp: string;
}

class MockDatabase {
  farms: Farm[] = [
    { id: 'FARM001', name: 'North Valley Farm', location: 'California', crop: 'Cotton', health: 'Healthy' },
    { id: 'FARM002', name: 'East Plains', location: 'Texas', crop: 'Wheat', health: 'Warning' }
  ];

  fields: Field[] = [
    { id: 'FIELD001', farmId: 'FARM001', name: 'Sector Alpha', area: 120, crop: 'Cotton', health: 'Healthy' },
    { id: 'FIELD002', farmId: 'FARM001', name: 'Sector Beta', area: 80, crop: 'Cotton', health: 'Warning' },
    { id: 'FIELD003', farmId: 'FARM002', name: 'Sector Gamma', area: 200, crop: 'Wheat', health: 'Healthy' }
  ];

  sensors: Sensor[] = [
    { id: 'SENS001', farmId: 'FARM001', fieldId: 'FIELD001', type: 'Multi', status: 'ACTIVE', battery: 98, lastSeen: new Date().toISOString(), temperature: 24.5, humidity: 45.0, soilMoisture: 40.0 },
    { id: 'SENS002', farmId: 'FARM001', fieldId: 'FIELD001', type: 'Multi', status: 'ACTIVE', battery: 85, lastSeen: new Date().toISOString(), temperature: 25.1, humidity: 44.5, soilMoisture: 38.5 },
    { id: 'SENS003', farmId: 'FARM001', fieldId: 'FIELD002', type: 'Multi', status: 'ACTIVE', battery: 92, lastSeen: new Date().toISOString(), temperature: 23.8, humidity: 46.2, soilMoisture: 42.1 },
    { id: 'SENS004', farmId: 'FARM002', fieldId: 'FIELD003', type: 'Multi', status: 'ACTIVE', battery: 76, lastSeen: new Date().toISOString(), temperature: 28.3, humidity: 30.5, soilMoisture: 25.4 }
  ];

  alerts: MockAlert[] = [];
  anomalies: MockAnomaly[] = [];

  // Used by Dashboard
  getSummary() {
    return {
      totalSensors: this.sensors.length,
      activeAlerts: this.alerts.length,
      avgTemperature: this.sensors.reduce((a, b) => a + b.temperature, 0) / this.sensors.length || 0,
      avgHumidity: this.sensors.reduce((a, b) => a + b.humidity, 0) / this.sensors.length || 0,
      avgSoilMoisture: this.sensors.reduce((a, b) => a + b.soilMoisture, 0) / this.sensors.length || 0,
      farmHealthScore: 92,
      systemHealth: 'Healthy'
    };
  }

  addFarm(farm: Omit<Farm, 'id'>) {
    const newFarm = { ...farm, id: `FARM${String(this.farms.length + 1).padStart(3, '0')}` };
    this.farms.push(newFarm);
    return newFarm;
  }

  updateFarm(id: string, updates: Partial<Farm>) {
    const index = this.farms.findIndex(f => f.id === id);
    if (index !== -1) {
      this.farms[index] = { ...this.farms[index], ...updates };
      return this.farms[index];
    }
    throw new Error('Farm not found');
  }

  addSensor(sensor: Omit<Sensor, 'id'>) {
    const newSensor = { ...sensor, id: `SENS${String(this.sensors.length + 1).padStart(3, '0')}` };
    this.sensors.push(newSensor);
    
    // Auto-create field if it doesn't exist
    if (!this.fields.find(f => f.id === sensor.fieldId)) {
      this.fields.push({
        id: sensor.fieldId,
        farmId: sensor.farmId,
        name: `New Field (${sensor.fieldId})`,
        area: 100,
        crop: 'Unknown',
        health: 'Healthy'
      });
    }
    
    return newSensor;
  }

  updateSensor(id: string, updates: Partial<Sensor>) {
    const index = this.sensors.findIndex(s => s.id === id);
    if (index !== -1) {
      this.sensors[index] = { ...this.sensors[index], ...updates };
      return this.sensors[index];
    }
    throw new Error('Sensor not found');
  }
}

export const mockDb = new MockDatabase();
