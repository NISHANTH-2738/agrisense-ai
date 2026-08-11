import React, { useEffect, useState } from 'react';
import { anomaliesApi } from '../services/api';
import { mockRealtime } from '../services/mock/mockRealtime';
import { Sparkles, ArrowRight, Lightbulb, Bot, Droplets, Wind } from 'lucide-react';
import { LoadingSpinner, ErrorState, EmptyState } from '../components/UIStates';

export function Insights() {
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Initial fetch of local generated anomalies
    anomaliesApi.getAnomalies()
      .then(data => {
        setAnomalies(Array.isArray(data) ? data : (data.anomalies || []));
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));

    // Listen for real n8n webhook responses!
    const handleAiInsight = (payload: any) => {
      setAnomalies(prev => [
        {
          sensor_id: payload.sensor_id,
          reason: payload.message,
          anomaly_score: 0.99, // Force it to show up as high scoring
          is_n8n_insight: true 
        },
        ...prev
      ]);
    };

    mockRealtime.on('AI_INSIGHT', handleAiInsight);
    return () => {
      mockRealtime.off('AI_INSIGHT', handleAiInsight);
    };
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
          {recentHighScoring.map((anomaly, idx) => {
            
            // Determine contextual quick actions based on the anomaly string
            const text = anomaly.reason.toLowerCase();
            let actionText = "Dispatch Field Scout";
            let icon = <ArrowRight size={18} />;
            
            if (text.includes('moisture') || text.includes('dry') || text.includes('drought')) {
              actionText = "Activate Drip Irrigation";
              icon = <Droplets size={18} />;
            } else if (text.includes('temp') || text.includes('heat') || text.includes('hot')) {
              actionText = "Deploy Thermal Drone";
              icon = <Wind size={18} />;
            }

            return (
              <div key={idx} className="glass-panel p-6 flex flex-col justify-between border-t-4 border-t-primary transition-all hover:shadow-lg">
                <div>
                  <div className="flex items-center gap-2 text-primary font-bold mb-4">
                    <Lightbulb size={20} />
                    <span>Recommendation for {anomaly.sensor_id}</span>
                    {anomaly.is_n8n_insight && (
                      <span className="ml-auto bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
                        <Bot size={12} /> n8n AI
                      </span>
                    )}
                  </div>
                  <p className="text-gray-900 font-medium mb-2">{anomaly.reason}</p>
                  <p className="text-sm text-gray-600 mb-6">
                    Based on recent anomaly detection (score: {(anomaly.anomaly_score * 100).toFixed(0)}%), 
                    immediate intervention is suggested to maintain crop yield targets.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => alert(`Executing: ${actionText}`)}
                    className="flex-1 flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold py-3 px-4 rounded-xl transition-colors"
                  >
                    {icon} {actionText}
                  </button>
                  <button 
                    onClick={() => alert('Ignored')}
                    className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-500 font-semibold rounded-xl transition-colors"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  );
}
