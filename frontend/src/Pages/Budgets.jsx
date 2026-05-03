import { useState, useEffect } from 'react';
import budgetService from '../Services/budgetService';
import { Plus, Trash2, Wallet, X } from 'lucide-react';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const Budgets = () => {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  const fetchBudgets = async () => {
    try {
      setLoading(true);
      const data = await budgetService.getBudgets(month, year);
      setBudgets(data);
    } catch { setBudgets([]); } finally { setLoading(false); }
  };

  useEffect(() => {
    let cancelled = false;
    budgetService.getBudgets(month, year)
      .then(data => { if (!cancelled) { setBudgets(data); setLoading(false); } })
      .catch(() => { if (!cancelled) { setBudgets([]); setLoading(false); } });
    return () => { cancelled = true; };
  }, [month, year]);

  const handleCreate = async (e) => {
    e.preventDefault(); setError('');
    try {
      await budgetService.create({ amount: parseFloat(amount), month, year });
      setAmount(''); setShowForm(false); fetchBudgets();
    } catch (err) { setError(err.response?.data?.error || 'Failed to save budget'); }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this budget?')) { await budgetService.delete(id); fetchBudgets(); }
  };

  const totalBudget = budgets.reduce((s, b) => s + Number(b.amount), 0);
  const totalSpent  = budgets.reduce((s, b) => s + Number(b.spent || 0), 0);
  const overallPct  = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;

  const getPctClass = (pct) => pct >= 100 ? 'danger' : pct >= 80 ? 'warning' : '';
  const getPctColor = (pct) => pct >= 100 ? '#f43f5e' : pct >= 80 ? '#f59e0b' : '#10b981';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div className="fade-in-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Budget Planner</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '4px 0 0' }}>Set monthly limits and track spending</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <select value={month} onChange={e => setMonth(Number(e.target.value))}
            className="cyber-input cyber-select" style={{ width: 'auto', padding: '8px 30px 8px 12px' }}>
            {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          <select value={year} onChange={e => setYear(Number(e.target.value))}
            className="cyber-input cyber-select" style={{ width: 'auto', padding: '8px 30px 8px 12px' }}>
            {[2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <button onClick={() => setShowForm(!showForm)} className={`cyber-btn ${showForm ? 'cyber-btn-ghost' : 'cyber-btn-cyan'}`}>
            {showForm ? <><X size={15}/> Cancel</> : <><Plus size={15}/> Add Budget</>}
          </button>
        </div>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="glass-card fade-in-up" style={{ padding: 24 }}>
          <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 16px', fontSize: '1rem' }}>
            Set Monthly Budget — {MONTHS[month - 1]} {year}
          </h2>
          {error && <div className="cyber-error" style={{ marginBottom: 14 }}>⚠ {error}</div>}
          <form onSubmit={handleCreate} style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label className="cyber-label">Budget Amount ($)</label>
              <input type="number" step="0.01" required value={amount}
                onChange={e => setAmount(e.target.value)}
                className="cyber-input" placeholder="e.g. 3000" />
            </div>
            <button type="submit" className="cyber-btn cyber-btn-cyan" style={{ paddingTop: 11, paddingBottom: 11 }}>Save</button>
          </form>
        </div>
      )}

      {/* Overall Summary */}
      {budgets.length > 0 && (
        <div className="glass-card fade-in-up delay-1" style={{ padding: 24, borderTop: `2px solid ${overallPct >= 100 ? '#f43f5e' : overallPct >= 80 ? '#f59e0b' : '#10b981'}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: 0, fontSize: '1rem' }}>
              Overall — {MONTHS[month - 1]} {year}
            </h3>
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: getPctColor(overallPct), fontFamily: "'Space Grotesk',sans-serif" }}>
              ${totalSpent.toFixed(2)} / ${totalBudget.toFixed(2)}
            </span>
          </div>
          <div className="cyber-progress-track">
            <div className={`cyber-progress-bar ${getPctClass(overallPct)}`} style={{ width: `${overallPct}%` }} />
          </div>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: '8px 0 0', fontFamily: "'Space Grotesk',sans-serif" }}>
            {overallPct.toFixed(1)}% utilized
          </p>
        </div>
      )}

      {/* Budget List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
          <div className="cyber-spinner" />
        </div>
      ) : budgets.length === 0 ? (
        <div className="glass-card fade-in-up" style={{ padding: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 16 }}>
          <div style={{ width: 72, height: 72, borderRadius: 20, background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Wallet size={36} color="var(--text-muted)" />
          </div>
          <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: 0, fontSize: '1.2rem' }}>No Budget Set</h2>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.875rem' }}>Click "Add Budget" to set your monthly spending limit.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {budgets.map((b, i) => {
            const pct = Math.min(Number(b.percentUsed) || 0, 100);
            const over = pct >= 100;
            const warn = pct >= 80;
            return (
              <div key={b.id} className={`glass-card fade-in-up delay-${Math.min(i+1,5)}`} style={{ padding: 20, borderTop: `2px solid ${over ? '#f43f5e' : warn ? '#f59e0b' : 'var(--cyan)'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <h4 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 2px', fontSize: '0.95rem' }}>
                      {b.category ? b.category.name : 'Overall Budget'}
                    </h4>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: 0, letterSpacing: '0.06em', fontFamily: "'Space Grotesk',sans-serif" }}>
                      {MONTHS[b.month - 1]} {b.year}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 700, color: getPctColor(pct), fontFamily: "'Space Grotesk',sans-serif" }}>
                      ${Number(b.spent).toFixed(2)} / ${Number(b.amount).toFixed(2)}
                    </span>
                    <button onClick={() => handleDelete(b.id)} className="cyber-btn cyber-btn-danger" style={{ padding: '6px 8px', borderRadius: 8 }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="cyber-progress-track">
                  <div className={`cyber-progress-bar ${getPctClass(pct)}`} style={{ width: `${pct}%` }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: '0.72rem', fontFamily: "'Space Grotesk',sans-serif" }}>
                  <span style={{ color: 'var(--text-muted)' }}>{pct.toFixed(1)}% used</span>
                  <span style={{ color: over ? '#f43f5e' : 'var(--text-muted)', fontWeight: over ? 700 : 400 }}>
                    {over ? `⚠ Over by $${Math.abs(Number(b.remaining)).toFixed(2)}` : `$${Number(b.remaining).toFixed(2)} remaining`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Budgets;
