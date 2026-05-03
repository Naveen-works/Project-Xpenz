import { useState, useEffect } from 'react';
import recurringService from '../Services/recurringService';
import { Plus, Trash2, ToggleLeft, ToggleRight, RefreshCw, X } from 'lucide-react';

const DAYS = Array.from({ length: 28 }, (_, i) => i + 1);

const Recurring = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ description: '', amount: '', currency: 'USD', dayOfMonth: 1 });
  const [error, setError] = useState('');

  const fetchItems = async () => {
    try { setLoading(true); const data = await recurringService.getAll(); setItems(data); }
    catch { setItems([]); } finally { setLoading(false); }
  };

  useEffect(() => { fetchItems(); }, []); // eslint-disable-line

  const handleCreate = async (e) => {
    e.preventDefault(); setError('');
    try {
      await recurringService.create({ ...form, amount: parseFloat(form.amount), dayOfMonth: Number(form.dayOfMonth) });
      setForm({ description: '', amount: '', currency: 'USD', dayOfMonth: 1 });
      setShowForm(false); fetchItems();
    } catch (err) { setError(err.response?.data?.error || 'Failed to create'); }
  };

  const handleToggle = async (id) => { await recurringService.toggle(id); fetchItems(); };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this recurring expense?')) { await recurringService.delete(id); fetchItems(); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div className="fade-in-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Recurring Expenses</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '4px 0 0' }}>Auto-logged subscriptions on a fixed day each month</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className={`cyber-btn ${showForm ? 'cyber-btn-ghost' : 'cyber-btn-cyan'}`}>
          {showForm ? <><X size={15}/> Cancel</> : <><Plus size={15}/> Add Recurring</>}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="glass-card fade-in-up" style={{ padding: 24 }}>
          <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 18px', fontSize: '1rem' }}>New Recurring Expense</h2>
          {error && <div className="cyber-error" style={{ marginBottom: 14 }}>⚠ {error}</div>}
          <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 14 }}>
            <div style={{ gridColumn: '1 / span 2' }}>
              <label className="cyber-label">Description</label>
              <input type="text" required value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                className="cyber-input" placeholder="Netflix, Rent, Gym…" />
            </div>
            <div>
              <label className="cyber-label">Amount</label>
              <input type="number" step="0.01" required value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
                className="cyber-input" placeholder="0.00" />
            </div>
            <div>
              <label className="cyber-label">Day of Month</label>
              <select value={form.dayOfMonth} onChange={e => setForm({ ...form, dayOfMonth: e.target.value })}
                className="cyber-input cyber-select">
                {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gridColumn: '1/-1' }}>
              <button type="submit" className="cyber-btn cyber-btn-cyan">Save Recurring Expense</button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}><div className="cyber-spinner" /></div>
      ) : items.length === 0 ? (
        <div className="glass-card fade-in-up" style={{ padding: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 16 }}>
          <div style={{ width: 72, height: 72, borderRadius: 20, background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <RefreshCw size={36} color="var(--text-muted)" />
          </div>
          <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: 0, fontSize: '1.2rem' }}>No Recurring Expenses</h2>
          <p style={{ color: 'var(--text-muted)', margin: 0, maxWidth: 340, fontSize: '0.875rem', lineHeight: 1.6 }}>Add subscriptions like Netflix, Rent, or Gym memberships. They'll be auto-logged on the specified day each month.</p>
        </div>
      ) : (
        <div className="glass-card fade-in-up delay-1" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="cyber-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Amount</th>
                <th>Day</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td style={{ fontWeight: 600 }}>{item.description}</td>
                  <td>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontFamily: "'Space Grotesk',sans-serif" }}>
                      ${Number(item.amount).toFixed(2)}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginLeft: 5 }}>{item.currency}</span>
                  </td>
                  <td>
                    <span className="neon-badge neon-badge-violet">Day {item.dayOfMonth}</span>
                  </td>
                  <td>
                    <span className={`neon-badge ${item.active ? 'neon-badge-green' : 'neon-badge-amber'}`}>
                      {item.active ? '● Active' : '○ Paused'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                      <button onClick={() => handleToggle(item.id)}
                        className="cyber-btn cyber-btn-ghost"
                        style={{ padding: '6px 10px', borderRadius: 8 }}
                        title={item.active ? 'Pause' : 'Activate'}
                      >
                        {item.active
                          ? <ToggleRight size={18} color="#10b981" />
                          : <ToggleLeft size={18} color="var(--text-muted)" />}
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="cyber-btn cyber-btn-danger" style={{ padding: '6px 9px', borderRadius: 8 }}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Recurring;
