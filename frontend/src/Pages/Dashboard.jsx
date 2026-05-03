import { useState, useEffect } from 'react';
import dashboardService from '../services/dashboardService';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { ArrowDownRight, Wallet, TrendingUp, Activity } from 'lucide-react';
import { useAuth } from '../Context/AuthContext';

const COLORS = ['#00d4ff', '#a855f7', '#10b981', '#f59e0b', '#f43f5e', '#06b6d4'];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(10,22,40,0.95)', border: '1px solid rgba(0,212,255,0.2)',
        borderRadius: 10, padding: '10px 14px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
      }}>
        <p style={{ color: 'var(--cyan)', fontWeight: 600, fontSize: '0.8rem', margin: 0 }}>{payload[0].name}</p>
        <p style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.95rem', margin: '2px 0 0' }}>
          ${Number(payload[0].value).toFixed(2)}
        </p>
      </div>
    );
  }
  return null;
};

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const data = await dashboardService.getSummary();
        setSummary(data);
      } catch (error) {
        console.error('Failed to fetch dashboard summary', error);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '60vh', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
        <div className="cyber-spinner" />
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontFamily: "'Space Grotesk',sans-serif", letterSpacing: '0.06em' }}>
          LOADING FINANCIAL DATA...
        </p>
      </div>
    );
  }

  const metrics = [
    {
      label: 'Total Expenses',
      value: `$${summary?.totalExpenses?.toFixed(2) || '0.00'}`,
      icon: ArrowDownRight,
      accent: 'accent-red',
      iconBg: 'rgba(244,63,94,0.12)',
      iconColor: '#f43f5e',
      sub: 'This period',
    },
    {
      label: 'Budget Limit',
      value: `$${summary?.budgetLimit?.toFixed(2) || '0.00'}`,
      icon: Wallet,
      accent: 'accent-cyan',
      iconBg: 'rgba(0,212,255,0.12)',
      iconColor: 'var(--cyan)',
      sub: 'Monthly cap',
    },
    {
      label: 'Remaining Budget',
      value: `$${summary?.remainingBudget?.toFixed(2) || '0.00'}`,
      icon: TrendingUp,
      accent: 'accent-green',
      iconBg: 'rgba(16,185,129,0.12)',
      iconColor: '#10b981',
      sub: 'Available to spend',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div className="fade-in-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '4px 0 0' }}>
            Welcome back, <span style={{ color: 'var(--cyan)', fontWeight: 600 }}>{user?.name?.split(' ')[0] || 'User'}</span> — here's your financial overview.
          </p>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.15)',
          borderRadius: 10, padding: '8px 14px',
        }}>
          <Activity size={15} color="var(--cyan)" />
          <span style={{ color: 'var(--cyan)', fontSize: '0.78rem', fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, letterSpacing: '0.06em' }}>
            LIVE
          </span>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--cyan)', boxShadow: '0 0 6px var(--cyan)', animation: 'neonPulse 2s ease-in-out infinite' }} />
        </div>
      </div>

      {/* Metric Cards */}
      <div className="fade-in-up delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 }}>
        {metrics.map((m, i) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className={`glass-card fade-in-up delay-${i + 1}`}
              style={{ padding: 24, borderTop: `2px solid ${m.iconColor}` }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <p style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--text-muted)', margin: '0 0 8px', fontFamily: "'Space Grotesk',sans-serif", textTransform: 'uppercase' }}>
                    {m.label}
                  </p>
                  <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, fontFamily: "'Space Grotesk',sans-serif" }}>
                    {m.value}
                  </h3>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '4px 0 0' }}>{m.sub}</p>
                </div>
                <div style={{
                  width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                  background: m.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: `1px solid ${m.iconBg.replace('0.12', '0.3')}`,
                }}>
                  <Icon size={22} color={m.iconColor} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts & Recent */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Pie Chart */}
        <div className="glass-card fade-in-up delay-3" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', margin: '0 0 20px', letterSpacing: '0.02em' }}>
            Expenses by Category
          </h3>
          <div style={{ height: 300 }}>
            {summary?.expensesByCategory && summary.expensesByCategory.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summary.expensesByCategory}
                    cx="50%" cy="50%"
                    innerRadius={65} outerRadius={105}
                    paddingAngle={4} dataKey="value"
                    strokeWidth={0}
                  >
                    {summary.expensesByCategory.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    formatter={(value) => (
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10 }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(0,212,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Wallet size={24} color="var(--text-muted)" />
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="glass-card fade-in-up delay-4" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', margin: '0 0 20px', letterSpacing: '0.02em' }}>
            Recent Transactions
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {summary?.recentTransactions && summary.recentTransactions.length > 0 ? (
              summary.recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="fade-in-up"
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '12px 14px', borderRadius: 10,
                    transition: 'background 0.2s ease',
                    cursor: 'default',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,255,0.04)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                      background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.8rem', fontWeight: 700, color: 'var(--cyan)',
                      fontFamily: "'Space Grotesk',sans-serif",
                    }}>
                      {tx.category ? tx.category.substring(0, 1).toUpperCase() : 'U'}
                    </div>
                    <div>
                      <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{tx.description}</p>
                      <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>{new Date(tx.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f43f5e' }}>
                    −${Number(tx.amount).toFixed(2)}
                  </span>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                No recent transactions
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
