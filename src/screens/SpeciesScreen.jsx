import { useMemo, useState } from 'react';
import especes from '../data/especes.json';
import { IMAGES_ESPECES } from '../data/images_especes';
import { REGLES_IQH } from '../data/regles_iqh';

const normaliser = (texte = '') =>
  String(texte)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export default function SpeciesScreen({ onOpenOnMap }) {
  const [recherche, setRecherche] = useState('');
  const [categorieActive, setCategorieActive] = useState('tous');
  const [especeSelectionnee, setEspeceSelectionnee] = useState(null);

  const categories = useMemo(() => {
    const uniques = Array.from(
      new Set(especes.map((e) => e.categorie).filter(Boolean))
    );
    return ['tous', ...uniques];
  }, []);

  const especesFiltrees = useMemo(() => {
    const terme = normaliser(recherche.trim());
    return especes.filter((item) => {
      if (categorieActive !== 'tous' && item.categorie !== categorieActive) {
        return false;
      }
      if (!terme) return true;
      const tags = (item.habitats_tags || []).join(' ');
      const cible = normaliser(
        `${item.nom} ${item.latin} ${item.categorie} ${tags}`
      );
      return cible.includes(terme);
    });
  }, [categorieActive, recherche]);

  const photoModal = especeSelectionnee
    ? IMAGES_ESPECES[especeSelectionnee.id]
    : null;
  const couleurModal = especeSelectionnee?.couleur || '#2E7D32';

  return (
    <div className="screen-column">
      <div className="screen-header">
        <div className="screen-title">Fiches espèces</div>
        <div className="screen-subtitle">
          Biologie, terrain et critères IQH ({especesFiltrees.length} espèce
          {especesFiltrees.length > 1 ? 's' : ''})
        </div>

        <div className="search-row">
          <input
            className="search-input"
            placeholder="Chercher une espèce, un nom latin ou un habitat..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
          {recherche.length > 0 && (
            <button className="clear-btn" onClick={() => setRecherche('')}>
              ✕
            </button>
          )}
        </div>

        <div className="h-scroll-row">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`pill-chip ${categorieActive === cat ? 'active' : ''}`}
              onClick={() => setCategorieActive(cat)}
            >
              {cat === 'tous' ? 'Toutes' : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="screen-scroll">
        {especesFiltrees.length === 0 ? (
          <div style={{ padding: '40px 0', textAlign: 'center', color: '#9E9E9E' }}>
            Aucune espèce trouvée pour « {recherche} ».
          </div>
        ) : (
          especesFiltrees.map((item) => {
            const photo = IMAGES_ESPECES[item.id];
            const accent = item.couleur || '#2E7D32';
            return (
              <button
                key={item.id}
                className="species-card"
                onClick={() => setEspeceSelectionnee(item)}
              >
                {photo ? (
                  <img
                    src={photo}
                    alt={item.nom}
                    className="species-thumb"
                  />
                ) : (
                  <div
                    className="species-thumb-placeholder"
                    style={{
                      backgroundColor: `${accent}33`,
                      borderColor: accent,
                      color: accent,
                    }}
                  >
                    {item.nom?.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}
                  >
                    <span
                      style={{
                        color: '#FFFFFF',
                        fontSize: 16,
                        fontWeight: 700,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {item.nom}
                    </span>
                    <span
                      style={{
                        backgroundColor: `${accent}2E`,
                        border: `1px solid ${accent}`,
                        color: '#FFFFFF',
                        fontSize: 11,
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: 10,
                        flexShrink: 0,
                      }}
                    >
                      {item.categorie}
                    </span>
                  </div>

                  <div
                    style={{
                      color: '#A0A0A0',
                      fontSize: 12,
                      fontStyle: 'italic',
                      margin: '2px 0 6px',
                    }}
                  >
                    {item.latin}
                  </div>

                  {item.habitats_tags?.length > 0 && (
                    <div className="tag-row">
                      {item.habitats_tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="tag-pill">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Fiche détaillée complète */}
      {especeSelectionnee && (
        <div className="full-modal">
          <div className="full-modal-topbar">
            <button
              className="back-btn"
              onClick={() => setEspeceSelectionnee(null)}
            >
              ← Retour
            </button>
            <span
              style={{
                color: '#FFFFFF',
                fontSize: 16,
                fontWeight: 700,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {especeSelectionnee.nom}
            </span>
            <span style={{ width: 64 }} />
          </div>

          <div className="screen-scroll" style={{ padding: 0 }}>
            {photoModal ? (
              <img
                src={photoModal}
                alt={especeSelectionnee.nom}
                style={{
                  width: '100%',
                  height: 230,
                  objectFit: 'cover',
                  display: 'block',
                  background: '#1E1E1E',
                }}
              />
            ) : (
              <div
                style={{
                  width: '100%',
                  height: 110,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: `${couleurModal}26`,
                  borderBottom: `2px solid ${couleurModal}`,
                  color: couleurModal,
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                Photo à venir
              </div>
            )}

            <div style={{ padding: 14 }}>
              <div style={{ marginBottom: 14 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <h1 style={{ color: '#FFFFFF', fontSize: 24, fontWeight: 800 }}>
                    {especeSelectionnee.nom}
                  </h1>
                  <span
                    style={{
                      backgroundColor: `${couleurModal}33`,
                      border: `1px solid ${couleurModal}`,
                      color: '#FFFFFF',
                      fontSize: 11,
                      fontWeight: 600,
                      padding: '3px 9px',
                      borderRadius: 10,
                    }}
                  >
                    {especeSelectionnee.categorie}
                  </span>
                </div>

                <div
                  style={{
                    color: '#A5D6A7',
                    fontSize: 14,
                    fontStyle: 'italic',
                    margin: '2px 0 10px',
                  }}
                >
                  {especeSelectionnee.latin}
                </div>

                {especeSelectionnee.caracteristiques?.resume && (
                  <p style={{ color: '#E0E0E0', fontSize: 14, lineHeight: 1.45 }}>
                    {especeSelectionnee.caracteristiques.resume}
                  </p>
                )}

                {onOpenOnMap && REGLES_IQH[especeSelectionnee.id] && (
                  <button
                    className="btn-primary"
                    style={{ marginTop: 12 }}
                    onClick={() => {
                      const id = especeSelectionnee.id;
                      setEspeceSelectionnee(null);
                      onOpenOnMap(id);
                    }}
                  >
                    🗺️ Voir le filtre IQH sur la carte
                  </button>
                )}
              </div>

              {especeSelectionnee.taxonomie && (
                <div className="card-dark">
                  <div className="section-title" style={{ marginTop: 0 }}>
                    Taxonomie
                  </div>
                  <div className="info-row">
                    <span className="muted">Classe</span>
                    <span>{especeSelectionnee.taxonomie.classe}</span>
                  </div>
                  <div className="info-row">
                    <span className="muted">Ordre</span>
                    <span>{especeSelectionnee.taxonomie.ordre}</span>
                  </div>
                  <div className="info-row">
                    <span className="muted">Famille</span>
                    <span>{especeSelectionnee.taxonomie.famille}</span>
                  </div>
                </div>
              )}

              {especeSelectionnee.caracteristiques && (
                <div className="card-dark">
                  <div className="section-title" style={{ marginTop: 0 }}>
                    Caractéristiques
                  </div>
                  <div className="info-row">
                    <span className="muted">Taille</span>
                    <span>{especeSelectionnee.caracteristiques.taille}</span>
                  </div>
                  <div className="info-row">
                    <span className="muted">Poids</span>
                    <span>{especeSelectionnee.caracteristiques.poids}</span>
                  </div>
                  <div className="info-row">
                    <span className="muted">Longévité</span>
                    <span>{especeSelectionnee.caracteristiques.longevite}</span>
                  </div>
                </div>
              )}

              <div className="card-dark">
                <div className="section-title" style={{ marginTop: 0 }}>
                  Habitat et écologie
                </div>

                {especeSelectionnee.habitats_tags?.length > 0 && (
                  <div className="tag-row" style={{ marginBottom: 10 }}>
                    {especeSelectionnee.habitats_tags.map((tag) => (
                      <span
                        key={tag}
                        className="tag-pill"
                        style={{
                          padding: '4px 10px',
                          border: '1px solid #3C3C3C',
                          color: '#E0E0E0',
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {especeSelectionnee.habitat && (
                  <div style={{ marginBottom: 10 }}>
                    <div
                      style={{
                        color: '#A5D6A7',
                        fontSize: 12,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        marginBottom: 3,
                      }}
                    >
                      Habitat préférentiel
                    </div>
                    <p style={{ color: '#DDDDDD', fontSize: 13.5, lineHeight: 1.45 }}>
                      {especeSelectionnee.habitat}
                    </p>
                  </div>
                )}

                {especeSelectionnee.alimentation && (
                  <div style={{ marginBottom: 10 }}>
                    <div
                      style={{
                        color: '#A5D6A7',
                        fontSize: 12,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        marginBottom: 3,
                      }}
                    >
                      Alimentation
                    </div>
                    <p style={{ color: '#DDDDDD', fontSize: 13.5, lineHeight: 1.45 }}>
                      {especeSelectionnee.alimentation}
                    </p>
                  </div>
                )}

                {especeSelectionnee.abri && (
                  <div style={{ marginBottom: 10 }}>
                    <div
                      style={{
                        color: '#A5D6A7',
                        fontSize: 12,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        marginBottom: 3,
                      }}
                    >
                      Abri et couvert
                    </div>
                    <p style={{ color: '#DDDDDD', fontSize: 13.5, lineHeight: 1.45 }}>
                      {especeSelectionnee.abri}
                    </p>
                  </div>
                )}

                {especeSelectionnee.indices && (
                  <div>
                    <div
                      style={{
                        color: '#A5D6A7',
                        fontSize: 12,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        marginBottom: 3,
                      }}
                    >
                      Indices de présence sur le terrain
                    </div>
                    <p style={{ color: '#DDDDDD', fontSize: 13.5, lineHeight: 1.45 }}>
                      {especeSelectionnee.indices}
                    </p>
                  </div>
                )}
              </div>

              {especeSelectionnee.reproduction && (
                <div className="card-dark">
                  <div className="section-title" style={{ marginTop: 0 }}>
                    Reproduction
                  </div>
                  <div
                    style={{
                      color: '#FFCA28',
                      fontSize: 14,
                      fontWeight: 700,
                      marginBottom: 6,
                    }}
                  >
                    {especeSelectionnee.reproduction.periode}
                  </div>
                  <p style={{ color: '#DDDDDD', fontSize: 13.5, lineHeight: 1.45 }}>
                    {especeSelectionnee.reproduction.details}
                  </p>
                </div>
              )}

              {especeSelectionnee.iqh && (
                <div
                  className="card-dark"
                  style={{
                    backgroundColor: 'rgba(46, 125, 50, 0.14)',
                    borderColor: couleurModal,
                  }}
                >
                  <div className="section-title" style={{ marginTop: 0 }}>
                    Pourquoi les critères IQH sont pertinents
                  </div>
                  <p style={{ color: '#DDDDDD', fontSize: 13.5, lineHeight: 1.45 }}>
                    {especeSelectionnee.iqh.pertinence}
                  </p>

                  {especeSelectionnee.iqh.criteres_cles?.length > 0 && (
                    <div style={{ marginTop: 10 }}>
                      {especeSelectionnee.iqh.criteres_cles.map((c, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: 'flex',
                            gap: 8,
                            marginBottom: 6,
                            fontSize: 13,
                            color: '#EEEEEE',
                            lineHeight: 1.45,
                          }}
                        >
                          <span style={{ color: couleurModal, fontWeight: 800 }}>
                            •
                          </span>
                          <span>{c}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}