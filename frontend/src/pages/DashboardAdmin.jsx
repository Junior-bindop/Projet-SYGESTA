import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './DashboardAdmin.css';

const API = 'http://127.0.0.1:8000/api';

const CountUp = ({ end, duration = 1500 }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  }, [end, duration]);
  return <>{count}</>;
};

export default function DashboardAdmin() {
  const [activeTab, setActiveTab] = useState('stagiaires');
  const [data, setData] = useState({ 
    user: null, stagiaires: [], encadreurs: [], candidatures: [], 
    notifications: [], evaluations: [], resultats: [], emplois: [], documents: [],
    all_users: [] 
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadData = async () => {
    const token = localStorage.getItem('access_token');
    if (!token) { navigate('/connexion'); return; }
    const cfg = { headers: { Authorization: `Bearer ${token}` } };
    try {
      const [u, s, e, c, n, ev, res, emp, d, au] = await Promise.all([
        axios.get(`${API}/users/me/`, cfg),
        axios.get(`${API}/stagiaires/`, cfg),
        axios.get(`${API}/encadreurs/`, cfg),
        axios.get(`${API}/candidatures/`, cfg),
        axios.get(`${API}/notifications/`, cfg),
        axios.get(`${API}/evaluations/`, cfg),
        axios.get(`${API}/resultats/`, cfg),
        axios.get(`${API}/emplois/`, cfg),
        axios.get(`${API}/documents/`, cfg),
        axios.get(`${API}/users/`, cfg),
      ]);
      if (u.data.role !== 'ADMIN') { navigate('/connexion'); return; }
      setData({ 
        user: u.data, stagiaires: s.data, encadreurs: e.data, 
        candidatures: c.data, notifications: n.data, evaluations: ev.data, 
        resultats: res.data, emplois: emp.data, documents: d.data, all_users: au.data
      });
    } catch (err) {
      if (err.response?.status === 401) { localStorage.clear(); navigate('/connexion'); }
    } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [navigate]);

  const logout = () => { localStorage.clear(); navigate('/connexion'); };

  const navItems = [
    { id: 'stagiaires', label: 'Stagiaires', section: 'Gestion', icon: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z' },
    { id: 'encadreurs', label: 'Encadreurs', section: 'Gestion', icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z' },
    { id: 'emplois', label: 'Emploi de temps', section: 'Application', icon: 'M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z' },
    { id: 'evaluations', label: 'Évaluations', section: 'Application', icon: 'M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z' },
    { id: 'documents', label: 'Documents', section: 'Application', icon: 'M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11z' },
    { id: 'candidatures', label: 'Candidatures', section: 'Application', icon: 'M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-1 3l-7 4.5L5 7V6l7 4.5L19 6v1z' },
    { id: 'profil', label: 'Profil', section: 'Application', icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z' },
  ];

  if (loading) return <div className="admin-loading">Chargement SYGESTA…</div>;

  const initials = data.user?.first_name?.[0]?.toUpperCase() || 'A';
  const userPhoto = data.user?.photo ? `http://127.0.0.1:8000${data.user.photo}` : null;
  const sections = [...new Set(navItems.map(i => i.section))];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-logo">
          <div className="admin-logo-icon"><span>SYG</span></div>
          <span className="admin-logo-name">SYGESTA <em>APP</em></span>
        </div>
        <div className="admin-sidebar-user">
          <div className="admin-user-avatar">{userPhoto ? <img src={userPhoto} alt="Profil" /> : <span>{initials}</span>}</div>
          <div>
            <div className="admin-user-name">{data.user?.first_name} {data.user?.last_name}</div>
            <div className="admin-user-role">Administrateur</div>
          </div>
        </div>
        <div className="admin-sidebar-nav">
          {sections.map(sec => (
            <React.Fragment key={sec}>
              <div className="admin-nav-section">{sec}</div>
              {navItems.filter(i => i.section === sec).map(item => (
                <div key={item.id} className={`admin-nav-item${activeTab === item.id ? ' active' : ''}`} onClick={() => setActiveTab(item.id)}>
                  <svg viewBox="0 0 24 24"><path d={item.icon} /></svg>
                  <span>{item.label}</span>
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
        <div className="admin-nav-logout">
          <div className="admin-logout-btn" onClick={logout}>
            <svg viewBox="0 0 24 24"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" /></svg>
            <span>Déconnexion</span>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <div className="admin-topbar">
          <span className="admin-topbar-title">Gestion des {navItems.find(i => i.id === activeTab)?.label}</span>
          <div className="admin-topbar-right">
            <div className="admin-notif-btn">
              <svg viewBox="0 0 24 24"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>
              {data.notifications.some(n => !n.lu) && <div className="admin-notif-dot" />}
            </div>
            <span className="admin-topbar-date">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
        </div>

        <div className="admin-content">
          <div className="admin-kpi-row">
            <div className="admin-kpi-card">
              <div className="admin-kpi-icon teal"><svg viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg></div>
              <div className="admin-kpi-info"><div className="admin-kpi-val"><CountUp end={data.stagiaires.length} /></div><div className="admin-kpi-label">Stagiaires actifs</div></div>
            </div>
            <div className="admin-kpi-card">
              <div className="admin-kpi-icon blue"><svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg></div>
              <div className="admin-kpi-info"><div className="admin-kpi-val"><CountUp end={data.encadreurs.length} /></div><div className="admin-kpi-label">Encadreurs</div></div>
            </div>
            <div className="admin-kpi-card">
              <div className="admin-kpi-icon orange"><svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg></div>
              <div className="admin-kpi-info"><div className="admin-kpi-val"><CountUp end={data.candidatures.length} /></div><div className="admin-kpi-label">Candidatures reçues</div></div>
            </div>
            <div className="admin-kpi-card">
              <div className="admin-kpi-icon purple"><svg viewBox="0 0 24 24"><path d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z"/></svg></div>
              <div className="admin-kpi-info"><div className="admin-kpi-val"><CountUp end={data.evaluations.length} /></div><div className="admin-kpi-label">Évaluations ce mois</div></div>
            </div>
          </div>

          {activeTab === 'stagiaires' && <StagiairesSection data={data.stagiaires} encadreurs={data.encadreurs} onUpdate={loadData} />}
          {activeTab === 'encadreurs' && <EncadreursSection data={data.encadreurs} onUpdate={loadData} />}
          {activeTab === 'candidatures' && <CandidaturesSection data={data.candidatures} onUpdate={loadData} />}
          {activeTab === 'emplois' && <EmploisSection data={data.emplois} onUpdate={loadData} />}
          {activeTab === 'evaluations' && <EvaluationsSection evaluations={data.evaluations} resultats={data.resultats} encadreurs={data.encadreurs} stagiaires={data.stagiaires} onUpdate={loadData} />}
          {activeTab === 'documents' && <DocumentsSection data={data.documents} all_users={data.all_users} onUpdate={loadData} />}
          {activeTab === 'profil' && <ProfilSection user={data.user} onUpdate={loadData} />}
        </div>
      </div>
    </div>
  );
}

/* ─── STAGIAIRES ─── */
function StagiairesSection({ data, encadreurs, onUpdate }) {
  const [form, setForm] = useState({ nom: '', prenom: '', niveau: 'Master 1', filiere: '', email: '', contact: '', encadreur: '' });
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const token = () => localStorage.getItem('access_token');
  const cfg = () => ({ headers: { Authorization: `Bearer ${token()}` } });

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce stagiaire définitivement ?')) return;
    try {
      await axios.delete(`${API}/stagiaires/${id}/`, cfg());
      onUpdate();
    } catch { alert('Erreur lors de la suppression.'); }
  };

  const startEdit = (s) => {
    setEditId(s.id);
    setEditForm({ niveau: s.niveau, filiere: s.filiere, theme: s.theme || '', statut: s.statut, encadreur: s.encadreur || '' });
  };

  const saveEdit = async () => {
    try {
      await axios.patch(`${API}/stagiaires/${editId}/`, editForm, cfg());
      setEditId(null);
      onUpdate();
    } catch { alert('Erreur lors de la modification.'); }
  };

  const handleCreateStagiaire = async () => {
    if (!form.nom || !form.email) return alert('Nom et Email requis');
    setLoading(true);
    const token = localStorage.getItem('access_token');
    const cfg = { headers: { Authorization: `Bearer ${token}` } };
    try {
      // 1. Create User
      const userRes = await axios.post(`${API}/users/`, {
        first_name: form.prénom || form.nom,
        last_name: form.nom,
        email: form.email,
        telephone: form.contact,
        role: 'STAGIAIRE'
      }, cfg);
      
      // 2. Create Profil Stagiaire
      await axios.post(`${API}/stagiaires/`, {
        user: userRes.data.id,
        niveau: form.niveau,
        filiere: form.filiere,
        encadreur: form.encadreur || null,
        statut: 'ACTIF'
      }, cfg);
      
      onUpdate();
      setForm({ nom: '', prenom: '', niveau: 'Master 1', filiere: '', email: '', contact: '', encadreur: '' });
      alert('Stagiaire créé avec succès!');
    } catch (err) {
      alert("Erreur lors de la création. Vérifiez que l'email n'existe pas déjà.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="admin-section-header"><h2>Liste des Stagiaires</h2><p>Tous les stagiaires actuellement inscrits dans l'application</p></div>
      <div className="admin-table-wrap">
        <div className="admin-table-header"><h3>Stagiaires enregistrés ({data.length})</h3></div>
        <table>
          <thead><tr><th>Nom & Prénom</th><th>Niveau</th><th>Filière</th><th>Thème de stage</th><th>Contact</th><th>Statut</th><th>Actions</th></tr></thead>
          <tbody>
            {data.map(s => (
              <React.Fragment key={s.id}>
                <tr>
                  <td><strong>{s.user_nom}</strong></td>
                  <td>{editId===s.id ? <select className="admin-form-input admin-select" value={editForm.niveau} onChange={e=>setEditForm({...editForm,niveau:e.target.value})}><option>Licence 3</option><option>Master 1</option><option>Master 2</option></select> : s.niveau}</td>
                  <td>{editId===s.id ? <input className="admin-form-input" value={editForm.filiere} onChange={e=>setEditForm({...editForm,filiere:e.target.value})} /> : s.filiere}</td>
                  <td>{editId===s.id ? <input className="admin-form-input" value={editForm.theme} onChange={e=>setEditForm({...editForm,theme:e.target.value})} /> : (s.theme || '—')}</td>
                  <td>{s.user_email}</td>
                  <td><span className={`admin-status-badge ${s.statut==='ACTIF'?'s-encours':'s-attente'}`}>{s.statut}</span></td>
                  <td>
                    <div className="admin-action-btns">
                      {editId===s.id
                        ? <><button className="admin-btn-enreg" style={{padding:'4px 10px',fontSize:'12px'}} onClick={saveEdit}>Sauv.</button><button className="admin-btn-del" style={{padding:'4px 10px',fontSize:'12px'}} onClick={()=>setEditId(null)}>✕</button></>
                        : <><button className="admin-btn-edit" onClick={()=>startEdit(s)}><svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z"/></svg></button><button className="admin-btn-del" onClick={()=>handleDelete(s.id)}><svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg></button></>
                      }
                    </div>
                  </td>
                </tr>
              </React.Fragment>
            ))}
          </tbody>
        </table>
        <div className="admin-add-form">
          <h4>+ Enregistrer un nouveau stagiaire</h4>
          <div className="admin-form-row">
            <div className="admin-form-group"><label className="admin-form-label">Nom Complet</label><input className="admin-form-input" type="text" placeholder="Ex: Claire Ekoa" value={form.nom} onChange={e=>setForm({...form, nom:e.target.value})} /></div>
            <div className="admin-form-group"><label className="admin-form-label">Niveau</label><select className="admin-form-input admin-select" value={form.niveau} onChange={e=>setForm({...form, niveau:e.target.value})}><option>Licence 3</option><option>Master 1</option><option>Master 2</option></select></div>
            <div className="admin-form-group"><label className="admin-form-label">Filière</label><input className="admin-form-input" type="text" placeholder="Ex: Génie Logiciel" value={form.filiere} onChange={e=>setForm({...form, filiere:e.target.value})} /></div>
            <div className="admin-form-group"><label className="admin-form-label">Email</label><input className="admin-form-input" type="email" placeholder="email@example.com" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} /></div>
            <div className="admin-form-group"><label className="admin-form-label">Encadreur</label>
              <select className="admin-form-input admin-select" value={form.encadreur} onChange={e=>setForm({...form, encadreur:e.target.value})}>
                <option value="">— Choisir —</option>
                {encadreurs.map(enc => <option key={enc.id} value={enc.id}>{enc.user_nom}</option>)}
              </select>
            </div>
            <button className="admin-btn-enreg" onClick={handleCreateStagiaire} disabled={loading}>{loading ? 'Création...' : 'Créer le compte'}</button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ─── ENCADREURS ─── */
function EncadreursSection({ data, onUpdate }) {
  const [form, setForm] = useState({ nom: '', prenom: '', fonction: '', email: '', contact: '' });
  const [loading, setLoading] = useState(false);

  const handleCreateEncadreur = async () => {
    if (!form.nom || !form.email) return alert('Nom et Email requis');
    setLoading(true);
    const token = localStorage.getItem('access_token');
    const cfg = { headers: { Authorization: `Bearer ${token}` } };
    try {
      const userRes = await axios.post(`${API}/users/`, {
        first_name: form.prenom || form.nom,
        last_name: form.nom,
        email: form.email,
        telephone: form.contact,
        role: 'ENCADREUR'
      }, cfg);
      
      await axios.post(`${API}/encadreurs/`, {
        user: userRes.data.id,
        fonction: form.fonction,
        est_libre: true
      }, cfg);
      
      onUpdate();
      setForm({ nom: '', prenom: '', fonction: '', email: '', contact: '' });
      alert('Encadreur créé avec succès!');
    } catch (err) {
      alert("Erreur lors de la création. Vérifiez l'email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="admin-section-header"><h2>Liste des Encadreurs</h2></div>
      <div className="admin-table-wrap">
        <div className="admin-table-header"><h3>Encadreurs ({data.length})</h3></div>
        <table>
          <thead><tr><th>Nom & Prénom</th><th>Fonction</th><th>Email</th><th>Statut</th><th>Actions</th></tr></thead>
          <tbody>
            {data.map(e => (
              <tr key={e.id}>
                <td><strong>{e.user_nom}</strong></td>
                <td>{e.fonction}</td>
                <td>{e.user_email}</td>
                <td><span className={`admin-status-badge ${e.est_libre ? 's-libre' : 's-occupe'}`}>{e.est_libre ? 'Libre' : 'Occupé'}</span></td>
                <td>
                  <div className="admin-action-btns">
                    <button className="admin-btn-edit"><svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z"/></svg></button>
                    <button className="admin-btn-del"><svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="admin-add-form">
          <h4>+ Nouvel Encadreur</h4>
          <div className="admin-form-row">
            <div className="admin-form-group"><label className="admin-form-label">Nom</label><input className="admin-form-input" type="text" placeholder="Ex: Paul Mbida" value={form.nom} onChange={e=>setForm({...form, nom:e.target.value})} /></div>
            <div className="admin-form-group"><label className="admin-form-label">Fonction</label><input className="admin-form-input" type="text" placeholder="Ex: Ingénieur logiciel" value={form.fonction} onChange={e=>setForm({...form, fonction:e.target.value})} /></div>
            <div className="admin-form-group"><label className="admin-form-label">Email</label><input className="admin-form-input" type="email" placeholder="email@sygesta.cm" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} /></div>
            <button className="admin-btn-enreg" onClick={handleCreateEncadreur} disabled={loading}>{loading ? 'Création...' : 'Enregistrer'}</button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ─── CANDIDATURES ─── */
function CandidaturesSection({ data, onUpdate }) {
  const handleStatus = async (id, status) => {
    const token = localStorage.getItem('access_token');
    await axios.patch(`${API}/candidatures/${id}/`, { statut: status }, { headers: { Authorization: `Bearer ${token}` }});
    onUpdate();
  };
  return (
    <>
      <div className="admin-section-header"><h2>Candidatures reçues</h2><p>Dossiers soumis par les visiteurs — en attente de traitement</p></div>
      <div className="admin-table-wrap">
        <div className="admin-table-header"><h3>Candidatures ({data.length} nouvelles)</h3></div>
        <div className="admin-candidature-list">
          {data.map((c, i) => {
            const letter = (c.email || 'X')[0].toUpperCase();
            let color = 'linear-gradient(135deg, var(--teal), var(--blue))';
            if (i % 3 === 1) color = 'linear-gradient(135deg, #F57C00, #E65100)';
            if (i % 3 === 2) color = 'linear-gradient(135deg, var(--purple), #4A148C)';
            
            return (
              <div className="admin-cand-row" key={c.id}>
                <div className="admin-cand-avatar" style={{background: color}}><span>{letter}</span></div>
                <div className="admin-cand-info"><div className="admin-cand-email">{c.email}</div><div className="admin-cand-date">{c.specialite} ({c.statut})</div></div>
                <div className="admin-cand-docs"><span className="admin-doc-chip">CV</span><span className="admin-doc-chip">Lettre rec.</span><span className="admin-doc-chip">Demande</span><span className="admin-doc-chip">Cert. scol.</span></div>
                <div className="admin-cand-actions">
                  <button className="admin-btn-view">Voir docs</button>
                  <button className="admin-btn-accept" onClick={() => handleStatus(c.id, 'ACCEPTE')}>✓ Retenir</button>
                  <button className="admin-btn-reject" onClick={() => handleStatus(c.id, 'REFUSE')}>✗ Rejeter</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

/* ─── EMPLOI DE TEMPS ─── */
function EmploisSection({ data, onUpdate }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ titre: '', desc: '', type: 'ATELIER' });
  const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
  const slots = [{ label: '08h–10h', val: '08' }, { label: '10h–12h', val: '10' }, { label: '12h–14h', val: '12' }, { label: '14h–17h', val: '14' }];

  const getDay = d => { const n = new Date(d).toLocaleDateString('fr-FR', { weekday: 'long' }); return n.charAt(0).toUpperCase() + n.slice(1); };

  const handleSave = async () => {
    const token = localStorage.getItem('access_token');
    if (!token) return;
    const cfg = { headers: { Authorization: `Bearer ${token}` } };
    const today = new Date();
    const monday = new Date(today.setDate(today.getDate() - today.getDay() + 1));
    const dayOffset = days.indexOf(editing.day);
    const targetDate = new Date(monday.setDate(monday.getDate() + dayOffset)).toISOString().split('T')[0];

    const payload = { 
      titre: form.titre, description: form.desc, type_activite: form.type, 
      date: targetDate, heure_debut: `${editing.slot.val}:00:00`, heure_fin: `${parseInt(editing.slot.val)+2}:00:00`, 
      stagiaire: null 
    };

    try {
      if (editing.id) await axios.patch(`${API}/emplois/${editing.id}/`, payload, cfg);
      else await axios.post(`${API}/emplois/`, payload, cfg);
      setEditing(null); onUpdate();
    } catch { alert('Erreur.'); }
  };

  return (
    <div className="admin-dash-tt-container">
      <div className="admin-tt-header-row">
        <h3>Gestion de l'emploi du temps global</h3>
        <p>Cliquez sur une case pour l'éditer.</p>
      </div>
      <div className="admin-timetable">
        <div className="admin-tt-header"><div className="admin-tt-head-cell">Heure</div>{days.map(d => <div key={d} className="admin-tt-head-cell">{d}</div>)}</div>
        <div className="admin-tt-body">
          {slots.map(slot => (
            <div key={slot.val} className="admin-tt-row">
              <div className="admin-tt-time">{slot.label}</div>
              {days.map(day => {
                const ev = data.find(e => getDay(e.date) === day && e.heure_debut?.startsWith(slot.val));
                return (
                  <div key={day} className={`admin-tt-cell editable ${editing?.day===day && editing?.slot.val===slot.val ? 'active' : ''}`} onClick={() => {
                    setEditing({ day, slot, id: ev?.id });
                    setForm({ titre: ev?.titre || '', desc: ev?.description || '', type: ev?.type_activite || 'ATELIER' });
                  }}>
                    {ev ? <div className={`admin-event admin-ev-${ev.type_activite?.toLowerCase()}`}>{ev.titre}</div> : <div className="admin-cell-plus">+</div>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {editing && (
        <div className="admin-tt-edit-float">
          <h4>{editing.day} {editing.slot.label}</h4>
          <div className="admin-form-group"><label className="admin-form-label">Titre</label><input className="admin-form-input" value={form.titre} onChange={e=>setForm({...form, titre:e.target.value})} /></div>
          <div className="admin-form-group"><label className="admin-form-label">Desc</label><input className="admin-form-input" value={form.desc} onChange={e=>setForm({...form, desc:e.target.value})} /></div>
          <div className="admin-form-group"><label className="admin-form-label">Type</label><select className="admin-form-input admin-select" value={form.type} onChange={e=>setForm({...form, type:e.target.value})}><option value="ATELIER">Atelier</option><option value="EVAL">Évaluation</option><option value="PAUSE">Pause</option></select></div>
          <div className="admin-edit-btns"><button onClick={handleSave}>Enregistrer</button><button onClick={()=>setEditing(null)}>Annuler</button></div>
        </div>
      )}
    </div>
  );
}

/* ─── ÉVALUATIONS ─── */
function EvaluationsSection({ evaluations, resultats, onUpdate }) {
  const getScoreClass = (noteStr) => {
    const note = parseFloat(noteStr) || 0;
    if (note >= 15) return 'admin-score good';
    if (note >= 12) return 'admin-score mid';
    return 'admin-score bad';
  };

  return (
    <>
      <div className="admin-section-header">
        <h2>Gestion des Évaluations</h2>
        <p>Résultats de toutes les évaluations organisées par les encadreurs</p>
      </div>

      <div className="admin-eval-table-wrap" style={{ marginTop: '36px' }}>
        <table>
          <thead><tr><th>Stagiaire</th><th>Évaluation</th><th>Date</th><th>Heure</th><th>Note</th></tr></thead>
          <tbody>
            {resultats.map(r => (
              <tr key={r.id}>
                <td><strong>{r.stagiaire_nom}</strong></td>
                <td>{r.evaluation_titre}</td>
                <td>{r.evaluation_date}</td>
                <td>—</td>
                <td className={getScoreClass(r.note)}>{r.note}/20</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="admin-eval-table-wrap" style={{ marginTop: '36px' }}>
        <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: '16px', fontWeight: '700', color: 'var(--navy)' }}>Évaluations Programmées</h3>
        </div>
        <table>
          <thead><tr><th>Titre de l'évaluation</th><th>Date</th><th>Heure</th></tr></thead>
          <tbody>
            {evaluations.map(ev => <tr key={ev.id}><td><strong>{ev.titre}</strong></td><td>{ev.date}</td><td>{ev.heure_debut}</td></tr>)}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ─── DOCUMENTS ─── */
function DocumentsSection({ data, all_users, onUpdate }) {
  const [file, setFile] = useState(null);
  const [target, setTarget] = useState('');
  const handleSend = async () => {
    if (!file || !target) return alert('Sélectionnez un fichier et un destinataire.');
    const token = localStorage.getItem('access_token');
    const form = new FormData();
    form.append('fichier', file); form.append('titre', file.name); form.append('destinataire', target);
    await axios.post(`${API}/documents/`, form, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }});
    onUpdate();
  };
  return (
    <>
      <div className="admin-section-header"><h2>Partage de Documents</h2></div>
      <div className="admin-add-form" style={{marginLeft: 0, marginRight: 0}}>
        <h4>Envoyer un document</h4>
        <div className="admin-form-row">
          <div className="admin-form-group">
            <label className="admin-form-label">Destinataire</label>
            <select className="admin-form-input admin-select" value={target} onChange={e=>setTarget(e.target.value)}>
              <option value="">Envoyer à...</option>
              {all_users.map(u => <option key={u.id} value={u.id}>{u.first_name} ({u.role})</option>)}
            </select>
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label">Fichier</label>
            <input className="admin-form-input" style={{paddingTop: '8px'}} type="file" onChange={e=>setFile(e.target.files[0])} />
          </div>
          <button className="admin-btn-enreg" onClick={handleSend}>Envoyer le document</button>
        </div>
      </div>
      
      <div className="admin-table-wrap">
        <div className="admin-table-header"><h3>Documents partagés</h3></div>
        <div style={{padding: '24px'}}>
          <div className="admin-docs-grid">
            {data.map(d => (
              <div key={d.id} className="admin-doc-card">
                <div className="admin-doc-icon">📄</div>
                <div><div className="admin-doc-name">{d.titre}</div><div className="admin-doc-meta">Propriétaire: {d.proprietaire_nom}</div></div>
                <a href={d.fichier} target="_blank" rel="noreferrer" className="admin-btn-open">Ouvrir le fichier</a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

/* ─── PROFIL ─── */
function ProfilSection({ user, onUpdate }) {
  const handlePhoto = async (e) => {
    const f = e.target.files[0];
    const token = localStorage.getItem('access_token');
    if (!f || !token) return;
    const form = new FormData(); form.append('photo', f);
    try {
      await axios.patch(`${API}/users/${user.id}/`, form, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }});
      onUpdate();
    } catch { alert('Erreur image'); }
  };
  
  const initials = user?.first_name?.[0]?.toUpperCase() || 'A';
  const userPhoto = user?.photo ? `http://127.0.0.1:8000${user.photo}` : null;
  
  return (
    <>
      <div className="admin-section-header"><h2>Mon Profil</h2></div>
      <div className="admin-profil-card">
        <div className="admin-profil-header">
          <div className="admin-profil-avatar-wrap" onClick={()=>document.getElementById('ph').click()}>
            <div className="admin-profil-avatar">
              {userPhoto ? <img src={userPhoto} alt="Photos" /> : <span>{initials}</span>}
            </div>
            <div className="admin-avatar-edit"><svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z"/></svg></div>
          </div>
          <input id="ph" type="file" style={{display:'none'}} onChange={handlePhoto} />
          <div className="admin-profil-name">
            <h3>{user?.first_name} {user?.last_name}</h3>
            <span className="admin-role-tag">ADMINISTRATEUR</span>
          </div>
        </div>
        <div className="admin-profil-fields">
          <div className="admin-field-group"><div className="admin-field-label">Nom complet</div><div className="admin-field-value">{user?.first_name} {user?.last_name}</div></div>
          <div className="admin-field-group"><div className="admin-field-label">Email</div><div className="admin-field-value">{user?.email}</div></div>
          <div className="admin-field-group"><div className="admin-field-label">Fonction</div><div className="admin-field-value">Administrateur système</div></div>
          <div className="admin-field-group"><div className="admin-field-label">Accès</div><div className="admin-field-value">Complet</div></div>
        </div>
      </div>
    </>
  );
}
