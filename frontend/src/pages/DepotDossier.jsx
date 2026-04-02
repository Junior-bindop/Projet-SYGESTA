import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './DepotDossier.css';

const API = 'http://127.0.0.1:8000/api';

export default function DepotDossier() {
  const [email, setEmail] = useState('');
  const [files, setFiles] = useState({
    recommandation: null,
    demande: null,
    cv: null,
    scolarite: null
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleFileChange = (e, type) => {
    setFiles({ ...files, [type]: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !files.recommandation || !files.demande || !files.cv || !files.scolarite) {
      return setMessage({ type: 'error', text: 'Veuillez remplir tous les champs et joindre tous les fichiers.' });
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('email', email);
    formData.append('lettre_recommandation', files.recommandation);
    formData.append('demande_stage', files.demande);
    formData.append('cv', files.cv);
    formData.append('certificat_scolarite', files.scolarite);

    try {
      await axios.post(`${API}/candidatures/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMessage({ type: 'success', text: 'Votre candidature a été soumise avec succès !' });
      setEmail('');
      setFiles({ recommandation: null, demande: null, cv: null, scolarite: null });
    } catch (err) {
      setMessage({ type: 'error', text: 'Une erreur est survenue lors de l\'envoi.' });
    } finally {
      setLoading(false);
    }
  };

  const FileItem = ({ label, type, currentFile }) => (
    <div className="form-group">
      <label className="form-label">{label} <span className="required">*</span></label>
      <div className={`file-upload ${currentFile ? 'filled' : ''}`} onClick={() => document.getElementById(`file-${type}`).click()}>
        <div className="file-icon">
          <svg viewBox="0 0 24 24"><path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" /></svg>
        </div>
        <div className="file-text">
          <h4>{currentFile ? currentFile.name : 'Cliquer pour sélectionner un fichier'}</h4>
          <p>{currentFile ? `${(currentFile.size / 1024).toFixed(0)} Ko — PDF` : 'PDF uniquement · Max 5 Mo'}</p>
        </div>
        <span className="file-badge">{currentFile ? '✓ Chargé' : 'PDF'}</span>
        <input 
          id={`file-${type}`} 
          type="file" 
          accept=".pdf" 
          style={{ display: 'none' }} 
          onChange={(e) => handleFileChange(e, type)} 
        />
      </div>
    </div>
  );

  return (
    <div className="depot-wrapper">
      <nav>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', height: '100%' }}>
          <Link to="/" className="nav-logo">
            <div className="nav-logo-icon"><span>SYG</span></div>
            <span className="nav-brand">SYGESTA</span>
          </Link>
          <div className="nav-links">
            <Link to="/depot-dossier" className="nav-btn btn-ghost">Demande de Stage</Link>
            <Link to="/connexion" className="nav-btn btn-solid">Se Connecter</Link>
          </div>
        </div>
      </nav>

      <div className="page-wrapper">
        <div className="left-panel">
          <p className="page-eyebrow">Programme de Stage</p>
          <h1 className="page-title">Déposez<br />votre <span>dossier</span></h1>
          <p className="page-desc">Soumettez votre candidature en ligne. Notre équipe examinera votre dossier et vous recontactera rapidement.</p>
          <div className="step-list">
            <div className="step">
              <div className="step-num"><span>1</span></div>
              <div className="step-info"><h4>Remplissez le formulaire</h4><p>Entrez votre email et joignez vos documents</p></div>
            </div>
            <div className="step">
              <div className="step-num"><span>2</span></div>
              <div className="step-info"><h4>Soumettez votre dossier</h4><p>Votre candidature est reçue instantanément</p></div>
            </div>
            <div className="step">
              <div className="step-num"><span>3</span></div>
              <div className="step-info"><h4>Attendez la décision</h4><p>L'équipe RH analyse votre profil sous 5 jours</p></div>
            </div>
          </div>
        </div>

        <div className="right-panel">
          <div className="form-header">
            <h2>Formulaire de Candidature</h2>
            <p>Tous les champs sont obligatoires. Formats acceptés : PDF uniquement.</p>
          </div>

          <form onSubmit={handleSubmit}>
            {message && (
              <div className={`alert ${message.type}`} style={{ padding: '12px', borderRadius: '8px', marginBottom: '20px', background: message.type === 'error' ? '#FFEBEE' : '#E0F2F1', color: message.type === 'error' ? '#C62828' : '#00897B', fontSize: '14px', fontWeight: '600' }}>
                {message.text}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Adresse Email <span className="required">*</span></label>
              <input 
                type="email" 
                className={`form-input ${email ? 'active' : ''}`} 
                placeholder="votre.email@example.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
              />
            </div>

            <div className="form-divider"></div>

            <FileItem label="Lettre de Recommandation" type="recommandation" currentFile={files.recommandation} />
            <FileItem label="Demande de Stage" type="demande" currentFile={files.demande} />
            <FileItem label="Curriculum Vitae (CV)" type="cv" currentFile={files.cv} />
            <FileItem label="Certificat de Scolarité" type="scolarite" currentFile={files.scolarite} />

            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Envoi en cours...' : 'Soumettre ma Candidature →'}
            </button>
            <p className="form-note">
              En soumettant ce formulaire, vous acceptez notre <a href="#">politique de confidentialité</a>.<br />
              Si vous avez déjà soumis un dossier avec cet email, il sera mis à jour.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
