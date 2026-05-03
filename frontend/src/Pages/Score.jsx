import { useState, useEffect } from 'react';
import scoreService from '../Services/scoreService';
import { Trophy, TrendingUp, Target, Zap } from 'lucide-react';

const gradeColors = {
  A: { ring: 'stroke-emerald-500', text: 'text-emerald-600', bg: 'bg-emerald-50', bar: 'bg-emerald-400' },
  B: { ring: 'stroke-indigo-500',  text: 'text-indigo-600',  bg: 'bg-indigo-50', bar: 'bg-indigo-400' },
  C: { ring: 'stroke-amber-500',   text: 'text-amber-600',   bg: 'bg-amber-50', bar: 'bg-amber-400' },
  D: { ring: 'stroke-orange-500',  text: 'text-orange-600',  bg: 'bg-orange-50', bar: 'bg-orange-400' },
  F: { ring: 'stroke-red-500',     text: 'text-red-600',     bg: 'bg-red-50', bar: 'bg-red-400' },
};

const ScoreRing = ({ score, grade }) => {
  const cfg = gradeColors[grade] || gradeColors.C;
  const radius = 54;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;
  return (
    <div className="relative flex items-center justify-center w-44 h-44">
      <svg className="rotate-[-90deg]" width="176" height="176">
        <circle cx="88" cy="88" r={radius} strokeWidth="12" stroke="#e5e7eb" fill="none" />
        <circle cx="88" cy="88" r={radius} strokeWidth="12" strokeLinecap="round"
          className={cfg.ring} fill="none"
          strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s ease' }} />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className={`text-4xl font-black ${cfg.text}`}>{score}</span>
        <span className={`text-sm font-bold ${cfg.text}`}>Grade {grade}</span>
      </div>
    </div>
  );
};

const Score = () => {
  const [score, setScore] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  useEffect(() => {
    Promise.all([scoreService.getCurrentScore(), scoreService.getHistory()])
      .then(([s, h]) => { setScore(s); setHistory(h); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex h-64 items-center justify-center text-gray-400">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Financial Health Score</h1>
        <p className="text-gray-500">Your monthly financial wellness rating</p>
      </div>

      {score && (
        <>
          {/* Main Score Card */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <ScoreRing score={score.score} grade={score.grade} />
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-900 mb-1">
                  {MONTHS[(score.month || 1) - 1]} {score.year} Score
                </h2>
                <p className="text-gray-500 text-sm mb-6">
                  {score.score >= 90 ? "Excellent! You're a financial champion 🏆" :
                   score.score >= 70 ? "Great job! Keep maintaining your budget 💪" :
                   score.score >= 50 ? "Good progress. Try to reduce overspending 📊" :
                   "Needs improvement. Review your budget categories 📋"}
                </p>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Budget', val: score.budgetScore, max: 40, icon: Target, bg: 'bg-indigo-50', text: 'text-indigo-700', iconColor: 'text-indigo-500' },
                    { label: 'Consistency', val: score.consistencyScore, max: 30, icon: TrendingUp, bg: 'bg-violet-50', text: 'text-violet-700', iconColor: 'text-violet-500' },
                    { label: 'Categories', val: score.categoryScore, max: 30, icon: Zap, bg: 'bg-pink-50', text: 'text-pink-700', iconColor: 'text-pink-500' },
                  ].map(({ label, val, max, icon: Icon, bg, text, iconColor }) => (
                    <div key={label} className={`${bg} rounded-xl p-4 text-center`}>
                      <Icon size={20} className={`${iconColor} mx-auto mb-2`} />
                      <p className={`text-2xl font-bold ${text}`}>{val || 0}</p>
                      <p className={`text-xs ${iconColor}`}>{label} / {max}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Badges */}
          {score.badges && score.badges.length > 0 && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Trophy size={20} className="text-amber-500" /> Earned Badges
              </h3>
              <div className="flex flex-wrap gap-3">
                {score.badges.map((badge, i) => (
                  <span key={i} className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 text-amber-800 font-medium text-sm">
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* History */}
          {history.length > 1 && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-900 mb-4">Score History</h3>
              <div className="space-y-3">
                {history.slice(0, 6).map((h, i) => {
                  const cfg = gradeColors[h.grade] || gradeColors.C;
                  return (
                    <div key={i} className="flex items-center gap-4">
                      <span className="text-sm text-gray-500 w-20 flex-shrink-0">
                        {MONTHS[(h.month || 1) - 1]} {h.year}
                      </span>
                      <div className="flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden">
                        <div className={`h-2.5 rounded-full ${cfg.bar}`}
                          style={{ width: `${h.score}%`, transition: 'width 0.8s ease' }} />
                      </div>
                      <span className={`text-sm font-bold ${cfg.text} w-12 text-right`}>{h.score} ({h.grade})</span>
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
