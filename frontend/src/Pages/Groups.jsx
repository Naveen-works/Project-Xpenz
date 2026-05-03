import { useState, useEffect } from 'react';
import groupService from '../Services/groupService';
import { Plus, Users, DollarSign, ArrowRight } from 'lucide-react';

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

  useEffect(() => {
    // eslint-disable-next-line
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try { const data = await groupService.getGroups(); setGroups(data); }
    catch { setGroups([]); } finally { setLoading(false); }
  };

  const selectGroup = async (g) => {
    setSelected(g); setError('');
    const [exp, dbt] = await Promise.all([
      groupService.getExpenses(g.id),
      groupService.getDebts(g.id),
    ]);
    setExpenses(exp); setDebts(dbt);
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault(); setError('');
    try {
      await groupService.createGroup(groupForm);
      setGroupForm({ name: '', description: '' }); setShowCreateGroup(false);
      loadGroups();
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

  if (!selected) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Group Expenses</h1>
            <p className="text-gray-500">Split bills with friends and roommates</p>
          </div>
          <button onClick={() => setShowCreateGroup(!showCreateGroup)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-md shadow-indigo-200">
            <Plus size={18} /> {showCreateGroup ? 'Cancel' : 'Create Group'}
          </button>
        </div>
        {error && <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">{error}</div>}
        {showCreateGroup && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-bold text-gray-900 mb-4">New Group</h2>
            <form onSubmit={handleCreateGroup} className="space-y-4">
              <input type="text" required placeholder="Group name (e.g. Roommates, Trip)"
                value={groupForm.name} onChange={e => setGroupForm({ ...groupForm, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" />
              <input type="text" placeholder="Description (optional)"
                value={groupForm.description} onChange={e => setGroupForm({ ...groupForm, description: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" />
              <button type="submit" className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-indigo-700">Create</button>
            </form>
          </div>
        )}
        {loading ? <div className="text-center py-16 text-gray-400">Loading...</div> :
          groups.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
                <Users size={40} className="text-indigo-400" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">No Groups Yet</h2>
              <p className="text-gray-500 max-w-sm">Create a group to start splitting expenses with friends, family, or roommates.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {groups.map(g => (
                <button key={g.id} onClick={() => selectGroup(g)}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-left hover:border-indigo-300 hover:shadow-md transition-all">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                      <Users size={20} className="text-indigo-600" />
                    </div>
                    <h3 className="font-bold text-gray-900">{g.name}</h3>
                  </div>
                  {g.description && <p className="text-sm text-gray-500 mb-3">{g.description}</p>}
                  <p className="text-xs text-gray-400">{g.memberCount} member{g.memberCount !== 1 ? 's' : ''} · {g.memberNames?.slice(0, 2).join(', ')}{g.memberCount > 2 ? '...' : ''}</p>
                </button>
              ))}
            </div>
          )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => { setSelected(null); setExpenses([]); setDebts([]); }}
          className="text-gray-400 hover:text-gray-700 transition-colors text-sm">← Back</button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{selected.name}</h1>
          <p className="text-gray-500">{selected.memberCount} members: {selected.memberNames?.join(', ')}</p>
        </div>
        <button onClick={() => setShowAddExpense(!showAddExpense)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-md shadow-indigo-200">
          <Plus size={18} /> Add Expense
        </button>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">{error}</div>}

      {/* Add Member */}
      <form onSubmit={handleAddMember} className="flex gap-3">
        <input type="email" placeholder="Add member by email..." value={memberEmail}
          onChange={e => setMemberEmail(e.target.value)}
          className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm" />
        <button type="submit" className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm font-medium">Add</button>
      </form>

      {showAddExpense && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-900 mb-4">Add Shared Expense</h2>
          <form onSubmit={handleAddExpense} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input type="text" required value={expenseForm.description}
                onChange={e => setExpenseForm({ ...expenseForm, description: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Dinner, Groceries..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($)</label>
              <input type="number" step="0.01" required value={expenseForm.amount}
                onChange={e => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input type="date" required value={expenseForm.date}
                onChange={e => setExpenseForm({ ...expenseForm, date: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div className="md:col-span-3 flex justify-end">
              <button type="submit" className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-indigo-700">Split Equally</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expenses List */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><DollarSign size={18} className="text-indigo-500" /> Expenses</h3>
          {expenses.length === 0 ? <p className="text-gray-400 text-sm text-center py-6">No expenses yet</p> :
            <div className="space-y-3">
              {expenses.map(e => (
                <div key={e.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{e.description}</p>
                    <p className="text-xs text-gray-400">Paid by {e.paidByName} · {new Date(e.date).toLocaleDateString()}</p>
                  </div>
                  <span className="font-bold text-gray-900">${Number(e.amount).toFixed(2)}</span>
                </div>
              ))}
            </div>}
        </div>

        {/* Debts */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">💸 Simplified Debts</h3>
          {debts.length === 0 ? <p className="text-gray-400 text-sm text-center py-6">All settled up! 🎉</p> :
            <div className="space-y-3">
              {debts.map((d, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-amber-50 border border-amber-100">
                  <span className="font-medium text-amber-800 text-sm">{d.fromUserName}</span>
                  <ArrowRight size={16} className="text-amber-500 flex-shrink-0" />
                  <span className="font-medium text-amber-800 text-sm">{d.toUserName}</span>
                  <span className="ml-auto font-bold text-amber-900">${Number(d.amount).toFixed(2)}</span>
                </div>
              ))}
            </div>}
        </div>
      </div>
    </div>
  );
};

export default Groups;
