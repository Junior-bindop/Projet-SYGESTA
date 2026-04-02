import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './Connexion.css';

const API = 'http://127.0.0.1:8000/api';

export default function Connexion() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post(`${API}/token/`, { email, password });
      const currentToken = res.data.access;
      localStorage.setItem('access_token', currentToken);
      localStorage.setItem('refresh_token', res.data.refresh);
      
      // Récupérer le profil de l'utilisateur connecté pour avoir son rôle
      const userRes = await axios.get(`${API}/users/me/`, {
        headers: { Authorization: `Bearer ${currentToken}` }
      });
      
      const role = userRes.data.role;
      localStorage.setItem('user_role', role);
      localStorage.setItem('user_name', userRes.data.first_name);

      if (role === 'ADMIN') navigate('/dashboard/admin');
      else if (role === 'ENCADREUR') navigate('/dashboard/encadreur');
      else if (role === 'STAGIAIRE') navigate('/dashboard/stagiaire');
      else setError('Rôle non reconnu.');
      
    } catch (err) {
      setError('Identifiants invalides ou erreur serveur.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <nav>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', height: '100%' }}>
          <Link to="/" className="nav-logo">
            <div className="nav-logo-icon"><span>SYG</span></div>
            <span className="nav-brand">SYGESTA</span>
          </Link>
          <Link to="/" className="back-btn">← Retour à l'accueil</Link>
        </div>
      </nav>

      <div className="main-login">
        <div className="bg-circle c1"></div>
        <div className="bg-circle c2"></div>
        <div className="bg-grid"></div>

        <div className="left-deco">
          <div className="deco-text">STAGE<br />GESTION<br />SUIVI<br />ÉVAL</div>
        </div>

        <div className="login-card">
          <div className="card-top">
            <div className="card-logo">
              <div className="card-logo-icon"><span>SYG</span></div>
            </div>
            <h2>Connexion</h2>
            <p>Accédez à votre espace personnel SYGESTA</p>
          </div>

          <form onSubmit={handleLogin}>
            {error && (
              <div className="alert-error" style={{ background: '#FFEBEE', color: '#C62828', padding: '12px', borderRadius: '12px', marginBottom: '20px', fontSize: '13px', fontWeight: '600', textAlign: 'center', border: '1px solid #FFCDD2' }}>
                {error}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Adresse Email</label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" /></svg>
                </span>
                <input 
                  type="email" 
                  className={`form-input ${email ? 'active' : ''}`} 
                  placeholder="votre.email@example.com" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required 
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Mot de passe</label>
              <div className="input-wrapper pass">
                <span className="input-icon">
                  <svg viewBox="0 0 24 24"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" /></svg>
                </span>
                <input 
                  type={showPassword ? "text" : "password"} 
                  className="form-input" 
                  placeholder="••••••••" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  required 
                />
                <span className="eye-icon" onClick={() => setShowPassword(!showPassword)}>
                  <svg viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" /></svg>
                </span>
              </div>
              <a href="#" className="forgot" onClick={(e) => e.preventDefault()}>Mot de passe oublié ?</a>
            </div>

            <button type="submit" className="btn-login" disabled={loading}>
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

        </div>

        <div className="right-deco">
          <div className="deco-text" style={{ color: 'rgba(255,255,255,.06)' }}>FORMA<br />TION<br />EXCEL<br />LENCE</div>
        </div>
      </div>
    </div>
  );
}
