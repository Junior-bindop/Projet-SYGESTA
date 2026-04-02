import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './DashboardEncadreur.css';

const API = 'http://127.0.0.1:8000/api';

export default function DashboardEncadreur() {
  const [activeTab, setActiveTab] = useState('emplois');
  const [data, setData] = useState({ 
    user: null, emplois: [], resultats: [], documents: [], 
    notifications: [], stagiaires: [], evaluations: [] 
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadData = async () => {
    const token = localStorage.getItem('access_token');
    if (!token) { navigate('/connexion'); return; }
    const cfg = { headers: { Authorization: `Bearer ${token}` } };
    try {
      const [u, emp, res, doc, notif, sta, evals] = await Promise.all([
        axios.get(`${API}/users/me/`, cfg),
        axios.get(`${API}/emplois/`, cfg),
        axios.get(`${API}/resultats/`, cfg),
        axios.get(`${API}/documents/`, cfg),
        axios.get(`${API}/notifications/`, cfg),
        axios.get(`${API}/users/`, cfg).then(r => r.data.filter(usr => usr.role === 'STAGIAIRE')),
        axios.get(`${API}/evaluations/`, cfg),
      ]);
      if (u.data.role !== 'ENCADREUR') { navigate('/connexion'); return; }
      setData({ 
        user: u.data, emplois: emp.data, resultats: res.data, 
        documents: doc.data, notifications: notif.data, stagiaires: sta, evaluations: evals.data 
      });
    } catch (err) {
      if (err.response?.status === 401) { localStorage.clear(); navigate('/connexion'); }
    } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [navigate]);

  const logout = () => { localStorage.clear(); navigate('/connexion'); };

  const navItems = [
    { id: 'emplois', label: 'Emploi de temps', icon: 'M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z' },
    { id: 'evaluations', label: 'Évaluations & QCM', icon: 'M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z' },
    { id: 'documents', label: 'Documents', icon: 'M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11z' },
    { id: 'profil', label: 'Mon Profil', icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z' },
  ];

  const title = { emplois: 'Emploi de Temps', evaluations: 'Évaluations & QCM', documents: 'Documents', profil: 'Mon Profil' };

  if (loading) return <div className="loading">Chargement SYGESTA…</div>;

  const initials = data.user?.first_name?.[0]?.toUpperCase() || 'E';
  const userPhoto = data.user?.photo ? `http://127.0.0.1:8000${data.user.photo}` : null;

  return (
    <div className="enc-layout">
      <aside className="sidebar-vertical">
        <div className="sidebar-logo">
          <img src="/logo_sygesta.png" alt="Logo" className="sidebar-logo-img" />
          <span className="logo-name">SYGESTA</span>
        </div>
        <div className="sidebar-user">
          <div className="user-avatar">{userPhoto ? <img src={userPhoto} alt="X"/> : <span>{initials}</span>}</div>
          <div className="user-info-text">
            <div className="user-name">{data.user?.first_name} {data.user?.last_name}</div>
            <div className="user-role">Encadreur</div>
          </div>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-section">ESPACE ENCADREUR</div>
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
          <span className="topbar-title">{title[activeTab]}</span>
          <div className="topbar-right">
            <span className="topbar-date">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
        </div>

        <div className="content">
          {activeTab === 'emplois' && <EmploisSection data={data.emplois} onUpdate={loadData} idEnc={data.user.id} />}
          {activeTab === 'evaluations' && <EvaluationsSection resultats={data.resultats} evaluations={data.evaluations} onUpdate={loadData} />}
          {activeTab === 'documents' && <DocumentsSection data={data.documents} stagiaires={data.stagiaires} onUpdate={loadData} />}
          {activeTab === 'profil' && <ProfilSection user={data.user} onUpdate={loadData} />}
        </div>
      </div>
    </div>
  );
}

/* ─── EMPLOI DE TEMPS ─── */
function EmploisSection({ data, onUpdate, idEnc }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ titre: '', desc: '', type: 'ATELIER' });
  const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
  const slots = [{ label: '08h–10h', val: '08' }, { label: '10h–12h', val: '10' }, { label: '12h–14h', val: '12' }, { label: '14h–17h', val: '14' }];
  const getDay = d => { const n = new Date(d).toLocaleDateString('fr-FR', { weekday: 'long' }); return n.charAt(0).toUpperCase() + n.slice(1); };

  const handleSave = async () => {
    const token = localStorage.getItem('access_token');
    const cfg = { headers: { Authorization: `Bearer ${token}` } };
    const today = new Date();
    const monday = new Date(today.setDate(today.getDate() - today.getDay() + 1));
    const dayOffset = days.indexOf(editing.day);
    const targetDate = new Date(monday.setDate(monday.getDate() + dayOffset)).toISOString().split('T')[0];

    const payload = { 
      titre: form.titre, description: form.desc, type_activite: form.type, 
      date: targetDate, heure_debut: `${editing.slot.val}:00:00`, heure_fin: `${parseInt(editing.slot.val)+2}:00:00`, 
      encadreur: idEnc, stagiaire: null 
    };

    try {
      if (editing.id) await axios.patch(`${API}/emplois/${editing.id}/`, payload, cfg);
      else await axios.post(`${API}/emplois/`, payload, cfg);
      setEditing(null); onUpdate();
    } catch { alert('Erreur.'); }
  };

  return (
    <div className="tt-container">
      <div className="section-header"><h2>Modifier l'emploi du temps</h2><p>Cliquez sur une case pour éditer</p></div>
      <div className="timetable-wrapper">
        <div className="timetable">
          <div className="tt-header"><div className="tt-head-cell">Heure</div>{days.map(d => <div key={d} className="tt-head-cell">{d}</div>)}</div>
          <div className="tt-body">
            {slots.map(slot => (
              <div key={slot.val} className="tt-row">
                <div className="tt-time">{slot.label}</div>
                {days.map(day => {
                  const ev = data.find(e => getDay(e.date) === day && e.heure_debut?.startsWith(slot.val));
                  return (
                    <div key={day} className={`tt-cell editable ${editing?.day===day && editing?.slot.val===slot.val ? 'active' : ''}`} onClick={() => {
                      setEditing({ day, slot, id: ev?.id });
                      setForm({ titre: ev?.titre || '', desc: ev?.description || '', type: ev?.type_activite || 'ATELIER' });
                    }}>
                      {ev ? <div className={`event ev-${ev.type_activite?.toLowerCase()}`}>{ev.titre}</div> : <div className="cell-plus">+</div>}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        {editing && (
          <div className="tt-edit-card">
            <h4>{editing.day} {editing.slot.label}</h4>
            <div className="f-grp"><label>Titre</label><input value={form.titre} onChange={e=>setForm({...form, titre:e.target.value})} /></div>
            <div className="f-grp"><label>Description</label><input value={form.desc} onChange={e=>setForm({...form, desc:e.target.value})} /></div>
            <div className="f-grp"><label>Type</label><select value={form.type} onChange={e=>setForm({...form, type:e.target.value})}><option value="ATELIER">Atelier</option><option value="EVAL">Évaluation</option><option value="PAUSE">Pause</option></select></div>
            <div className="edit-btns"><button className="btn-save" onClick={handleSave}>Valider</button><button className="btn-cancel" onClick={()=>setEditing(null)}>Annuler</button></div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── ÉVALUATIONS ─── */
function EvaluationsSection({ resultats, evaluations, onUpdate }) {
  const [questions, setQuestions] = useState([{ text: '', opts: ['', '', '', ''], correct: 0 }]);
  const [qcm, setQcm] = useState({ titre: '', date: '' });
  const addQuestion = () => setQuestions([...questions, { text: '', opts: ['', '', '', ''], correct: 0 }]);

  return (
    <>
      <div className="section-header"><h2>Résultats des Évaluations</h2></div>
      <table>
        <thead><tr><th>Stagiaire</th><th>Évaluation</th><th>Date</th><th>Note</th></tr></thead>
        <tbody>
          {resultats.map(r => (
            <tr key={r.id}>
              <td><strong>{r.stagiaire_nom}</strong></td>
              <td>{r.evaluation_titre}</td>
              <td>{new Date(r.evaluation_date).toLocaleDateString('fr-FR')}</td>
              <td className={`score ${r.note >= 14 ? 'good' : 'mid'}`}>{r.note}/20</td>
              <td><button className="btn-del-eval" onClick={async () => {
                if(window.confirm('Supprimer cette évaluation ?')) {
                  const token = localStorage.getItem('access_token');
                  await axios.delete(`${API}/evaluations/${r.evaluation}/`, { headers: { Authorization: `Bearer ${token}` }});
                  onUpdate();
                }
              }}>✗</button></td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="qcm-card" style={{marginTop:'40px'}}>
        <h3>Nouveau Questionnaire QCM</h3>
        <div className="qcm-row">
          <div className="f-grp"><label>Titre</label><input value={qcm.titre} onChange={e=>setQcm({...qcm, titre:e.target.value})} /></div>
          <div className="f-grp"><label>Date</label><input type="date" value={qcm.date} onChange={e=>setQcm({...qcm, date:e.target.value})} /></div>
        </div>
        {questions.map((q, qi) => (
          <div key={qi} className="q-block">
            <div className="q-head"><span>Q{qi+1}</span><input placeholder="La question..." value={q.text} onChange={e=>{const n=[...questions]; n[qi].text=e.target.value; setQuestions(n);}}/></div>
            <div className="opts-grid">
              {q.opts.map((o, oi) => (
                <div key={oi} className={`opt-box ${q.correct===oi?'correct':''}`} onClick={()=> {const n=[...questions]; n[qi].correct=oi; setQuestions(n);}}>
                   <input value={o} onChange={e=>{const n=[...questions]; n[qi].opts[oi]=e.target.value; setQuestions(n);}} placeholder={`Option ${oi+1}`}/>
                </div>
              ))}
            </div>
          </div>
        ))}
        <button className="btn-add-q" onClick={addQuestion}>+ Question</button>
        <button className="btn-save-q">Enregistrer le QCM</button>
      </div>
    </>
  );
}

/* ─── DOCUMENTS ─── */
function DocumentsSection({ data, stagiaires, onUpdate }) {
  const [file, setFile] = useState(null);
  const [target, setTarget] = useState('');
  const handleSend = async () => {
    if (!file || !target) return alert('Complétez les champs.');
    const token = localStorage.getItem('access_token');
    const form = new FormData(); form.append('fichier', file); form.append('titre', file.name); form.append('destinataire', target);
    await axios.post(`${API}/documents/`, form, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }});
    onUpdate();
  };
  return (
    <>
      <div className="doc-box">
        <h3>Partager un document</h3>
        <div className="doc-send-flex">
          <select value={target} onChange={e=>setTarget(e.target.value)}><option value="">Destinataire...</option>{stagiaires.map(s=><option key={s.id} value={s.id}>{s.first_name} {s.last_name}</option>)}</select>
          <input type="file" onChange={e=>setFile(e.target.files[0])} />
          <button onClick={handleSend}>Envoyer</button>
        </div>
      </div>
      <div className="docs-grid">
        {data.map(d=>(
          <div className="doc-card" key={d.id}>
            <div className="doc-icon">📄</div>
            <div className="doc-info"><div className="doc-name">{d.titre}</div><div className="doc-meta">De: {d.proprietaire_nom}</div></div>
            <div className="doc-btns">
              <a href={d.fichier} target="_blank" rel="noreferrer" className="btn-open">Ouvrir</a>
              <button className="btn-sign">✍ Signer</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ─── PROFIL ─── */
function ProfilSection({ user, onUpdate }) {
  const handlePhoto = async (e) => {
    const f = e.target.files[0];
    const token = localStorage.getItem('access_token');
    const form = new FormData(); form.append('photo', f);
    await axios.patch(`${API}/users/${user.id}/`, form, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }});
    onUpdate();
  };
  return (
    <div className="profil-card">
      <div className="profil-header">
        <div className="profil-avatar" onClick={()=>document.getElementById('ph').click()}>{user?.photo ? <img src={`http://127.0.0.1:8000${user.photo}`} alt="X"/> : <span>{user?.first_name?.[0]}</span>}</div>
        <input id="ph" type="file" style={{display:'none'}} onChange={handlePhoto} />
        <div className="profil-name"><h3>{user?.first_name} {user?.last_name}</h3><span className="role-tag">ENCADREUR</span></div>
      </div>
    </div>
  );
}
