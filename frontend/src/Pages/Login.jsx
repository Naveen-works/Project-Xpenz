import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';
import { Zap, Mail, Lock, ArrowRight } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to log in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-bg" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      {/* Decorative orbs */}
      <div style={{
        position: 'fixed', top: '10%', left: '5%', width: 300, height: 300, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,212,255,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'fixed', bottom: '10%', right: '5%', width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(168,85,247,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div className="fade-in-up" style={{ width: '100%', maxWidth: 420, position: 'relative' }}>
        {/* Card */}
        <div style={{
          background: 'rgba(10,22,40,0.85)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          border: '1px solid rgba(0,212,255,0.15)',
          borderRadius: 20,
          padding: '40px 36px',
          boxShadow: '0 24px 64px rgba(0,0,0,0.6), 0 0 40px rgba(0,212,255,0.06)',
        }}>
          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{
              width: 60, height: 60, borderRadius: 16, margin: '0 auto 16px',
              background: 'linear-gradient(135deg, #0ea5e9, #00d4ff)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 24px rgba(0,212,255,0.5), 0 8px 24px rgba(0,0,0,0.3)',
            }}>
              <Zap size={28} color="#020817" strokeWidth={2.5} />
            </div>
            <h1 style={{
              fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: '1.6rem',
              background: 'linear-gradient(135deg, #e2e8f0, #00d4ff)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              margin: '0 0 4px',
            }}>
              Welcome Back
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0 }}>
              Sign in to your financial command center
            </p>
          </div>

          {error && (
            <div className="cyber-error" style={{ marginBottom: 20 }}>
              ⚠ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label className="cyber-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="cyber-input"
                  style={{ paddingLeft: 38 }}
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="cyber-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="cyber-input"
                  style={{ paddingLeft: 38 }}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="cyber-btn cyber-btn-cyan"
              style={{ width: '100%', justifyContent: 'center', padding: '13px 22px', fontSize: '0.95rem', marginTop: 4, opacity: loading ? 0.7 : 1 }}
            >
              {loading ? (
                <>
                  <span className="cyber-spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                  Authenticating...
                </>
              ) : (
                <>
                  Sign In <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            New to Xpenz?{' '}
            <Link to="/register" style={{ color: 'var(--cyan)', textDecoration: 'none', fontWeight: 600 }}>
              Create an account →
            </Link>
          </p>
        </div>

        {/* Bottom tagline */}
        <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.72rem', color: 'var(--text-muted)', letterSpacing: '0.06em', fontFamily: "'Space Grotesk',sans-serif" }}>
          XPENZ · FINANCIAL INTELLIGENCE PLATFORM
        </p>
      </div>
    </div>
  );
};

export default Login;
