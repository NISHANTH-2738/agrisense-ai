import type { RawSensorReading, NormalizedSensorReading } from '../types/sensor';

export function normalizeSensorReading(raw: RawSensorReading): NormalizedSensorReading {
  // Extract correct fields with fallbacks for aliases and data anomalies
  const timestampStr = raw.timestamp || raw.recorded_at || new Date().toISOString();
  
  return {
    id: raw.id || raw.reading_id || `temp-${Date.now()}-${Math.random()}`,
    sensorId: raw.sensor_id || 'UNKNOWN',
    farmId: raw.farm_id || 'UNKNOWN',
    fieldId: raw.field_id || 'UNKNOWN',
    timestamp: timestampStr,
    temperature: typeof raw.temperature_c === 'number' ? raw.temperature_c : 0,
    humidity: typeof raw.humidity_pct === 'number' ? raw.humidity_pct : 0,
    soilMoisture: typeof raw.soil_moisture_pct === 'number' ? raw.soil_moisture_pct : (raw.soil_moisture || 0),
    soilPH: typeof raw.soil_ph === 'number' ? raw.soil_ph : 0,
    rainfall: typeof raw.rainfall_mm === 'number' ? raw.rainfall_mm : 0,
    sunlight: typeof raw.sunlight_hours === 'number' ? raw.sunlight_hours : 0,
    lightIntensityLux: typeof raw.light_intensity_lux === 'number' ? raw.light_intensity_lux : 0,
    latitude: typeof raw.latitude === 'number' ? raw.latitude : 0,
    longitude: typeof raw.longitude === 'number' ? raw.longitude : 0,
    ndvi: typeof raw.ndvi_index === 'number' ? raw.ndvi_index : 0,
    cropType: raw.crop_type || 'Unknown',
    cropCondition: 'Unknown', // Typically determined by backend anomaly detection
    diseaseStatus: raw.crop_disease_status || 'Unknown',
    sourceRowId: raw.source_row_id !== undefined ? String(raw.source_row_id) : 'unknown',
  };
}
