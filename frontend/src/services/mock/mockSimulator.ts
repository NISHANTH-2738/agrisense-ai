import { mockDb } from './mockDatabase';
import { mockRealtime } from './mockRealtime';
import { mlEngine } from './mlEngine';
import { mockScenarios, type ScenarioType } from './mockScenarios';

export class MockSimulator {
  private timer: ReturnType<typeof setInterval> | null = null;
  private intervalMs = 10000;
  private currentScenario: ScenarioType = 'Normal';
  private rowsGenerated = 0;
  private currentRowId = 1000;
  
  public isRunning = false;

  start(interval = this.intervalMs) {
    if (this.isRunning) return;
    this.intervalMs = interval;
    this.isRunning = true;
    this.timer = setInterval(() => this.tick(), this.intervalMs);
  }

  stop() {
    this.isRunning = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  reset() {
    this.stop();
    this.rowsGenerated = 0;
    this.currentRowId = 1000;
    mockDb.alerts = [];
    mockDb.anomalies = [];
    mlEngine.reset();
    // Reset sensors to normal baseline
    mockDb.sensors.forEach(s => {
      s.temperature = 24.0;
      s.humidity = 50.0;
      s.soilMoisture = 45.0;
    });
  }

  setScenario(scenario: ScenarioType) {
    this.currentScenario = scenario;
  }

  getStatus() {
    return {
      running: this.isRunning,
      interval: this.intervalMs / 1000,
      current_row: this.currentRowId,
      total_rows_replayed: this.rowsGenerated,
      scenario: this.currentScenario
    };
  }

  private tick() {
    if (mockDb.sensors.length === 0) return;

    const profile = mockScenarios[this.currentScenario];

    // Calculate new values moving towards target with realistic noise
    const applyDelta = (current: number, target: number, [minD, maxD]: [number, number]) => {
      const speedMultiplier = 3.0; 
      const diff = target - current;

      // Determine step magnitude from the profile's delta range
      const stepMagnitude = (Math.abs(minD) + Math.random() * Math.abs(maxD - minD)) * speedMultiplier;
      
      let next: number;
      if (Math.abs(diff) > stepMagnitude) {
        // We are far from target, move towards it
        next = current + (Math.sign(diff) * stepMagnitude);
      } else {
        // We are at the target, oscillate around it to simulate natural variance
        // This ensures the ML engine has a healthy standard deviation to work with
        const noise = (Math.random() - 0.5) * Math.abs(maxD) * 2;
        next = target + noise;
      }
      
      return Number(next.toFixed(2));
    };

    // Update and emit for ALL sensors every tick so the user sees changes rapidly
    mockDb.sensors.forEach(sensor => {
      sensor.temperature = applyDelta(sensor.temperature, profile.targetTemp, profile.tempDelta);
      sensor.humidity = applyDelta(sensor.humidity, profile.targetHumidity, profile.humidityDelta);
      sensor.soilMoisture = applyDelta(sensor.soilMoisture, profile.targetSoilMoisture, profile.soilMoistureDelta);
      sensor.lastSeen = new Date().toISOString();

      const evaluation = mlEngine.evaluate(sensor.id, sensor.temperature, sensor.humidity, sensor.soilMoisture);

      // Create Reading payload
      const reading = {
        id: ++this.currentRowId,
        source_row_id: this.currentRowId,
        sensor_id: sensor.id,
        farm_id: sensor.farmId,
        field_id: sensor.fieldId,
        temperature_c: sensor.temperature,
        humidity_pct: sensor.humidity,
        soil_moisture_pct: sensor.soilMoisture,
        light_intensity_lux: 10000 + (Math.random() * 2000),
        timestamp: new Date().toISOString(),
        created_at: new Date().toISOString()
      };

      // Process Severity -> Alerts & Anomalies
      if (evaluation.severity === 'HIGH' || evaluation.severity === 'CRITICAL') {
        // Create Alert
        const newAlert = {
          id: `ALT-${Date.now()}-${sensor.id}`,
          sensor_id: sensor.id,
          condition: evaluation.reasons.join(', '),
          message: `${evaluation.severity} Severity Alert on ${sensor.id}`,
          severity: evaluation.severity,
          recommended_action: evaluation.recommendation || 'Inspect immediately',
          timestamp: new Date().toISOString()
        };
        mockDb.alerts.unshift(newAlert);
        mockRealtime.emit('ALERT', newAlert);

        // Create Anomaly if score is high
        if (evaluation.score > 0.5) {
          mockDb.anomalies.unshift({
            id: `ANO-${Date.now()}-${sensor.id}`,
            sensor_id: sensor.id,
            affected_metric: evaluation.affectedMetrics.join(', '),
            anomaly_score: evaluation.score,
            reason: evaluation.insight || evaluation.reasons[0], // Use ML insight if available
            timestamp: new Date().toISOString()
          });
        }
      }

      this.rowsGenerated++;

      // Emit Realtime Event
      mockRealtime.emit('INSERT', reading);

      // Forward to external webhook if configured
      const webhookUrl = import.meta.env.VITE_WEBHOOK_URL;
      if (webhookUrl) {
        fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(reading)
        })
        .then(async res => {
          if (res.ok) {
            const data = await res.json().catch(() => null);
            // If n8n returns a JSON object with { "insight": "your AI recommendation" }
            if (data && data.insight) {
              mockRealtime.emit('AI_INSIGHT', {
                sensor_id: sensor.id,
                message: data.insight,
                timestamp: new Date().toISOString()
              });
            }
          }
        })
        .catch(err => {
          // Silently ignore webhook post errors so local UI is never blocked
          console.debug('Webhook POST notification error:', err);
        });
      }
    });
  }
}

export const mockSimulator = new MockSimulator();
