import { useState, useEffect } from 'react';
import budgetService from '../Services/budgetService';
import { Plus, Trash2, Wallet } from 'lucide-react';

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
    e.preventDefault();
    setError('');
    try {
      await budgetService.create({ amount: parseFloat(amount), month, year });
      setAmount(''); setShowForm(false);
      fetchBudgets();
    } catch (err) { setError(err.response?.data?.error || 'Failed to save budget'); }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this budget?')) {
      await budgetService.delete(id);
      fetchBudgets();
    }
  };

  const totalBudget = budgets.reduce((s, b) => s + Number(b.amount), 0);
  const totalSpent  = budgets.reduce((s, b) => s + Number(b.spent || 0), 0);
  const overallPct  = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Budget Planner</h1>
          <p className="text-gray-500">Set monthly limits and track your spending</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={month} onChange={e => setMonth(Number(e.target.value))}
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none">
            {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          <select value={year} onChange={e => setYear(Number(e.target.value))}
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none">
            {[2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <button onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-md shadow-indigo-200">
            <Plus size={18} />
            {showForm ? 'Cancel' : 'Add Budget'}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-900 mb-4">Set Overall Monthly Budget</h2>
          {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
          <form onSubmit={handleCreate} className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Budget Amount ($)</label>
              <input type="number" step="0.01" required value={amount} onChange={e => setAmount(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g. 3000" />
            </div>
            <button type="submit"
              className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-indigo-700">
              Save
            </button>
          </form>
        </div>
      )}

      {/* Overall Summary */}
      {budgets.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-gray-900">Overall — {MONTHS[month - 1]} {year}</h3>
            <span className={`text-sm font-medium ${overallPct >= 100 ? 'text-red-600' : overallPct >= 80 ? 'text-amber-600' : 'text-green-600'}`}>
              ${totalSpent.toFixed(2)} / ${totalBudget.toFixed(2)}
            </span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
            <div className={`h-3 rounded-full transition-all duration-500 ${overallPct >= 100 ? 'bg-red-500' : overallPct >= 80 ? 'bg-amber-500' : 'bg-indigo-500'}`}
              style={{ width: `${overallPct}%` }} />
          </div>
          <p className="text-xs text-gray-400 mt-1">{overallPct.toFixed(1)}% used</p>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16 text-gray-400">Loading...</div>
      ) : budgets.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
            <Wallet size={40} className="text-indigo-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">No Budget Set</h2>
          <p className="text-gray-500">Click "Add Budget" to set your monthly spending limit.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {budgets.map(b => {
            const pct = Math.min(Number(b.percentUsed) || 0, 100);
            const over = pct >= 100;
            const warn = pct >= 80;
            return (
              <div key={b.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-900">{b.category ? b.category.name : 'Overall Budget'}</h4>
                    <p className="text-xs text-gray-400">{MONTHS[b.month - 1]} {b.year}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-sm font-semibold ${over ? 'text-red-600' : warn ? 'text-amber-600' : 'text-green-600'}`}>
                      ${Number(b.spent).toFixed(2)} / ${Number(b.amount).toFixed(2)}
                    </span>
                    <button onClick={() => handleDelete(b.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                  <div className={`h-2.5 rounded-full transition-all duration-500 ${over ? 'bg-red-500' : warn ? 'bg-amber-500' : 'bg-indigo-500'}`}
                    style={{ width: `${pct}%` }} />
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>{pct.toFixed(1)}% used</span>
                  <span className={over ? 'text-red-500 font-medium' : ''}>
                    {over ? `Over by $${Math.abs(Number(b.remaining)).toFixed(2)}` : `$${Number(b.remaining).toFixed(2)} remaining`}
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
