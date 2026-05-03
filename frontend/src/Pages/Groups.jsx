import { useState, useEffect } from 'react';
import groupService from '../Services/groupService';
import { Plus, Users, DollarSign, ArrowRight, X, ChevronLeft } from 'lucide-react';

const Groups = () => {
  const [groups, setGroups] = useState([]);
  const [selected, setSelected] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [debts, setDebts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [groupForm, setGroupForm] = useState({ name: '', description: '' });
  const [expenseForm, setExpenseForm] = useState({ description: '', amount: '', date: new Date().toISOString().split('T')[0] });
  const [memberEmail, setMemberEmail] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { loadGroups(); }, []); // eslint-disable-line

  const loadGroups = async () => {
    try { const data = await groupService.getGroups(); setGroups(data); }
    catch { setGroups([]); } finally { setLoading(false); }
  };

  const selectGroup = async (g) => {
    setSelected(g); setError('');
    const [exp, dbt] = await Promise.all([groupService.getExpenses(g.id), groupService.getDebts(g.id)]);
    setExpenses(exp); setDebts(dbt);
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault(); setError('');
    try {
      await groupService.createGroup(groupForm);
      setGroupForm({ name: '', description: '' }); setShowCreateGroup(false); loadGroups();
    } catch (err) { setError(err.response?.data?.error || 'Failed to create group'); }
  };

  const handleAddMember = async (e) => {
    e.preventDefault(); setError('');
    try {
      const updated = await groupService.addMember(selected.id, memberEmail);
      setSelected(updated); setMemberEmail('');
    } catch (err) { setError(err.response?.data?.error || 'User not found'); }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault(); setError('');
    try {
      await groupService.addExpense(selected.id, { ...expenseForm, amount: parseFloat(expenseForm.amount) });
      setExpenseForm({ description: '', amount: '', date: new Date().toISOString().split('T')[0] });
      setShowAddExpense(false);
      const [exp, dbt] = await Promise.all([groupService.getExpenses(selected.id), groupService.getDebts(selected.id)]);
      setExpenses(exp); setDebts(dbt);
    } catch (err) { setError(err.response?.data?.error || 'Failed to add expense'); }
  };

  /* ─── Group List View ─── */
  if (!selected) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div className="fade-in-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">Group Expenses</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '4px 0 0' }}>Split bills with friends and roommates</p>
          </div>
          <button onClick={() => setShowCreateGroup(!showCreateGroup)} className={`cyber-btn ${showCreateGroup ? 'cyber-btn-ghost' : 'cyber-btn-cyan'}`}>
            {showCreateGroup ? <><X size={15}/> Cancel</> : <><Plus size={15}/> Create Group</>}
          </button>
        </div>

        {error && <div className="cyber-error fade-in">{error}</div>}

        {showCreateGroup && (
          <div className="glass-card fade-in-up" style={{ padding: 24 }}>
            <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 18px', fontSize: '1rem' }}>New Group</h2>
            <form onSubmit={handleCreateGroup} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label className="cyber-label">Group Name</label>
                <input type="text" required placeholder="Roommates, Trip, etc." value={groupForm.name}
                  onChange={e => setGroupForm({ ...groupForm, name: e.target.value })}
                  className="cyber-input" />
              </div>
              <div>
                <label className="cyber-label">Description (Optional)</label>
                <input type="text" placeholder="What's this group for?" value={groupForm.description}
                  onChange={e => setGroupForm({ ...groupForm, description: e.target.value })}
                  className="cyber-input" />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="cyber-btn cyber-btn-cyan">Create Group</button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}><div className="cyber-spinner" /></div>
        ) : groups.length === 0 ? (
          <div className="glass-card fade-in-up" style={{ padding: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 16 }}>
            <div style={{ width: 72, height: 72, borderRadius: 20, background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={36} color="var(--text-muted)" />
            </div>
            <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: 0, fontSize: '1.2rem' }}>No Groups Yet</h2>
            <p style={{ color: 'var(--text-muted)', margin: 0, maxWidth: 320, fontSize: '0.875rem' }}>Create a group to start splitting expenses with friends, family, or roommates.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 18 }}>
            {groups.map((g, i) => (
              <div
                key={g.id}
                onClick={() => selectGroup(g)}
                className={`glass-card metric-card accent-cyan fade-in-up delay-${Math.min(i+1,5)}`}
                style={{ padding: 22, cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Users size={20} color="var(--cyan)" />
                  </div>
                  <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: 0, fontSize: '1rem' }}>{g.name}</h3>
                </div>
                {g.description && <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0 0 10px' }}>{g.description}</p>}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: "'Space Grotesk',sans-serif" }}>
                    {g.memberCount} member{g.memberCount !== 1 ? 's' : ''}
                  </span>
                  <ArrowRight size={15} color="var(--cyan)" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  /* ─── Group Detail View ─── */
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="fade-in-up" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <button onClick={() => { setSelected(null); setExpenses([]); setDebts([]); }}
          className="cyber-btn cyber-btn-ghost" style={{ padding: '8px 12px' }}>
          <ChevronLeft size={18} />
        </button>
        <div style={{ flex: 1 }}>
          <h1 className="page-title">{selected.name}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '2px 0 0' }}>
            {selected.memberCount} members: {selected.memberNames?.join(', ')}
          </p>
        </div>
        <button onClick={() => setShowAddExpense(!showAddExpense)} className={`cyber-btn ${showAddExpense ? 'cyber-btn-ghost' : 'cyber-btn-cyan'}`}>
          {showAddExpense ? <><X size={15}/> Cancel</> : <><Plus size={15}/> Add Expense</>}
        </button>
      </div>

      {error && <div className="cyber-error fade-in">{error}</div>}

      {/* Add Member */}
      <form onSubmit={handleAddMember} style={{ display: 'flex', gap: 10 }}>
        <input type="email" placeholder="Add member by email address..." value={memberEmail}
          onChange={e => setMemberEmail(e.target.value)}
          className="cyber-input" style={{ flex: 1 }} />
        <button type="submit" className="cyber-btn cyber-btn-ghost">Add Member</button>
      </form>

      {/* Add Expense Form */}
      {showAddExpense && (
        <div className="glass-card fade-in-up" style={{ padding: 24 }}>
          <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 18px', fontSize: '1rem' }}>Add Shared Expense</h2>
          <form onSubmit={handleAddExpense} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 14 }}>
            <div style={{ gridColumn: '1 / span 2' }}>
              <label className="cyber-label">Description</label>
              <input type="text" required value={expenseForm.description}
                onChange={e => setExpenseForm({ ...expenseForm, description: e.target.value })}
                className="cyber-input" placeholder="Dinner, Groceries…" />
            </div>
            <div>
              <label className="cyber-label">Amount ($)</label>
              <input type="number" step="0.01" required value={expenseForm.amount}
                onChange={e => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                className="cyber-input" />
            </div>
            <div>
              <label className="cyber-label">Date</label>
              <input type="date" required value={expenseForm.date}
                onChange={e => setExpenseForm({ ...expenseForm, date: e.target.value })}
                className="cyber-input" />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gridColumn: '1/-1' }}>
              <button type="submit" className="cyber-btn cyber-btn-cyan">Split Equally</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Expenses */}
        <div className="glass-card fade-in-up delay-1" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 16px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <DollarSign size={17} color="var(--cyan)" /> Expenses
          </h3>
          {expenses.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center', padding: '24px 0' }}>No expenses yet</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {expenses.map(e => (
                <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div>
                    <p style={{ fontWeight: 600, color: 'var(--text-primary)', margin: 0, fontSize: '0.875rem' }}>{e.description}</p>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>Paid by {e.paidByName} · {new Date(e.date).toLocaleDateString()}</p>
                  </div>
                  <span style={{ fontWeight: 700, color: 'var(--cyan)', fontFamily: "'Space Grotesk',sans-serif" }}>${Number(e.amount).toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Debts */}
        <div className="glass-card fade-in-up delay-2" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 16px', fontSize: '1rem' }}>
            💸 Simplified Debts
          </h3>
          {debts.length === 0 ? (
            <p style={{ color: '#10b981', fontSize: '0.875rem', textAlign: 'center', padding: '24px 0' }}>🎉 All settled up!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {debts.map((d, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)' }}>
                  <span style={{ fontWeight: 600, color: '#fbbf24', fontSize: '0.85rem' }}>{d.fromUserName}</span>
                  <ArrowRight size={15} color="#f59e0b" style={{ flexShrink: 0 }} />
                  <span style={{ fontWeight: 600, color: '#fbbf24', fontSize: '0.85rem' }}>{d.toUserName}</span>
                  <span style={{ marginLeft: 'auto', fontWeight: 800, color: '#f59e0b', fontFamily: "'Space Grotesk',sans-serif" }}>${Number(d.amount).toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Groups;
