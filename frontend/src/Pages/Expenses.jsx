import { useState, useEffect } from 'react';
import expenseService from '../Services/expenseService';
import categoryService from '../Services/categoryService';
import { Plus, Trash2, Calendar, Tag, Receipt, X } from 'lucide-react';

const CURRENCIES = ['USD','EUR','GBP','JPY','CAD','AUD','INR','CHF','CNY','SGD','MXN','BRL'];

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [currency, setCurrency] = useState('USD');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState([]);

  const fetchData = async () => {
    try {
      const [expensesData, categoriesData] = await Promise.all([
        expenseService.getAll(),
        categoryService.getAll()
      ]);
      setExpenses(expensesData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Failed to fetch data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      await expenseService.create({
        amount: parseFloat(amount), description, date, currency,
        category: categoryId ? { id: parseInt(categoryId) } : null
      });
      setShowAddForm(false);
      setAmount(''); setDescription(''); setCurrency('USD'); setCategoryId('');
      fetchData();
    } catch (error) {
      console.error('Failed to add expense', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this expense?')) {
      try {
        await expenseService.delete(id);
        fetchData();
      } catch (error) {
        console.error('Failed to delete expense', error);
      }
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '60vh', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
        <div className="cyber-spinner" />
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontFamily: "'Space Grotesk',sans-serif", letterSpacing: '0.06em' }}>LOADING EXPENSES...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div className="fade-in-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Expenses</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '4px 0 0' }}>
            {expenses.length} transaction{expenses.length !== 1 ? 's' : ''} recorded
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className={`cyber-btn ${showAddForm ? 'cyber-btn-ghost' : 'cyber-btn-cyan'}`}
        >
          {showAddForm ? <><X size={16} /> Cancel</> : <><Plus size={16} /> Add Expense</>}
        </button>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <div className="glass-card fade-in-up" style={{ padding: 24 }}>
          <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', margin: '0 0 20px' }}>
            ⚡ New Transaction
          </h2>
          <form onSubmit={handleAddExpense}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
              <div>
                <label className="cyber-label">Amount</label>
                <input type="number" step="0.01" required value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="cyber-input" placeholder="0.00" />
              </div>
              <div>
                <label className="cyber-label">Currency</label>
                <select value={currency} onChange={e => setCurrency(e.target.value)}
                  className="cyber-input cyber-select">
                  {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="cyber-label">Category</label>
                <select value={categoryId} onChange={e => setCategoryId(e.target.value)}
                  className="cyber-input cyber-select">
                  <option value="">Uncategorized</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="cyber-label">Description</label>
                <input type="text" required value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="cyber-input" placeholder="Grocery, Rent…" />
              </div>
              <div>
                <label className="cyber-label">Date</label>
                <input type="date" required value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="cyber-input" />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
              <button type="submit" className="cyber-btn cyber-btn-cyan">
                Save Transaction
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="glass-card fade-in-up delay-2" style={{ padding: 0, overflow: 'hidden' }}>
        {expenses.length > 0 ? (
          <table className="cyber-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((expense) => (
                <tr key={expense.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{expense.description}</td>
                  <td>
                    <span className="neon-badge neon-badge-cyan">
                      <Tag size={11} />
                      {expense.category ? expense.category.name : 'Uncategorized'}
                    </span>
                  </td>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
                      <Calendar size={14} />
                      {new Date(expense.date).toLocaleDateString()}
                    </span>
                  </td>
                  <td style={{ fontWeight: 700, color: '#f43f5e' }}>
                    ${Number(expense.amount).toFixed(2)}
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: 4 }}>{expense.currency}</span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      onClick={() => handleDelete(expense.id)}
                      className="cyber-btn cyber-btn-danger"
                      style={{ padding: '7px 10px', borderRadius: 8 }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ padding: 60, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 64, height: 64, borderRadius: 16, background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Receipt size={30} color="var(--text-muted)" />
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No expenses found. Start adding some!</p>
            <button onClick={() => setShowAddForm(true)} className="cyber-btn cyber-btn-cyan" style={{ marginTop: 4 }}>
              <Plus size={15} /> Add First Expense
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Expenses;
