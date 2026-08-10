import React, { useMemo } from 'react';
import { useRealtimeStore } from '../../stores/realtimeStore';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format } from 'date-fns';
import { EmptyState } from '../UIStates';

export function LiveCharts() {
  const history = useRealtimeStore((state) => state.history);

  // Prepare data for recharts: requires chronological order (oldest first)
  const chartData = useMemo(() => {
    return [...history].reverse().map(reading => ({
      time: format(new Date(reading.timestamp), 'HH:mm:ss'),
      temperature: Number(reading.temperature.toFixed(1)),
      humidity: Number(reading.humidity.toFixed(1)),
      soilMoisture: Number(reading.soilMoisture.toFixed(1)),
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
    <div className="h-[400px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="time" 
            tick={{ fontSize: 12 }} 
            tickMargin={10}
            minTickGap={30}
          />
          <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
          <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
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
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
