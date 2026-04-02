import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import Home from './pages/Home';
import DepotDossier from './pages/DepotDossier';
import Connexion from './pages/Connexion';
import DashboardAdmin from './pages/DashboardAdmin';
import DashboardStagiaire from './pages/DashboardStagiaire';
import DashboardEncadreur from './pages/DashboardEncadreur';

// Error boundary to prevent white screens
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          height: '100vh', fontFamily: 'DM Sans, sans-serif', background: '#F0F4F8', color: '#0D2B45'
        }}>
          <h2 style={{ fontSize: '24px', marginBottom: '12px' }}>Une erreur est survenue</h2>
          <p style={{ color: '#546E7A', marginBottom: '24px' }}>{this.state.error?.message}</p>
          <button
            onClick={() => { this.setState({ hasError: false }); window.location.href = '/connexion'; }}
            style={{ background: '#0D2B45', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' }}
          >
            Retour à la connexion
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const ProtectedRoute = ({ children, roleRequired }) => {
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);
  const token = localStorage.getItem('access_token');

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    const checkRole = async () => {
      try {
        const resp = await fetch('http://127.0.0.1:8000/api/users/me/', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!resp.ok) throw new Error('Token invalide');
        const data = await resp.json();
        setUserRole(data.role);
      } catch (e) {
        localStorage.clear();
        setUserRole(null);
      } finally {
        setLoading(false);
      }
    };
    checkRole();
  }, [token]);

  if (loading) return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100vh', fontFamily: 'Sora, sans-serif', background: '#F0F4F8',
      color: '#0D2B45', flexDirection: 'column', gap: '16px'
    }}>
      <div style={{
        width: '40px', height: '40px', border: '3px solid #CFD8DC',
        borderTop: '3px solid #00897B', borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <span style={{ fontSize: '14px', color: '#546E7A' }}>Vérification de l'authentification…</span>
    </div>
  );

  if (!token || !userRole) return <Navigate to="/connexion" replace />;
  if (roleRequired && userRole !== roleRequired) return <Navigate to="/connexion" replace />;
  return children;
};

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/depot-dossier" element={<DepotDossier />} />
          <Route path="/connexion" element={<Connexion />} />
          {/* Legacy redirect */}
          <Route path="/login" element={<Navigate to="/connexion" replace />} />
          <Route path="/candidater" element={<Navigate to="/depot-dossier" replace />} />

          <Route path="/dashboard/admin" element={
            <ProtectedRoute roleRequired="ADMIN">
              <ErrorBoundary><DashboardAdmin /></ErrorBoundary>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/stagiaire" element={
            <ProtectedRoute roleRequired="STAGIAIRE">
              <ErrorBoundary><DashboardStagiaire /></ErrorBoundary>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/encadreur" element={
            <ProtectedRoute roleRequired="ENCADREUR">
              <ErrorBoundary><DashboardEncadreur /></ErrorBoundary>
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
