import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './DashboardStagiaire.css';

const API = 'http://127.0.0.1:8000/api';

export default function DashboardStagiaire() {
  const [activeTab, setActiveTab] = useState('emplois');
  const [data, setData] = useState({ 
    user: null, profil: null, emplois: [], documents: [], 
    resultats: [], notifications: [] 
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadData = async () => {
    const token = localStorage.getItem('access_token');
    const cfg = { headers: { Authorization: `Bearer ${token}` } };
    try {
      const [u, emp, doc, res, notif] = await Promise.all([
        axios.get(`${API}/users/me/`, cfg),
        axios.get(`${API}/emplois/`, cfg),
        axios.get(`${API}/documents/`, cfg),
        axios.get(`${API}/resultats/`, cfg),
        axios.get(`${API}/notifications/`, cfg),
      ]);
      if (u.data.role !== 'STAGIAIRE') { navigate('/connexion'); return; }
      let profil = null;
      try {
        const ps = await axios.get(`${API}/stagiaires/`, cfg);
        if (ps.data.length > 0) profil = ps.data[0];
      } catch (_) {}
      setData({ 
        user: u.data, profil, emplois: emp.data, documents: doc.data, 
        resultats: res.data, notifications: notif.data 
      });
    } catch (err) {
      if (err.response?.status === 401) { localStorage.clear(); navigate('/connexion'); }
    } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [navigate]);

  const logout = () => { localStorage.clear(); navigate('/connexion'); };

  const navItems = [
    { id: 'emplois', label: 'Emploi de temps', icon: 'M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z' },
    { id: 'documents', label: 'Documents', icon: 'M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11z' },
    { id: 'evaluations', label: 'Évaluations', icon: 'M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z' },
    { id: 'profil', label: 'Mon Profil', icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z' },
  ];

  const titles = { emplois: 'Mon Emploi de Temps', documents: 'Mes Documents', evaluations: 'Mes Évaluations', profil: 'Mon Profil Stagiaire' };

  if (loading) return <div className="loading">Chargement SYGESTA…</div>;

  const initials = data.user?.first_name?.[0]?.toUpperCase() || 'S';
  const userPhoto = data.user?.photo ? `http://127.0.0.1:8000${data.user.photo}` : null;

  return (
    <div className="st-layout">
      <aside className="sidebar-vertical">
        <div className="sidebar-logo">
          <img src="/logo_sygesta.png" alt="Logo" className="sidebar-logo-img" />
          <span className="logo-name">SYGESTA</span>
        </div>
        <div className="sidebar-user">
          <div className="user-avatar">{userPhoto ? <img src={userPhoto} alt="X"/> : <span>{initials}</span>}</div>
          <div className="user-info-text">
            <div className="user-name">{data.user?.first_name} {data.user?.last_name}</div>
            <div className="user-role">Stagiaire</div>
          </div>
        </div>
        <nav className="sidebar-nav">
           <div className="nav-section">ESPACE STAGIAIRE</div>
          {navItems.map(item => (
            <div key={item.id} className={`nav-item${activeTab === item.id ? ' active' : ''}`} onClick={() => setActiveTab(item.id)}>
              <svg viewBox="0 0 24 24"><path d={item.icon} /></svg>
              <span>{item.label}</span>
            </div>
          ))}
        </nav>
        <div className="nav-logout"><div className="logout-btn" onClick={logout}><span>Déconnexion</span></div></div>
      </aside>

      <div className="main-content">
        <div className="topbar">
          <span className="topbar-title">{titles[activeTab]}</span>
          <div className="topbar-right">
             {data.notifications.some(n => !n.lu) && <div className="notif-badge">Nouvelle notification</div>}
            <span className="topbar-date">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
        </div>

        <div className="content">
          {activeTab === 'emplois' && <EmploisSection data={data.emplois} />}
          {activeTab === 'documents' && <DocumentsSection data={data.documents} />}
          {activeTab === 'evaluations' && <EvaluationsSection data={data.resultats} />}
          {activeTab === 'profil' && <ProfilSection user={data.user} profil={data.profil} onUpdate={loadData} />}
        </div>
      </div>
    </div>
  );
}

/* ─── EMPLOIS ─── */
function EmploisSection({ data }) {
  const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
  const slots = [{ label: '08h–10h', val: '08' }, { label: '10h–12h', val: '10' }, { label: '12h–14h', val: '12' }, { label: '14h–17h', val: '14' }];
  const getDay = d => { const n = new Date(d).toLocaleDateString('fr-FR', { weekday: 'long' }); return n.charAt(0).toUpperCase() + n.slice(1); };
  return (
    <div className="timetable">
      <div className="tt-header"><div className="tt-head-cell">Heure</div>{days.map(d=><div key={d} className="tt-head-cell">{d}</div>)}</div>
      <div className="tt-body">
        {slots.map(s => (
          <div key={s.val} className="tt-row">
            <div className="tt-time">{s.label}</div>
            {days.map(d => {
              const ev = data.find(e => getDay(e.date) === d && e.heure_debut?.startsWith(s.val));
              return <div key={d} className="tt-cell">{ev && <div className={`event ev-${ev.type_activite?.toLowerCase()}`}>{ev.titre}<br/><small>{ev.description}</small></div>}</div>
            })}
          </div>
        ))}
        <p>© 2026 SYGESTA — Tous droits réservés</p>
      </div>
    </div>
  );
}

/* ─── DOCUMENTS ─── */
function DocumentsSection({ data }) {
  return (
    <div className="docs-grid">
      {data.map(d=>(
        <div className="doc-card" key={d.id}>
          <div className="doc-icon">📄</div>
          <div className="doc-info"><div className="doc-name">{d.titre}</div><div className="doc-meta">Le {new Date(d.date_envoi).toLocaleDateString()}</div></div>
          <div className="doc-actions">
            <a href={d.fichier} target="_blank" rel="noreferrer" className="btn-open">Voir</a>
            {d.signe && <span className="sign-badge">Signé ✅</span>}
          </div>
        </div>
      ))}
      <div className="doc-card upload-trigger">
        <div className="doc-icon">+</div>
        <div className="doc-name">Déposer un document</div>
      </div>
    </div>
  );
}

/* ─── ÉVALUATIONS ─── */
function EvaluationsSection({ data }) {
  return (
    <table>
      <thead><tr><th>Évaluation</th><th>Date</th><th>Note</th><th>Statut</th></tr></thead>
      <tbody>
        {data.map(r => (
          <tr key={r.id}>
            <td><strong>{r.evaluation_titre}</strong></td>
            <td>{new Date(r.evaluation_date).toLocaleDateString()}</td>
            <td className={`score ${r.note >= 14 ? 'good' : 'mid'}`}>{r.note !== null ? `${r.note}/20` : '—'}</td>
            <td><span className={`badge ${r.note !== null ? 'ok' : 'p'}`}>{r.note !== null ? 'Terminé' : 'À venir'}</span></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ─── PROFIL ─── */
function ProfilSection({ user, profil, onUpdate }) {
  const handlePhoto = async (e) => {
    const f = e.target.files[0];
    const token = localStorage.getItem('access_token');
    const form = new FormData(); form.append('photo', f);
    await axios.patch(`${API}/users/${user.id}/`, form, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }});
    onUpdate();
  };
  return (
    <div className="p-card">
      <div className="p-header">
        <div className="p-avatar" onClick={()=>document.getElementById('ph').click()}>{user?.photo ? <img src={`http://127.0.0.1:8000${user.photo}`} alt="X"/> : <span>{user?.first_name?.[0]}</span>}</div>
        <input id="ph" type="file" style={{display:'none'}} onChange={handlePhoto} />
        <div className="p-info"><h3>{user?.first_name} {user?.last_name}</h3><span className="role-tag">STAGIAIRE</span></div>
      </div>
      <div className="p-grid">
        <div className="f-box"><label>Email</label><div>{user?.email}</div></div>
        <div className="f-box"><label>Téléphone</label><div>{user?.telephone || '—'}</div></div>
        <div className="f-box"><label>Niveau</label><div>{profil?.niveau}</div></div>
        <div className="f-box"><label>Filière</label><div>{profil?.filiere}</div></div>
        <div className="f-box"><label>Date de début</label><div>{profil?.date_debut || '—'}</div></div>
        <div className="f-box"><label>Date de fin</label><div>{profil?.date_fin || '—'}</div></div>
        <div className="f-box" style={{gridColumn:'span 2'}}><label>Thème de stage</label><div>{profil?.theme || 'Non défini'}</div></div>
        <div className="f-box"><label>Encadreur</label><div>{profil?.encadreur_nom || 'Non assigné'}</div></div>
      </div>
    </div>
  );
}
