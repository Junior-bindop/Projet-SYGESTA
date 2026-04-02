import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const CountUp = ({ end, duration = 2000 }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [end, duration]);
  return <>{count}</>;
};

export default function Home() {
  const [isCounting, setIsCounting] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsCounting(false);
    }, 2000); // Synchronized with CountUp duration
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`home-wrapper ${isCounting ? 'is-counting' : ''}`}>
      <nav>
        <div className="nav-logo">
          <img src="/logo_sygesta.png" alt="Logo" className="app-logo-img" />
          <span className="nav-brand">SYGESTA</span>
        </div>
        <div className="nav-links">
          <Link to="/depot-dossier" className="nav-btn btn-ghost">Demande de Stage</Link>
          <Link to="/connexion" className="nav-btn btn-solid">Se Connecter</Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-bg-overlay"></div>
        <div className="hero-content">
          <div className="hero-badge"><span>Ngaoundéré, Cameroun</span></div>
          <h1 className="hero-animated-title">Bienvenue chez<br /><span>SYGESTA</span></h1>
          <p>Société spécialisée dans les systèmes de gestion, l'ingénierie et les solutions numériques innovantes pour les entreprises et institutions.</p>
          <div className="hero-stats">
            <div className="stat"><span className="stat-val"><CountUp end={10} />+</span><span className="stat-label">Années d'expérience</span></div>
            <div className="stat"><span className="stat-val"><CountUp end={200} />+</span><span className="stat-label">Projets réalisés</span></div>
            <div className="stat"><span className="stat-val"><CountUp end={50} />+</span><span className="stat-label">Stagiaires formés</span></div>
          </div>
        </div>
      </section>

      <section className="about">
        <div className="about-grid">
          <div className="about-text">
            <p className="section-tag">À propos</p>
            <h2 className="section-title">Qui sommes-nous ?</h2>
            <div className="section-line"></div>
            <p>SYGESTA est une entreprise camerounaise fondée avec la mission d'apporter des solutions technologiques de pointe aux défis opérationnels des organisations. Nous intervenons dans les domaines du conseil, du développement logiciel, et de l'ingénierie des systèmes d'information.</p>
            <p>Engagés dans le développement des talents locaux, nous accueillons régulièrement des stagiaires que nous accompagnons dans leur montée en compétences à travers des programmes structurés et encadrés par des experts.</p>
          </div>
          <div className="info-cards">
            <div className="info-card">
              <div className="info-icon"><svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" /></svg></div>
              <div><h4>Localisation</h4><p>Ngaoundéré, Région de l'Adamaoua, Cameroun</p></div>
            </div>
            <div className="info-card">
              <div className="info-icon"><svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" /></svg></div>
              <div><h4>Boîte Postale</h4><p>BP 1234, Ngaoundéré — contact@sygesta.cm</p></div>
            </div>
            <div className="info-card">
              <div className="info-icon"><svg viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z" /></svg></div>
              <div><h4>Secteur d'activité</h4><p>Ingénierie informatique, Conseil, Solutions numériques</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="mission">
        <p className="section-tag">Notre raison d'être</p>
        <h2 className="section-title">Nos Missions</h2>
        <div className="section-line"></div>
        <div className="mission-grid">
          <div className="mission-card">
            <div className="mcard-num">01</div>
            <h3 className="mcard-title">Innovation Technologique</h3>
            <p className="mcard-text">Concevoir et déployer des solutions logicielles adaptées aux besoins spécifiques des entreprises et institutions de la région.</p>
          </div>
          <div className="mission-card">
            <div className="mcard-num">02</div>
            <h3 className="mcard-title">Formation & Encadrement</h3>
            <p className="mcard-text">Accueillir et former la nouvelle génération de professionnels à travers des stages encadrés, évalués et certifiés.</p>
          </div>
          <div className="mission-card">
            <div className="mcard-num">03</div>
            <h3 className="mcard-title">Conseil & Accompagnement</h3>
            <p className="mcard-text">Accagner les organisations dans leur transformation numérique avec rigueur, expertise et engagement.</p>
          </div>
        </div>
      </section>

      <footer>
        <p>© 2026 SYGESTA — Tous droits réservés</p>
        <div className="footer-links">
          <a href="#">Mentions légales</a>
          <a href="#">Politique de confidentialité</a>
          <a href="#">Contact</a>
        </div>
      </footer>
    </div>
  );
}
