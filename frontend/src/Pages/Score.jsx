import { useState, useEffect } from 'react';
import scoreService from '../Services/scoreService';
import { Trophy, TrendingUp, Target, Zap } from 'lucide-react';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const gradeConfig = {
  A: { stroke: '#10b981', text: '#10b981', glow: 'rgba(16,185,129,0.6)',  bg: 'rgba(16,185,129,0.08)',  border: 'rgba(16,185,129,0.25)',  bar: 'linear-gradient(90deg,#10b981,#34d399,#10b981)' },
  B: { stroke: 'var(--cyan)', text: 'var(--cyan)', glow: 'rgba(0,212,255,0.6)', bg: 'rgba(0,212,255,0.08)', border: 'rgba(0,212,255,0.25)', bar: 'linear-gradient(90deg,#00d4ff,#38bdf8,#00d4ff)' },
  C: { stroke: '#f59e0b', text: '#f59e0b', glow: 'rgba(245,158,11,0.6)',  bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.25)',  bar: 'linear-gradient(90deg,#f59e0b,#fcd34d,#f59e0b)' },
  D: { stroke: '#f97316', text: '#f97316', glow: 'rgba(249,115,22,0.6)',  bg: 'rgba(249,115,22,0.08)',  border: 'rgba(249,115,22,0.25)',  bar: 'linear-gradient(90deg,#f97316,#fb923c,#f97316)' },
  F: { stroke: '#f43f5e', text: '#f43f5e', glow: 'rgba(244,63,94,0.6)',   bg: 'rgba(244,63,94,0.08)',   border: 'rgba(244,63,94,0.25)',   bar: 'linear-gradient(90deg,#f43f5e,#fb7185,#f43f5e)' },
};

const ScoreRing = ({ score, grade }) => {
  const cfg = gradeConfig[grade] || gradeConfig.C;
  const radius = 54;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;
  return (
    <div style={{ position: 'relative', width: 180, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      {/* Outer glow */}
      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(circle, ${cfg.glow.replace('0.6','0.06')} 0%, transparent 70%)` }} />
      <svg className="score-ring-svg" style={{ transform: 'rotate(-90deg)', filter: `drop-shadow(0 0 8px ${cfg.glow})` }} width="180" height="180">
        <circle cx="90" cy="90" r={radius} strokeWidth="10" stroke="rgba(255,255,255,0.06)" fill="none" />
        <circle cx="90" cy="90" r={radius} strokeWidth="10" strokeLinecap="round"
          stroke={cfg.stroke} fill="none"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.34,1.56,0.64,1)' }}
        />
      </svg>
      <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <span style={{ fontSize: '2.5rem', fontWeight: 900, color: cfg.text, fontFamily: "'Space Grotesk',sans-serif", textShadow: `0 0 20px ${cfg.glow}`, lineHeight: 1 }}>
          {score}
        </span>
        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: cfg.text, letterSpacing: '0.1em', fontFamily: "'Space Grotesk',sans-serif", marginTop: 2 }}>
          GRADE {grade}
        </span>
      </div>
    </div>
  );
};

const Score = () => {
  const [score, setScore] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([scoreService.getCurrentScore(), scoreService.getHistory()])
      .then(([s, h]) => { setScore(s); setHistory(h); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '60vh', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
        <div className="cyber-spinner" />
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontFamily: "'Space Grotesk',sans-serif", letterSpacing: '0.06em' }}>COMPUTING SCORE...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div className="fade-in-up">
        <h1 className="page-title">Financial Health Score</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '4px 0 0' }}>Your monthly financial wellness rating</p>
      </div>

      {score && (
        <>
          {/* Main Score Card */}
          <div className="glass-card fade-in-up delay-1" style={{ padding: 32 }}>
            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 40, flexWrap: 'wrap' }}>
              <ScoreRing score={score.score} grade={score.grade} />
              <div style={{ flex: 1, minWidth: 240 }}>
                <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 4px', fontSize: '1.2rem' }}>
                  {MONTHS[(score.month || 1) - 1]} {score.year} Performance
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 24, margin: '0 0 24px' }}>
                  {score.score >= 90 ? "🏆 Excellent! You're a financial champion." :
                   score.score >= 70 ? "💪 Great job! Keep maintaining your budget." :
                   score.score >= 50 ? "📊 Good progress. Try to reduce overspending." :
                   "📋 Needs improvement. Review your budget categories."}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
                  {[
                    { label: 'Budget', val: score.budgetScore, max: 40, icon: Target, color: 'var(--cyan)', glow: 'rgba(0,212,255,0.08)', border: 'rgba(0,212,255,0.2)' },
                    { label: 'Consistency', val: score.consistencyScore, max: 30, icon: TrendingUp, color: 'var(--violet)', glow: 'rgba(168,85,247,0.08)', border: 'rgba(168,85,247,0.2)' },
                    { label: 'Categories', val: score.categoryScore, max: 30, icon: Zap, color: '#10b981', glow: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)' },
                  ].map(({ label, val, max, icon: Icon, color, glow, border }) => (
                    <div key={label} style={{ background: glow, border: `1px solid ${border}`, borderRadius: 12, padding: '16px 12px', textAlign: 'center' }}>
                      <Icon size={20} color={color} style={{ marginBottom: 8 }} />
                      <p style={{ fontSize: '1.8rem', fontWeight: 800, color, margin: '0 0 2px', fontFamily: "'Space Grotesk',sans-serif", textShadow: `0 0 12px ${color}` }}>
                        {val || 0}
                      </p>
                      <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', margin: 0, fontFamily: "'Space Grotesk',sans-serif", letterSpacing: '0.06em' }}>
                        {label} / {max}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Badges */}
          {score.badges && score.badges.length > 0 && (
            <div className="glass-card fade-in-up delay-2" style={{ padding: 24 }}>
              <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 16px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Trophy size={18} color="#f59e0b" /> Earned Badges
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {score.badges.map((badge, i) => (
                  <span key={i} className="holo-badge">{badge}</span>
                ))}
              </div>
            </div>
          )}

          {/* Score History */}
          {history.length > 1 && (
            <div className="glass-card fade-in-up delay-3" style={{ padding: 24 }}>
              <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 20px', fontSize: '1rem' }}>
                Score History
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {history.slice(0, 6).map((h, i) => {
                  const cfg = gradeConfig[h.grade] || gradeConfig.C;
                  return (
                    <div key={i} className={`fade-in-up delay-${Math.min(i+1,5)}`} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', width: 60, flexShrink: 0, fontFamily: "'Space Grotesk',sans-serif" }}>
                        {MONTHS[(h.month || 1) - 1]} {h.year}
                      </span>
                      <div style={{ flex: 1, height: 8, background: 'rgba(255,255,255,0.06)', borderRadius: 99, overflow: 'hidden' }}>
                        <div style={{
                          height: '100%', borderRadius: 99,
                          background: cfg.bar, backgroundSize: '200% 100%',
                          animation: 'progressShimmer 2s linear infinite',
                          width: `${h.score}%`,
                          transition: 'width 0.9s cubic-bezier(0.34,1.56,0.64,1)',
                          boxShadow: `0 0 8px ${cfg.glow}`,
                        }} />
                      </div>
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: cfg.text, width: 70, textAlign: 'right', flexShrink: 0, fontFamily: "'Space Grotesk',sans-serif" }}>
                        {h.score} ({h.grade})
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Score;
