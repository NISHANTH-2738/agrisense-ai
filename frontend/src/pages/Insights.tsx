import React, { useEffect, useState } from 'react';
import { anomaliesApi } from '../services/api';
import { Sparkles, ArrowRight, Lightbulb } from 'lucide-react';
import { LoadingSpinner, ErrorState, EmptyState } from '../components/UIStates';

export function Insights() {
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    anomaliesApi.getAnomalies()
      .then(data => {
        setAnomalies(Array.isArray(data) ? data : (data.anomalies || []));
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Generating AI Insights..." />;
  if (error) return <ErrorState message={error} />;

  // Group anomalies to create synthetic insights for the mock UI
  const recentHighScoring = anomalies.filter(a => a.anomaly_score > 0.6).slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Sparkles className="text-primary" /> AI Insights
        </h1>
        <p className="text-gray-500">Automated agronomic analysis and recommendations</p>
      </div>

      {recentHighScoring.length === 0 ? (
        <EmptyState title="No Actionable Insights" message="Conditions are currently optimal. No AI recommendations needed." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {recentHighScoring.map((anomaly, idx) => (
            <div key={idx} className="glass-panel p-6 flex flex-col justify-between border-t-4 border-t-primary">
              <div>
                <div className="flex items-center gap-2 text-primary font-bold mb-4">
                  <Lightbulb size={20} />
                  <span>Recommendation for {anomaly.sensor_id}</span>
                </div>
                <p className="text-gray-900 font-medium mb-2">{anomaly.reason}</p>
                <p className="text-sm text-gray-600 mb-6">
                  Based on recent anomaly detection (score: {(anomaly.anomaly_score * 100).toFixed(0)}%), 
                  immediate intervention is suggested to maintain crop yield targets.
                </p>
              </div>
              <button className="flex items-center justify-between w-full bg-primary/10 hover:bg-primary/20 text-primary-dark font-semibold py-3 px-4 rounded-xl transition-colors">
                Take Action <ArrowRight size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
