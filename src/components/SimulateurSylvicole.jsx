import React, { useState } from 'react';
import simulations from '../data/simulations_sylvicoles.json';

const STATUT_STYLES = {
  gagnant: { label: 'Gagnant', bg: '#14532d', color: '#86efac', icon: '▲' },
  neutre: { label: 'Neutre', bg: '#374151', color: '#d1d5db', icon: '●' },
  perdant: { label: 'Perdant', bg: '#7f1d1d', color: '#fca5a5', icon: '▼' },
};

const HORIZONS = ['10', '30', '50'];

export default function SimulateurSylvicole() {
  const [peuplementId, setPeuplementId] = useState(simulations[0]?.id || '');
  const [traitementId, setTraitementId] = useState('cprs');
  const [horizon, setHorizon] = useState('10');

  const peuplement =
    simulations.find((p) => p.id === peuplementId) || simulations[0];
  const traitementsObj = peuplement?.traitements || {};
  const traitement = traitementsObj[traitementId] || Object.values(traitementsObj)[0];
  const etat = traitement?.horizons?.[horizon];

  if (!peuplement || !etat) {
    return (
      <div style={{ padding: 20, color: '#e5e7eb' }}>
        Aucune donnée de simulation trouvée. Lancez le script Nemotron.
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: 820,
        margin: '0 auto',
        padding: '16px',
        color: '#f3f4f6',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <h2 style={{ margin: '0 0 6px', fontSize: '1.35rem', color: '#86efac' }}>
        🌲 Simulateur d'impact sylvicole
      </h2>
      <p style={{ margin: '0 0 18px', fontSize: '0.9rem', color: '#9ca3af' }}>
        Projections écologiques et fauniques (10, 30 et 50 ans) basées sur les
        guides sylvicoles du Québec.
      </p>

      {/* Sélecteurs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 12,
          marginBottom: 18,
        }}
      >
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: '0.85rem', color: '#d1d5db' }}>
            Type de peuplement
          </span>
          <select
            value={peuplementId}
            onChange={(e) => setPeuplementId(e.target.value)}
            style={{
              padding: '10px',
              borderRadius: 8,
              background: '#1f2937',
              color: '#f9fafb',
              border: '1px solid #374151',
            }}
          >
            {simulations.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nom}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: '0.85rem', color: '#d1d5db' }}>
            Traitement sylvicole
          </span>
          <select
            value={traitementId}
            onChange={(e) => setTraitementId(e.target.value)}
            style={{
              padding: '10px',
              borderRadius: 8,
              background: '#1f2937',
              color: '#f9fafb',
              border: '1px solid #374151',
            }}
          >
            {Object.entries(traitementsObj).map(([id, t]) => (
              <option key={id} value={id}>
                {t.nom}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Sélecteur d'horizon temporel */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
        {HORIZONS.map((an) => {
          const actif = horizon === an;
          return (
            <button
              key={an}
              onClick={() => setHorizon(an)}
              style={{
                flex: 1,
                padding: '10px 12px',
                borderRadius: 8,
                border: actif ? '1px solid #4ade80' : '1px solid #374151',
                background: actif ? '#14532d' : '#1f2937',
                color: actif ? '#dcfce7' : '#d1d5db',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              +{an} ans
            </button>
          );
        })}
      </div>

      {/* État du peuplement */}
      <div
        style={{
          background: '#111827',
          border: '1px solid #374151',
          borderRadius: 12,
          padding: 16,
          marginBottom: 18,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 10,
            fontSize: '0.85rem',
          }}
        >
          <span
            style={{
              background: '#1f2937',
              padding: '4px 10px',
              borderRadius: 6,
              color: '#93c5fd',
            }}
          >
            🌿 Couvert : {etat.couvert}
          </span>
          <span
            style={{
              background: '#1f2937',
              padding: '4px 10px',
              borderRadius: 6,
              color: '#fcd34d',
            }}
          >
            📏 Hauteur : {etat.hauteur}
          </span>
        </div>
        <p style={{ margin: 0, lineHeight: 1.5, color: '#e5e7eb' }}>
          {etat.structure}
        </p>
      </div>

      {/* Gagnants et perdants faune */}
      <h3 style={{ margin: '0 0 10px', fontSize: '1rem', color: '#d1d5db' }}>
        Impact sur la faune à +{horizon} ans
      </h3>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 12,
        }}
      >
        {(etat.faune || []).map((item) => {
          const style = STATUT_STYLES[item.statut] || STATUT_STYLES.neutre;
          return (
            <div
              key={item.espece}
              style={{
                background: '#1f2937',
                border: '1px solid #374151',
                borderRadius: 10,
                padding: 14,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <strong style={{ fontSize: '0.98rem' }}>{item.espece}</strong>
                <span
                  style={{
                    background: style.bg,
                    color: style.color,
                    padding: '3px 8px',
                    borderRadius: 999,
                    fontSize: '0.75rem',
                    fontWeight: 700,
                  }}
                >
                  {style.icon} {style.label}
                </span>
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.88rem',
                  lineHeight: 1.45,
                  color: '#d1d5db',
                }}
              >
                {item.raison}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}