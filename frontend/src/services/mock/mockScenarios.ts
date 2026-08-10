export type ScenarioType = 'Normal' | 'High Temperature' | 'Low Soil Moisture' | 'Heavy Rain' | 'High Humidity' | 'Disease Risk' | 'Critical';

export interface ScenarioProfile {
  tempDelta: [number, number]; // [min, max] change per tick
  humidityDelta: [number, number];
  soilMoistureDelta: [number, number];
  targetTemp: number;
  targetHumidity: number;
  targetSoilMoisture: number;
}

export const mockScenarios: Record<ScenarioType, ScenarioProfile> = {
  'Normal': {
    tempDelta: [-0.2, 0.2],
    humidityDelta: [-0.5, 0.5],
    soilMoistureDelta: [-0.1, 0.1],
    targetTemp: 24.0,
    targetHumidity: 50.0,
    targetSoilMoisture: 45.0,
  },
  'High Temperature': {
    tempDelta: [0.5, 1.2],
    humidityDelta: [-1.0, -0.2],
    soilMoistureDelta: [-1.5, -0.5],
    targetTemp: 45.0,
    targetHumidity: 30.0,
    targetSoilMoisture: 12.0,
  },
  'Low Soil Moisture': {
    tempDelta: [-0.1, 0.3],
    humidityDelta: [-0.5, 0.5],
    soilMoistureDelta: [-2.0, -1.0],
    targetTemp: 28.0,
    targetHumidity: 45.0,
    targetSoilMoisture: 5.0,
  },
  'Heavy Rain': {
    tempDelta: [-1.0, -0.2],
    humidityDelta: [1.0, 3.0],
    soilMoistureDelta: [2.0, 5.0],
    targetTemp: 18.0,
    targetHumidity: 98.0,
    targetSoilMoisture: 95.0,
  },
  'High Humidity': {
    tempDelta: [-0.2, 0.2],
    humidityDelta: [1.0, 2.0],
    soilMoistureDelta: [0, 0.5],
    targetTemp: 25.0,
    targetHumidity: 95.0,
    targetSoilMoisture: 60.0,
  },
  'Disease Risk': {
    // Warm and very humid
    tempDelta: [0.2, 0.5],
    humidityDelta: [1.0, 2.0],
    soilMoistureDelta: [-0.1, 0.1],
    targetTemp: 28.0,
    targetHumidity: 90.0,
    targetSoilMoisture: 55.0,
  },
  'Critical': {
    // Everything going wrong
    tempDelta: [1.0, 2.0],
    humidityDelta: [-2.0, -1.0],
    soilMoistureDelta: [-3.0, -1.5],
    targetTemp: 48.0,
    targetHumidity: 15.0,
    targetSoilMoisture: 2.0,
  }
};
