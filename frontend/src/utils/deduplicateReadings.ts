import type { NormalizedSensorReading } from '../types/sensor';

export function deduplicateReadings(readings: NormalizedSensorReading[]): NormalizedSensorReading[] {
  const seen = new Set<string>();
  const unique: NormalizedSensorReading[] = [];

  for (const reading of readings) {
    // Generate a stable key for deduplication
    // Fallback to combinations if id isn't fully robust in some early datasets
    const stableKey = reading.id || `${reading.sourceRowId}-${reading.sensorId}`;
    
    if (!seen.has(stableKey)) {
      seen.add(stableKey);
      unique.push(reading);
    }
  }

  return unique;
}
