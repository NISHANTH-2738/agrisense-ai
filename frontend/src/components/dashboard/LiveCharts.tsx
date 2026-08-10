import React, { useMemo, useState } from 'react';
import { useRealtimeStore } from '../../stores/realtimeStore';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format } from 'date-fns';
import { EmptyState } from '../UIStates';

type MetricOption = 'all' | 'temperature' | 'humidity' | 'soilMoisture' | 'light';

export function LiveCharts() {
  const history = useRealtimeStore((state) => state.history);
  const [selectedMetric, setSelectedMetric] = useState<MetricOption>('all');

  // Prepare data for recharts: requires chronological order (oldest first)
  // Since multiple sensors emit at the same timestamp, we group and average them 
  // to create a smooth farm-level trend line.
  const chartData = useMemo(() => {
    const grouped = new Map<string, { count: number, temperature: number, humidity: number, soilMoisture: number, light: number }>();
    
    [...history].reverse().forEach(reading => {
      // Group by second
      const time = format(new Date(reading.timestamp), 'HH:mm:ss');
      if (!grouped.has(time)) {
        grouped.set(time, { count: 0, temperature: 0, humidity: 0, soilMoisture: 0, light: 0 });
      }
      const g = grouped.get(time)!;
      g.count += 1;
      g.temperature += reading.temperature;
      g.humidity += reading.humidity;
      g.soilMoisture += reading.soilMoisture;
      g.light += (reading.lightIntensityLux || 0);
    });

    return Array.from(grouped.entries()).map(([time, data]) => ({
      time,
      temperature: Number((data.temperature / data.count).toFixed(1)),
      humidity: Number((data.humidity / data.count).toFixed(1)),
      soilMoisture: Number((data.soilMoisture / data.count).toFixed(1)),
      light: Number((data.light / data.count).toFixed(0)),
    }));
  }, [history]);

  if (chartData.length === 0) {
    return (
      <div className="h-[400px]">
        <EmptyState title="Waiting for sensor history" message="Charts will appear when data starts streaming." />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[450px] w-full gap-4">
      <div className="flex justify-end px-4">
        <select 
          className="border border-gray-300 rounded-md p-2 text-sm text-gray-700 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-main"
          value={selectedMetric}
          onChange={(e) => setSelectedMetric(e.target.value as MetricOption)}
        >
          <option value="all">All Metrics</option>
          <option value="temperature">Temperature (°C)</option>
          <option value="humidity">Humidity (%)</option>
          <option value="soilMoisture">Soil Moisture (%)</option>
          <option value="light">Light Intensity (Lux)</option>
        </select>
      </div>

      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="time" 
              tick={{ fontSize: 12 }} 
              tickMargin={10}
              minTickGap={30}
            />
            
            {/* Conditional YAxis */}
            {(selectedMetric === 'all' || selectedMetric === 'temperature' || selectedMetric === 'soilMoisture') && (
              <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
            )}
            {(selectedMetric === 'all' || selectedMetric === 'humidity') && (
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
            )}
            {(selectedMetric === 'all' || selectedMetric === 'light') && (
              <YAxis yAxisId="light" orientation="right" dx={30} tick={{ fontSize: 12 }} />
            )}
            
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Legend wrapperStyle={{ paddingTop: '20px' }} />
            
            {(selectedMetric === 'all' || selectedMetric === 'temperature') && (
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="temperature" 
                name="Temperature (°C)"
                stroke="#f97316" 
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
                isAnimationActive={false}
              />
            )}
            
            {(selectedMetric === 'all' || selectedMetric === 'soilMoisture') && (
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="soilMoisture" 
                name="Soil Moisture (%)"
                stroke="#14b8a6" 
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
                isAnimationActive={false}
              />
            )}

            {(selectedMetric === 'all' || selectedMetric === 'humidity') && (
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="humidity" 
                name="Humidity (%)"
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
                isAnimationActive={false}
              />
            )}
            
            {(selectedMetric === 'all' || selectedMetric === 'light') && (
              <Line 
                yAxisId="light"
                type="monotone" 
                dataKey="light" 
                name="Light Intensity (Lux)"
                stroke="#eab308" 
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
                isAnimationActive={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
