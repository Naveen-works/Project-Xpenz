import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './Context/AuthContext';
import Login from './Pages/Login';
import Register from './Pages/Register';
import Dashboard from './Pages/Dashboard';
import Expenses from './Pages/Expenses';
import Budgets from './Pages/Budgets';
import Insights from './Pages/Insights';
import Reports from './Pages/Reports';
import Score from './Pages/Score';
import Groups from './Pages/Groups';
import Recurring from './Pages/Recurring';
import Layout from './Components/layout/Layout';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', flexDirection: 'column', gap: 16, background: 'var(--bg-base)' }}>
      <div className="cyber-spinner" />
      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', letterSpacing: '0.1em', fontFamily: "'Space Grotesk',sans-serif" }}>INITIALIZING XPENZ...</p>
    </div>
  );
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="expenses" element={<Expenses />} />
            <Route path="budgets" element={<Budgets />} />
            <Route path="insights" element={<Insights />} />
            <Route path="reports" element={<Reports />} />
            <Route path="score" element={<Score />} />
            <Route path="groups" element={<Groups />} />
            <Route path="recurring" element={<Recurring />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
