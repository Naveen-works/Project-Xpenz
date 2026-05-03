import { useState, useEffect } from 'react';
import recurringService from '../Services/recurringService';
import { Plus, Trash2, ToggleLeft, ToggleRight, RefreshCw } from 'lucide-react';

const DAYS = Array.from({ length: 28 }, (_, i) => i + 1);

const Recurring = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ description: '', amount: '', currency: 'USD', dayOfMonth: 1 });
  const [error, setError] = useState('');

  const fetchItems = async () => {
    try {
      setLoading(true);
      const data = await recurringService.getAll();
      setItems(data);
    } catch { setItems([]); } finally { setLoading(false); }
  };

  useEffect(() => {
    // eslint-disable-next-line
    fetchItems();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault(); setError('');
    try {
      await recurringService.create({ ...form, amount: parseFloat(form.amount), dayOfMonth: Number(form.dayOfMonth) });
      setForm({ description: '', amount: '', currency: 'USD', dayOfMonth: 1 });
      setShowForm(false);
      fetchItems();
    } catch (err) { setError(err.response?.data?.error || 'Failed to create'); }
  };

  const handleToggle = async (id) => {
    await recurringService.toggle(id);
    fetchItems();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this recurring expense?')) {
      await recurringService.delete(id);
      fetchItems();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recurring Expenses</h1>
          <p className="text-gray-500">Auto-logged expenses on a fixed day each month</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-md shadow-indigo-200">
          <Plus size={18} />
          {showForm ? 'Cancel' : 'Add Recurring'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-900 mb-4">New Recurring Expense</h2>
          {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input type="text" required value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Netflix, Rent, Gym..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
              <input type="number" step="0.01" required value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="0.00" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Day of Month</label>
              <select value={form.dayOfMonth} onChange={e => setForm({ ...form, dayOfMonth: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none">
                {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="md:col-span-4 flex justify-end">
              <button type="submit"
                className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-indigo-700">
                Save Recurring Expense
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16 text-gray-400">Loading...</div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
            <RefreshCw size={40} className="text-indigo-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">No Recurring Expenses</h2>
          <p className="text-gray-500 max-w-sm">Add subscriptions like Netflix, Rent, or Gym memberships. They'll be auto-logged on the specified day each month.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 text-sm">
              <tr>
                <th className="py-4 px-6 font-medium">Description</th>
                <th className="py-4 px-6 font-medium">Amount</th>
                <th className="py-4 px-6 font-medium">Day</th>
                <th className="py-4 px-6 font-medium">Status</th>
                <th className="py-4 px-6 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6 font-medium text-gray-900">{item.description}</td>
                  <td className="py-4 px-6 font-semibold text-gray-900">
                    ${Number(item.amount).toFixed(2)} <span className="text-xs text-gray-400">{item.currency}</span>
                  </td>
                  <td className="py-4 px-6 text-gray-500">Day {item.dayOfMonth}</td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${item.active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {item.active ? 'Active' : 'Paused'}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right flex items-center justify-end gap-2">
                    <button onClick={() => handleToggle(item.id)}
                      className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                      {item.active ? <ToggleRight size={20} className="text-green-500" /> : <ToggleLeft size={20} />}
                    </button>
                    <button onClick={() => handleDelete(item.id)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 size={18} />
                    </button>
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
