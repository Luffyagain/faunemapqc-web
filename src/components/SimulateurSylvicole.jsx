import { useEffect, useState } from 'react';
import simulations from '../data/simulations_sylvicoles.json';

const STATUT_STYLES = {
  gagnant: { label: 'Gagnant', bg: '#14532d', color: '#86efac', icon: '▲' },
  neutre: { label: 'Neutre', bg: '#374151', color: '#d1d5db', icon: '●' },
  perdant: { label: 'Perdant', bg: '#7f1d1d', color: '#fca5a5', icon: '▼' },
};

const HORIZONS = ['10', '30', '50'];

// Associe automatiquement un code écoforestier québécois (MRNF) à un peuplement du simulateur
function detecterPeuplementId(polygonContext) {
  if (!polygonContext) return null;

  const ess = String(polygonContext.essences || '').trim().toUpperCase();
  const texte = `${ess} ${polygonContext.label || ''}`.toUpperCase();

  // 1. Sapinière (prioritaire si sapin présent en essence dominante ou mixte SB/BB)
  if (
    ess.startsWith('SB') ||
    ess.startsWith('SA') ||
    /\b(SAB|SAP|SB|SBB|SBF)\b/.test(texte) ||
    texte.includes('SAPIN')
  ) {
    return 'sapiniere-bouleau-blanc';
  }

  // 2. Érablière / Bouleau jaune
  if (
    ess.startsWith('ER') ||
    ess.startsWith('ES') ||
    ess.startsWith('BJ') ||
    /\b(ERS|BOJ|ERR|HEG|ER|BJ)\b/.test(texte) ||
    texte.includes('ÉRABL') ||
    texte.includes('ERABL') ||
    texte.includes('BOULEAU JAUNE')
  ) {
    return 'erabliere-bouleau-jaune';
  }

  // 3. Pessière noire / Épinette / Pin gris
  if (
    ess.startsWith('EP') ||
    ess.startsWith('EN') ||
    ess.startsWith('PG') ||
    /\b(EPN|PEN|PIG|EPB|EPR|EN|PG)\b/.test(texte) ||
    texte.includes('PESSI') ||
    texte.includes('ÉPINETTE') ||
    texte.includes('EPINETTE')
  ) {
    return 'pessiere-noire-mousses';
  }

  // 4. Bétulaie blanche / Tremblaie
  if (
    ess.startsWith('BB') ||
    ess.startsWith('BO') ||
    ess.startsWith('PE') ||
    ess.startsWith('PT') ||
    /\b(BOP|PET|PEB|PEU|BB|PT|FI)\b/.test(texte) ||
    texte.includes('BÉTUL') ||
    texte.includes('BETUL') ||
    texte.includes('TREMBL') ||
    texte.includes('PEUPLIER')
  ) {
    return 'betulaie-blanche';
  }

  return 'sapiniere-bouleau-blanc';
}

export default function SimulateurSylvicole({
  polygonContext = null,
  onClearPolygon,
  onBackToMap,
}) {
  const [peuplementId, setPeuplementId] = useState(simulations[0]?.id || '');
  const [traitementId, setTraitementId] = useState('cprs');
  const [horizon, setHorizon] = useState('10');

  // Sélectionne automatiquement le peuplement quand l'utilisateur vient d'un polygone de la carte
  useEffect(() => {
    if (!polygonContext) return;
    const detecte = detecterPeuplementId(polygonContext);
    if (detecte && simulations.some((p) => p.id === detecte)) {
      setPeuplementId(detecte);
    }
  }, [polygonContext]);

  const peuplement =
    simulations.find((p) => p.id === peuplementId) || simulations[0];
  const traitementsObj = peuplement?.traitements || {};
  const traitement =
    traitementsObj[traitementId] || Object.values(traitementsObj)[0];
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
        height: '100%',
        width: '100%',
        overflowY: 'auto',
        WebkitOverflowScrolling: 'touch',
        touchAction: 'pan-y',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          maxWidth: 820,
          margin: '0 auto',
          padding: '16px 16px 120px',
          color: '#f3f4f6',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <h2 style={{ margin: '0 0 6px', fontSize: '1.35rem', color: '#86efac' }}>
          🌲 Simulateur d&apos;impact sylvicole
        </h2>
        <p style={{ margin: '0 0 16px', fontSize: '0.9rem', color: '#9ca3af' }}>
          Projections écologiques et fauniques (10, 30 et 50 ans) basées sur les
          guides sylvicoles du Québec.
        </p>

        {/* Bandeau affiché lorsqu'un polygone de la carte a été sélectionné */}
        {polygonContext && (
          <div
            style={{
              background: '#052e16',
              border: '1px solid #22c55e',
              borderRadius: 10,
              padding: '12px 14px',
              marginBottom: 16,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: '0.78rem',
                  color: '#86efac',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                }}
              >
                Polygone sélectionné sur la carte
                {polygonContext.territoire ? ` • ${polygonContext.territoire}` : ''}
              </div>
              <div style={{ fontSize: '0.95rem', color: '#f0fdf4', marginTop: 2 }}>
                <strong>{polygonContext.code || 'Peuplement'}</strong>
                {polygonContext.label ? ` — ${polygonContext.label}` : ''}
                {polygonContext.age ? ` • Âge : ${polygonContext.age}` : ''}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              {onBackToMap && (
                <button
                  type="button"
                  onClick={onBackToMap}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 6,
                    border: '1px solid #4ade80',
                    background: '#14532d',
                    color: '#dcfce7',
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                  }}
                >
                  🗺️ Carte
                </button>
              )}
              {onClearPolygon && (
                <button
                  type="button"
                  onClick={onClearPolygon}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 6,
                    border: '1px solid #374151',
                    background: '#1f2937',
                    color: '#d1d5db',
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}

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
                fontSize: '0.95rem',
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
                fontSize: '0.95rem',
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
                type="button"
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
              gap: 10,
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
                    gap: 8,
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
                      whiteSpace: 'nowrap',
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
    </div>
  );
}