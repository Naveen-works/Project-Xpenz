import { useState, useEffect } from 'react';
import insightService from '../Services/insightService';
import { Lightbulb, TrendingUp, AlertTriangle, RefreshCw, Info } from 'lucide-react';

const typeConfig = {
  WARNING:  { icon: AlertTriangle,  bg: 'bg-amber-50',  border: 'border-amber-200',  text: 'text-amber-700',  iconColor: 'text-amber-500' },
  FORECAST: { icon: TrendingUp,     bg: 'bg-indigo-50', border: 'border-indigo-200', text: 'text-indigo-700', iconColor: 'text-indigo-500' },
  SUCCESS:  { icon: Lightbulb,      bg: 'bg-green-50',  border: 'border-green-200',  text: 'text-green-700',  iconColor: 'text-green-500' },
  INFO:     { icon: Info,           bg: 'bg-blue-50',   border: 'border-blue-200',   text: 'text-blue-700',   iconColor: 'text-blue-500' },
};

const Insights = () => {
  const [forecast, setForecast] = useState(null);
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    insightService.getInsights()
      .then(data => { if (!cancelled) { setLoading(false); setInsights(data); } })
      .catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    setError('');
    try {
      const result = await insightService.generateInsights();
      setForecast(result);
      setInsights(result.recentInsights || []);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to generate insights');
    } finally { setGenerating(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI Insights</h1>
          <p className="text-gray-500">Gemini-powered analysis of your spending</p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-md shadow-indigo-200"
        >
          <RefreshCw size={18} className={generating ? 'animate-spin' : ''} />
          {generating ? 'Analysing...' : 'Run AI Analysis'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">{error}</div>
      )}

      {forecast && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Forecast Card */}
          <div className="bg-gradient-to-br from-indigo-600 to-violet-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <TrendingUp size={22} />
              </div>
              <h3 className="font-bold text-lg">Next Month Forecast</h3>
            </div>
            <p className="text-4xl font-bold mb-3">
              ${Number(forecast.forecastAmount).toFixed(2)}
            </p>
            <p className="text-indigo-100 text-sm leading-relaxed">{forecast.forecastNarrative}</p>
          </div>

          {/* Anomalies */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <AlertTriangle size={20} className="text-amber-500" /> Spending Anomalies
            </h3>
            {forecast.anomalies && forecast.anomalies.length > 0 ? (
              <div className="space-y-3">
                {forecast.anomalies.map((a, i) => (
                  <div key={i} className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800">
                    {a}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-sm">No anomalies detected. Your spending looks healthy! ✅</p>
            )}
          </div>
        </div>
      )}

      {/* Recent Insights History */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h3 className="font-bold text-gray-900 mb-4">Insight History</h3>
        {loading ? (
          <div className="text-gray-400 text-center py-8">Loading...</div>
        ) : insights.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
              <Lightbulb size={32} className="text-indigo-400" />
            </div>
            <p className="text-gray-500 max-w-sm">
              No insights yet. Click <strong>"Run AI Analysis"</strong> above to generate your first AI-powered forecast and anomaly detection.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {insights.map((insight) => {
              const cfg = typeConfig[insight.type] || typeConfig.INFO;
              const Icon = cfg.icon;
              return (
                <div key={insight.id} className={`flex items-start gap-3 p-4 rounded-xl border ${cfg.bg} ${cfg.border}`}>
                  <Icon size={18} className={`${cfg.iconColor} mt-0.5 flex-shrink-0`} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${cfg.text} leading-relaxed`}>{insight.message}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(insight.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Insights;
