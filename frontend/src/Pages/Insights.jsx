import { useState, useEffect } from 'react';
import insightService from '../Services/insightService';
import { Lightbulb, TrendingUp, AlertTriangle, RefreshCw, Info, Zap } from 'lucide-react';

const typeConfig = {
  WARNING:  { icon: AlertTriangle, borderColor: 'rgba(245,158,11,0.3)',  bg: 'rgba(245,158,11,0.06)',  textColor: '#fbbf24',  iconColor: '#f59e0b', label: 'WARNING' },
  FORECAST: { icon: TrendingUp,    borderColor: 'rgba(0,212,255,0.3)',   bg: 'rgba(0,212,255,0.06)',   textColor: 'var(--cyan)',  iconColor: 'var(--cyan)', label: 'FORECAST' },
  SUCCESS:  { icon: Lightbulb,     borderColor: 'rgba(16,185,129,0.3)',  bg: 'rgba(16,185,129,0.06)',  textColor: '#10b981', iconColor: '#10b981', label: 'SUCCESS' },
  INFO:     { icon: Info,          borderColor: 'rgba(168,85,247,0.3)',  bg: 'rgba(168,85,247,0.06)',  textColor: 'var(--violet)', iconColor: 'var(--violet)', label: 'INFO' },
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
    setGenerating(true); setError('');
    try {
      const result = await insightService.generateInsights();
      setForecast(result);
      setInsights(result.recentInsights || []);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to generate insights');
    } finally { setGenerating(false); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div className="fade-in-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">AI Insights</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '4px 0 0' }}>Gemini-powered analysis of your spending patterns</p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="cyber-btn cyber-btn-violet"
          style={{ opacity: generating ? 0.7 : 1 }}
        >
          <RefreshCw size={16} style={{ animation: generating ? 'cyberSpin 0.8s linear infinite' : 'none' }} />
          {generating ? 'Analysing...' : 'Run AI Analysis'}
        </button>
      </div>

      {error && <div className="cyber-error fade-in">{error}</div>}

      {/* Forecast */}
      {forecast && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }} className="fade-in-up">
          {/* Forecast card */}
          <div style={{
            borderRadius: 16, padding: 28, position: 'relative', overflow: 'hidden',
            background: 'linear-gradient(135deg, rgba(0,212,255,0.12), rgba(168,85,247,0.12))',
            border: '1px solid rgba(0,212,255,0.25)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
          }}>
            {/* Background glow */}
            <div style={{ position: 'absolute', top: -40, right: -40, width: 180, height: 180, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, position: 'relative' }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(0,212,255,0.15)', border: '1px solid rgba(0,212,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <TrendingUp size={20} color="var(--cyan)" />
              </div>
              <div>
                <span className="neon-badge neon-badge-cyan" style={{ marginBottom: 2 }}>AI FORECAST</span>
                <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: 0, fontSize: '0.95rem' }}>Next Month Prediction</h3>
              </div>
            </div>
            <p style={{ fontSize: '2.8rem', fontWeight: 800, color: 'var(--cyan)', margin: '0 0 10px', fontFamily: "'Space Grotesk',sans-serif", textShadow: '0 0 20px rgba(0,212,255,0.4)', position: 'relative' }}>
              ${Number(forecast.forecastAmount).toFixed(2)}
            </p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6, margin: 0, position: 'relative' }}>{forecast.forecastNarrative}</p>
          </div>

          {/* Anomalies */}
          <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 16px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={18} color="#f59e0b" /> Spending Anomalies
            </h3>
            {forecast.anomalies && forecast.anomalies.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {forecast.anomalies.map((a, i) => (
                  <div key={i} style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 10, padding: '10px 14px', fontSize: '0.85rem', color: '#fbbf24', lineHeight: 1.5 }}>
                    ⚠ {a}
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                <span style={{ fontSize: '1.5rem' }}>✅</span>
                <p style={{ margin: '8px 0 0' }}>No anomalies detected. Your spending looks healthy!</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Insight History */}
      <div className="glass-card fade-in-up delay-2" style={{ padding: 24 }}>
        <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 20px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Zap size={18} color="var(--cyan)" /> Insight History
        </h3>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}><div className="cyber-spinner" style={{ margin: '0 auto' }} /></div>
        ) : insights.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 0', gap: 14, textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: 16, background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Lightbulb size={30} color="var(--violet)" />
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', maxWidth: 320, margin: 0, lineHeight: 1.6 }}>
              No insights yet. Click <strong style={{ color: 'var(--violet)' }}>Run AI Analysis</strong> above to generate your first AI-powered forecast.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {insights.map((insight, i) => {
              const cfg = typeConfig[insight.type] || typeConfig.INFO;
              const Icon = cfg.icon;
              return (
                <div key={insight.id} className={`fade-in-up delay-${Math.min(i+1,5)}`} style={{
                  display: 'flex', alignItems: 'flex-start', gap: 12,
                  padding: '14px 16px', borderRadius: 10,
                  background: cfg.bg, border: `1px solid ${cfg.borderColor}`,
                }}>
                  <Icon size={17} color={cfg.iconColor} style={{ marginTop: 2, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <span style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.1em', color: cfg.iconColor, fontFamily: "'Space Grotesk',sans-serif" }}>{cfg.label}</span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{new Date(insight.createdAt).toLocaleString()}</span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: cfg.textColor, margin: 0, lineHeight: 1.6 }}>{insight.message}</p>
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
