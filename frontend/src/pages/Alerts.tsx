import React, { useEffect, useState } from 'react';
import { alertsApi } from '../services/api';
import { mockRealtime } from '../services/mock/mockRealtime';
import { LoadingSpinner, ErrorState, EmptyState } from '../components/UIStates';
import { AlertTriangle, Info } from 'lucide-react';
import { format } from 'date-fns';

export function Alerts() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    alertsApi.getAlerts()
      .then(data => {
        setAlerts(Array.isArray(data) ? data : (data.alerts || []));
        setError(null);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));

    const handleAlert = (newAlert: any) => {
      setAlerts((prev) => [newAlert, ...prev]);
    };

    mockRealtime.on('ALERT', handleAlert);

    return () => {
      mockRealtime.off('ALERT', handleAlert);
    };
  }, []);

  if (loading) return <LoadingSpinner message="Loading alerts..." />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Alert Center</h1>
        <p className="text-gray-500">System warnings and critical notifications</p>
      </div>

      {alerts.length === 0 ? (
        <EmptyState title="No Active Alerts" message="Everything is operating normally." />
      ) : (
        <div className="space-y-4">
          {alerts.map((alert, idx) => (
            <div key={alert.id || idx} className="glass-panel p-4 flex gap-4 border-l-4 border-l-red-500">
              <div className="bg-red-100 text-red-500 p-2 rounded-lg h-fit">
                <AlertTriangle size={20} />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-gray-900">{alert.condition || alert.message || 'System Alert'}</h3>
                  <span className="text-xs text-gray-500">{alert.timestamp ? format(new Date(alert.timestamp), 'PPpp') : 'Unknown time'}</span>
                </div>
                <div className="mt-1 text-sm text-gray-600">
                  <p><strong>Sensor:</strong> {alert.sensor_id || 'N/A'}</p>
                  {alert.recommended_action && <p className="mt-2 text-primary-dark"><strong>Action:</strong> {alert.recommended_action}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
