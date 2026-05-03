import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../Context/AuthContext';
import { LayoutDashboard, Receipt, PieChart, LogOut, Wallet, Trophy, Users, RefreshCw, FileText, Zap } from 'lucide-react';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };

  const navItems = [
    { name: 'Dashboard',  path: '/',          icon: LayoutDashboard },
    { name: 'Expenses',   path: '/expenses',  icon: Receipt },
    { name: 'Budgets',    path: '/budgets',   icon: Wallet },
    { name: 'Recurring',  path: '/recurring', icon: RefreshCw },
    { name: 'Groups',     path: '/groups',    icon: Users },
    { name: 'Insights',   path: '/insights',  icon: PieChart },
    { name: 'Score',      path: '/score',     icon: Trophy },
    { name: 'Reports',    path: '/reports',   icon: FileText },
  ];

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <div style={{ display: 'flex', height: '100vh', background: 'var(--bg-base)', overflow: 'hidden' }}>
      {/* Sidebar */}
      <aside className="sidebar-bg" style={{ width: 240, display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        {/* Logo */}
        <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid rgba(0,212,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, #0ea5e9, #00d4ff)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 16px rgba(0,212,255,0.5)',
              flexShrink: 0,
            }}>
              <Zap size={18} color="#020817" strokeWidth={2.5} />
            </div>
            <div>
              <span style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 700, fontSize: '1.15rem',
                background: 'linear-gradient(135deg, #e2e8f0, #00d4ff)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                Xpenz
              </span>
              <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: 0, letterSpacing: '0.08em', fontFamily: "'Space Grotesk',sans-serif" }}>
                FINANCIAL OS
              </p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 10px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <p style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.12em', color: 'var(--text-muted)', padding: '6px 14px 4px', fontFamily: "'Space Grotesk',sans-serif" }}>
            NAVIGATION
          </p>
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path ||
              (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`nav-item${isActive ? ' active' : ''} slide-in-left delay-${Math.min(idx + 1, 5)}`}
              >
                <Icon size={17} style={{ flexShrink: 0 }} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* User footer */}
        <div style={{ padding: '12px 10px', borderTop: '1px solid rgba(0,212,255,0.08)' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 14px', borderRadius: 10,
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)',
            marginBottom: 6,
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: 'linear-gradient(135deg, rgba(0,212,255,0.3), rgba(168,85,247,0.3))',
              border: '1px solid rgba(0,212,255,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.75rem', fontWeight: 700, color: 'var(--cyan)',
              flexShrink: 0,
            }}>
              {initials}
            </div>
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.name}
              </p>
              <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.email}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="nav-item"
            style={{
              width: '100%', background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--text-secondary)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.color = '#f43f5e';
              e.currentTarget.style.background = 'rgba(244,63,94,0.08)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.color = 'var(--text-secondary)';
              e.currentTarget.style.background = 'none';
            }}
          >
            <LogOut size={17} style={{ flexShrink: 0 }} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, overflowY: 'auto', background: 'var(--bg-base)' }}>
        {/* Top ambient gradient */}
        <div style={{
          position: 'fixed', top: 0, left: 240, right: 0, height: 200, pointerEvents: 'none', zIndex: 0,
          background: 'radial-gradient(ellipse at 60% 0%, rgba(0,212,255,0.06) 0%, transparent 60%)',
        }} />
        <div style={{ position: 'relative', zIndex: 1, padding: '32px 36px', maxWidth: 1300, margin: '0 auto' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
