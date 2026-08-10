import React, { useEffect, useState } from 'react';
import { anomaliesApi } from '../services/api';
import { LoadingSpinner, ErrorState, EmptyState } from '../components/UIStates';
import { Activity } from 'lucide-react';
import { format } from 'date-fns';

export function Anomalies() {
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    anomaliesApi.getAnomalies()
      .then(data => {
        setAnomalies(Array.isArray(data) ? data : (data.anomalies || []));
        setError(null);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading anomalies..." />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Anomaly Detection</h1>
        <p className="text-gray-500">AI-driven outlier and anomaly identification</p>
      </div>

      {anomalies.length === 0 ? (
        <EmptyState title="No Anomalies Detected" message="Sensor data fits expected models." />
      ) : (
        <div className="space-y-4">
          {anomalies.map((anomaly, idx) => (
            <div key={anomaly.id || idx} className="glass-panel p-4 flex gap-4 border-l-4 border-l-orange-500">
              <div className="bg-orange-100 text-orange-500 p-2 rounded-lg h-fit">
                <Activity size={20} />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-gray-900">{anomaly.reason || 'Detected Anomaly'}</h3>
                  <span className="text-xs text-gray-500">{anomaly.timestamp ? format(new Date(anomaly.timestamp), 'PPpp') : 'Unknown time'}</span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-4 text-sm text-gray-600">
                  <div><strong>Sensor:</strong> {anomaly.sensor_id || 'N/A'}</div>
                  <div><strong>Score:</strong> {anomaly.anomaly_score ? (anomaly.anomaly_score * 100).toFixed(1) + '%' : 'N/A'}</div>
                  <div className="col-span-2"><strong>Metric:</strong> {anomaly.affected_metric || 'Multiple'}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
