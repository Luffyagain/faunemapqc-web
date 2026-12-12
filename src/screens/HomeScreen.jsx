import { useState } from 'react';
import articlesData from '../data/articles.json';

export default function HomeScreen({
  profile,
  stats,
  recentTerritories,
  onNavigate,
  onEditProfile,
}) {
  const nom = profile?.nom || 'Explorateur';
  const [selectedArticle, setSelectedArticle] = useState(null);
  const articles = Array.isArray(articlesData) ? articlesData : [];

  return (
    <>
      <div className="screen-scroll">
        {/* En-tête de bienvenue + profil local */}
        <div className="hero-card">
          <div className="hero-top-row">
            <div className="logo-wrap">
              <img
                src="./icon.png"
                alt="Logo FauneMapQC"
                className="logo-img"
              />
            </div>

            <div className="hero-title-block">
              <div className="greeting">Bonjour, {nom}</div>
              <div className="offline-badge">
                <span className="offline-dot" />
                <span>Mode 100 % local • Hors-ligne prêt</span>
              </div>
            </div>

            <button type="button" className="edit-btn" onClick={onEditProfile}>
              Modifier
            </button>
          </div>

          <p className="hero-desc">
            Cartographie écoforestière IQH, territoires fauniques et relevés de
            terrain en Haute-Mauricie.
          </p>

          <button
            type="button"
            className="btn-primary"
            onClick={() => onNavigate('map')}
          >
            🗺️ Ouvrir la carte terrain
          </button>
        </div>

        {/* Compteurs de terrain */}
        <h2 className="section-title">Mon activité terrain</h2>
        <div className="stats-grid">
          <button
            type="button"
            className="stat-card"
            onClick={() => onNavigate('markers')}
          >
            <span className="stat-number" style={{ color: '#81C784' }}>
              {stats.observations}
            </span>
            <span className="stat-label">Observations</span>
          </button>

          <button
            type="button"
            className="stat-card"
            onClick={() => onNavigate('markers')}
          >
            <span className="stat-number" style={{ color: '#FFCA28' }}>
              {stats.cameras}
            </span>
            <span className="stat-label">Caméras</span>
          </button>

          <button
            type="button"
            className="stat-card"
            onClick={() => onNavigate('markers')}
          >
            <span className="stat-number" style={{ color: '#4FC3F7' }}>
              {stats.spots}
            </span>
            <span className="stat-label">Spots</span>
          </button>

          <button
            type="button"
            className="stat-card"
            onClick={() => onNavigate('territories')}
          >
            <span className="stat-number" style={{ color: '#CE93D8' }}>
              {stats.territories}
            </span>
            <span className="stat-label">Territoires</span>
          </button>
        </div>

        {/* Dernières zones enregistrées */}
        <div className="section-header-row">
          <h2 className="section-title">Mes territoires récents</h2>
          <button
            type="button"
            className="link-btn"
            onClick={() => onNavigate('territories')}
          >
            Tout voir →
          </button>
        </div>

        {recentTerritories && recentTerritories.length > 0 ? (
          recentTerritories.map((zone) => (
            <button
              type="button"
              key={zone.id}
              className="zone-row-card"
              onClick={() => onNavigate('territories')}
            >
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    color: '#FFFFFF',
                    fontSize: 15,
                    fontWeight: 700,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {zone.nom}
                </div>
                <div
                  style={{
                    color: '#9E9E9E',
                    fontSize: 12,
                    marginTop: 2,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {zone.description || 'Zone sauvegardée en local'}
                </div>
              </div>
              <span
                style={{
                  color: '#81C784',
                  fontSize: 22,
                  fontWeight: 700,
                  marginLeft: 8,
                }}
              >
                ›
              </span>
            </button>
          ))
        ) : (
          <div className="empty-zone-card">
            <div style={{ color: '#FFFFFF', fontSize: 14, fontWeight: 700 }}>
              Aucun territoire enregistré
            </div>
            <p
              style={{
                color: '#9E9E9E',
                fontSize: 12.5,
                lineHeight: 1.45,
                margin: '4px 0 12px',
              }}
            >
              Sélectionne tes secteurs de chasse ou d'inventaire pour les
              retrouver rapidement et suivre tes observations.
            </p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onNavigate('territories')}
            >
              + Gérer mes territoires
            </button>
          </div>
        )}

        {/* Accès rapides */}
        <h2 className="section-title">Outils & Références</h2>
        <div className="shortcuts-grid">
          <button
            type="button"
            className="shortcut-card"
            onClick={() => onNavigate('species')}
          >
            <div style={{ fontSize: 22, marginBottom: 6 }}>🦌</div>
            <div style={{ color: '#FFFFFF', fontSize: 14, fontWeight: 700 }}>
              Fiches espèces
            </div>
            <div style={{ color: '#9E9E9E', fontSize: 11.5, marginTop: 2 }}>
              Biologie & critères IQH
            </div>
          </button>

          <button
            type="button"
            className="shortcut-card"
            onClick={() => onNavigate('survival')}
          >
            <div style={{ fontSize: 22, marginBottom: 6 }}>🏕️</div>
            <div style={{ color: '#FFFFFF', fontSize: 14, fontWeight: 700 }}>
              Guide de survie
            </div>
            <div style={{ color: '#9E9E9E', fontSize: 11.5, marginTop: 2 }}>
              Feu, eau, abri, orientation & soins
            </div>
          </button>

          <button
            type="button"
            className="shortcut-card"
            onClick={() => onNavigate('dictionary')}
          >
            <div style={{ fontSize: 22, marginBottom: 6 }}>📖</div>
            <div style={{ color: '#FFFFFF', fontSize: 14, fontWeight: 700 }}>
              Dictionnaire
            </div>
            <div style={{ color: '#9E9E9E', fontSize: 11.5, marginTop: 2 }}>
              Codes écoforestiers
            </div>
          </button>

          <button
            type="button"
            className="shortcut-card"
            onClick={() => onNavigate('markers')}
          >
            <div style={{ fontSize: 22, marginBottom: 6 }}>📍</div>
            <div style={{ color: '#FFFFFF', fontSize: 14, fontWeight: 700 }}>
              Marqueurs & Tracés
            </div>
            <div style={{ color: '#9E9E9E', fontSize: 11.5, marginTop: 2 }}>
              {stats.totalMarkers} point{stats.totalMarkers > 1 ? 's' : ''} •{' '}
              {stats.tracks} tracé{stats.tracks > 1 ? 's' : ''}
            </div>
          </button>
        </div>

        {/* Articles faune & terrain */}
        <h2 className="section-title">Articles faune & terrain</h2>
        {articles.map((article) => (
          <button
            type="button"
            key={article.id}
            className="article-card"
            onClick={() => setSelectedArticle(article)}
          >
            <div className="article-meta">
              {article.categorie} • {article.tempsLecture}
            </div>
            <div
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: '#FFFFFF',
                marginBottom: 4,
              }}
            >
              {article.titre}
            </div>
            <div style={{ fontSize: 12.5, color: '#9E9E9E', lineHeight: 1.45 }}>
              {article.resume}
            </div>
          </button>
        ))}

        {/* Signature créateur */}
        <div className="footer-signature">Créé par Adrien CLEMENT • 2026</div>
      </div>

      {/* Modale de lecture d'article */}
      {selectedArticle && (
        <div className="full-modal">
          <div className="full-modal-topbar">
            <button
              type="button"
              className="back-btn"
              onClick={() => setSelectedArticle(null)}
            >
              ← Retour
            </button>
            <span style={{ color: '#81C784', fontSize: 12, fontWeight: 600 }}>
              {selectedArticle.categorie}
            </span>
          </div>

          <div className="screen-scroll">
            <div className="article-meta">
              {selectedArticle.categorie} • {selectedArticle.tempsLecture}
            </div>
            <h1
              style={{
                fontSize: 21,
                fontWeight: 800,
                color: '#FFFFFF',
                margin: '4px 0 16px',
              }}
            >
              {selectedArticle.titre}
            </h1>

            {(selectedArticle.sections || []).map((sec, idx) => (
              <div key={idx} style={{ marginBottom: 16 }}>
                <h3
                  style={{
                    fontSize: 15.5,
                    fontWeight: 700,
                    color: '#A5D6A7',
                    marginBottom: 6,
                  }}
                >
                  {sec.sousTitre}
                </h3>
                <p
                  style={{
                    fontSize: 14,
                    lineHeight: 1.55,
                    color: '#CCCCCC',
                  }}
                >
                  {sec.texte}
                </p>
              </div>
            ))}

            {selectedArticle.indicesTerrain?.length > 0 && (
              <div className="indices-box">
                <div
                  style={{
                    fontSize: 14.5,
                    fontWeight: 700,
                    color: '#81C784',
                    marginBottom: 8,
                  }}
                >
                  À retenir sur le terrain
                </div>
                {selectedArticle.indicesTerrain.map((indice, idx) => (
                  <p
                    key={idx}
                    style={{
                      fontSize: 13.5,
                      lineHeight: 1.45,
                      color: '#E0E0E0',
                      marginBottom: 6,
                    }}
                  >
                    • {indice}
                  </p>
                ))}
              </div>
            )}

            {selectedArticle.source && (
              <p
                style={{
                  fontSize: 12,
                  fontStyle: 'italic',
                  color: '#888888',
                  marginTop: 14,
                }}
              >
                {selectedArticle.source}
              </p>
            )}

            <button
              type="button"
              className="btn-primary"
              style={{ marginTop: 22, marginBottom: 24 }}
              onClick={() => setSelectedArticle(null)}
            >
              Fermer l'article
            </button>
          </div>
        </div>
      )}
    </>
  );
}