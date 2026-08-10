export interface RawSensorReading {
  id?: string;
  farm_id?: string;
  region?: string;
  crop_type?: string;
  soil_moisture_pct?: number;
  soil_moisture?: number; // sometimes it comes as this
  soil_ph?: number;
  temperature_c?: number;
  rainfall_mm?: number;
  humidity_pct?: number;
  sunlight_hours?: number;
  light_intensity_lux?: number;
  irrigation_type?: string;
  fertilizer_type?: string;
  sensor_id?: string;
  timestamp?: string;
  latitude?: number;
  longitude?: number;
  ndvi_index?: number;
  crop_disease_status?: string;
  reading_id?: string;
  field_id?: string;
  recorded_at?: string;
  source_row_id?: number | string;
  metadata?: any;
  created_at?: string;
}

export interface NormalizedSensorReading {
  id: string;
  sensorId: string;
  farmId: string;
  fieldId: string;
  timestamp: string;
  temperature: number;
  humidity: number;
  soilMoisture: number;
  soilPH: number;
  rainfall: number;
  sunlight: number;
  lightIntensityLux?: number;
  latitude: number;
  longitude: number;
  ndvi: number;
  cropType: string;
  cropCondition: string;
  diseaseStatus: string;
  sourceRowId: string;
}
