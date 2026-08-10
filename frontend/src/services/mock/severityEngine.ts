export type Severity = 'NORMAL' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface SeverityEvaluation {
  severity: Severity;
  score: number; // 0.0 to 1.0
  reasons: string[];
  affectedMetrics: string[];
  recommendation: string | null;
}

export const severityEngine = {
  evaluate(temp: number, humidity: number, soilMoisture: number): SeverityEvaluation {
    let highestSeverity: Severity = 'NORMAL';
    let score = 0.0;
    const reasons: string[] = [];
    const affectedMetrics: string[] = [];
    let recommendation: string | null = null;
    let criticalCount = 0;
    let highCount = 0;

    // Evaluate Temperature
    if (temp > 42) {
      highestSeverity = 'CRITICAL';
      criticalCount++;
      reasons.push(`Extreme temperature (${temp.toFixed(1)}°C)`);
      affectedMetrics.push('temperature');
      score += 0.4;
    } else if (temp > 38 || temp < 5) {
      highestSeverity = 'HIGH';
      highCount++;
      reasons.push(`High temperature (${temp.toFixed(1)}°C)`);
      affectedMetrics.push('temperature');
      score += 0.25;
    } else if (temp > 35 || temp < 10) {
      if (highestSeverity === 'NORMAL') highestSeverity = 'MEDIUM';
      reasons.push(`Abnormal temperature (${temp.toFixed(1)}°C)`);
      affectedMetrics.push('temperature');
      score += 0.1;
    }

    // Evaluate Soil Moisture
    if (soilMoisture < 10) {
      highestSeverity = 'CRITICAL';
      criticalCount++;
      reasons.push(`Critically low soil moisture (${soilMoisture.toFixed(1)}%)`);
      affectedMetrics.push('soil_moisture');
      score += 0.5;
    } else if (soilMoisture < 15) {
      if (highestSeverity !== 'CRITICAL') highestSeverity = 'HIGH';
      highCount++;
      reasons.push(`Low soil moisture (${soilMoisture.toFixed(1)}%)`);
      affectedMetrics.push('soil_moisture');
      score += 0.3;
    } else if (soilMoisture < 25) {
      if (highestSeverity === 'NORMAL') highestSeverity = 'MEDIUM';
      reasons.push(`Sub-optimal soil moisture (${soilMoisture.toFixed(1)}%)`);
      affectedMetrics.push('soil_moisture');
      score += 0.15;
    }

    // Evaluate Humidity
    if (humidity > 95 || humidity < 15) {
      if (highestSeverity !== 'CRITICAL') highestSeverity = 'HIGH';
      highCount++;
      reasons.push(`Extreme humidity (${humidity.toFixed(1)}%)`);
      affectedMetrics.push('humidity');
      score += 0.2;
    } else if (humidity > 85 || humidity < 25) {
      if (highestSeverity === 'NORMAL') highestSeverity = 'MEDIUM';
      reasons.push(`Abnormal humidity (${humidity.toFixed(1)}%)`);
      affectedMetrics.push('humidity');
      score += 0.1;
    }

    // Compound effects
    if (criticalCount >= 2 || (criticalCount === 1 && highCount >= 1)) {
      score = Math.min(1.0, score + 0.2);
      reasons.push('Multiple severe conditions detected concurrently.');
    }
    
    // Cap score
    score = Math.min(1.0, score);

    // Generate recommendations
    if (highestSeverity === 'CRITICAL') {
      if (affectedMetrics.includes('soil_moisture') && affectedMetrics.includes('temperature')) {
        recommendation = "Immediate field inspection and emergency irrigation required to prevent severe crop damage.";
      } else if (affectedMetrics.includes('temperature')) {
        recommendation = "Activate cooling systems (if available) or shade covers immediately.";
      } else {
        recommendation = "Critical sensor thresholds breached. Immediate action required.";
      }
    } else if (highestSeverity === 'HIGH') {
       if (affectedMetrics.includes('soil_moisture')) {
         recommendation = "Schedule irrigation within the next 12 hours.";
       } else if (affectedMetrics.includes('humidity') && humidity > 85) {
         recommendation = "Monitor for fungal disease risk due to sustained high humidity.";
       } else {
         recommendation = "Investigate abnormal readings and prepare mitigating actions.";
       }
    }

    return {
      severity: highestSeverity,
      score,
      reasons,
      affectedMetrics,
      recommendation
    };
  }
};
