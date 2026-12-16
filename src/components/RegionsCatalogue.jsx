import React, { useMemo } from 'react';
import regionsData from '../data/regions.json';

const ALLOWED_PREFIX =
  'https://github.com/Luffyagain/faunemapqc-web/releases/download/';

function isSafeReleaseUrl(url) {
  return (
    typeof url === 'string' &&
    url.startsWith(ALLOWED_PREFIX) &&
    url.endsWith('.mbtiles') &&
    !url.includes('..')
  );
}

export default function RegionsCatalogue({ onSelectRegionCenter }) {
  const regions = useMemo(() => {
    if (!Array.isArray(regionsData)) return [];
    return regionsData.filter(
      (r) => r && typeof r.id === 'string' && typeof r.nom === 'string'
    );
  }, []);

  const totalDownloadMo = useMemo(
    () =>
      regions.reduce(
        (sum, r) => sum + (r.embedded ? 0 : Number(r.tailleMo) || 0),
        0
      ),
    [regions]
  );

  return (
    <section style={styles.section}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Régions écoforestières hors-ligne</h2>
          <p style={styles.subtitle}>
            Cartes MRNF optimisées pour l&apos;application Android FauneMapQC
            (100 % hors-ligne une fois téléchargées en Wi-Fi).
          </p>
        </div>

        <div style={styles.statsRow}>
          <span style={styles.statPill}>
            🗺️ {regions.length} régions disponibles
          </span>
          <span style={styles.statPill}>
            💾 Total packs : ~{totalDownloadMo} Mo
          </span>
        </div>
      </div>

      <div style={styles.grid}>
        {regions.map((region) => {
          const safeUrl = isSafeReleaseUrl(region.url) ? region.url : null;

          return (
            <article
              key={region.id}
              style={{
                ...styles.card,
                ...(region.embedded ? styles.cardEmbedded : {}),
              }}
            >
              <div style={styles.cardTop}>
                <h3 style={styles.regionName}>{region.nom}</h3>
                <span
                  style={{
                    ...styles.badge,
                    ...(region.embedded
                      ? styles.badgeEmbedded
                      : styles.badgePack),
                  }}
                >
                  {region.embedded
                    ? 'Intégrée APK'
                    : `~${region.tailleMo} Mo`}
                </span>
              </div>

              {region.secteur ? (
                <p style={styles.secteur}>{region.secteur}</p>
              ) : null}

              <div style={styles.metaRow}>
                <span>Version {region.version || 1}</span>
                {region.sha256 ? (
                  <span title={region.sha256}>
                    SHA-256 : {region.sha256.slice(0, 8)}…
                  </span>
                ) : (
                  <span>Incluse par défaut</span>
                )}
              </div>

              <div style={styles.actions}>
                {onSelectRegionCenter && Array.isArray(region.center) ? (
                  <button
                    type="button"
                    style={styles.centerBtn}
                    onClick={() =>
                      onSelectRegionCenter({
                        lon: region.center[0],
                        lat: region.center[1],
                        zoom: region.zoom || 10.5,
                        nom: region.nom,
                      })
                    }
                  >
                    📍 Voir le secteur
                  </button>
                ) : null}

                {region.embedded ? (
                  <span style={styles.embeddedNote}>
                    ✓ Déjà incluse dans l&apos;appli
                  </span>
                ) : safeUrl ? (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={styles.downloadLink}
                  >
                    ⬇️ Pack .mbtiles
                  </a>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

const styles = {
  section: {
    backgroundColor: '#121212',
    color: '#F0F0F0',
    padding: '24px 16px',
    borderRadius: '14px',
    border: '1px solid #2A2A2A',
    maxWidth: '1120px',
    margin: '20px auto',
  },
  header: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
    marginBottom: '18px',
    paddingBottom: '14px',
    borderBottom: '1px solid #2A2A2A',
  },
  title: {
    margin: 0,
    fontSize: '1.35rem',
    color: '#FFFFFF',
  },
  subtitle: {
    margin: '6px 0 0',
    fontSize: '0.9rem',
    color: '#BDBDBD',
  },
  statsRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  statPill: {
    backgroundColor: '#1E2A20',
    border: '1px solid #2E7D32',
    color: '#C8E6C9',
    padding: '6px 12px',
    borderRadius: '999px',
    fontSize: '0.82rem',
    fontWeight: 700,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '12px',
  },
  card: {
    backgroundColor: '#1E1E1E',
    border: '1px solid #303030',
    borderRadius: '12px',
    padding: '14px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: '10px',
  },
  cardEmbedded: {
    borderColor: '#66BB6A',
    backgroundColor: '#19231B',
  },
  cardTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '8px',
  },
  regionName: {
    margin: 0,
    fontSize: '1rem',
    color: '#FFFFFF',
  },
  badge: {
    padding: '3px 8px',
    borderRadius: '8px',
    fontSize: '0.75rem',
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  badgeEmbedded: {
    backgroundColor: 'rgba(255, 167, 38, 0.18)',
    border: '1px solid #FFA726',
    color: '#FFCC80',
  },
  badgePack: {
    backgroundColor: '#263238',
    border: '1px solid #546E7A',
    color: '#E0F7FA',
  },
  secteur: {
    margin: 0,
    fontSize: '0.84rem',
    color: '#A5D6A7',
    lineHeight: 1.4,
  },
  metaRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.76rem',
    color: '#9E9E9E',
  },
  actions: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    marginTop: '4px',
  },
  centerBtn: {
    flex: 1,
    backgroundColor: '#262626',
    border: '1px solid #444444',
    color: '#FFFFFF',
    borderRadius: '8px',
    padding: '8px 10px',
    fontSize: '0.82rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
  downloadLink: {
    flex: 1,
    textAlign: 'center',
    textDecoration: 'none',
    backgroundColor: '#2E7D32',
    border: '1px solid #66BB6A',
    color: '#FFFFFF',
    borderRadius: '8px',
    padding: '8px 10px',
    fontSize: '0.82rem',
    fontWeight: 700,
  },
  embeddedNote: {
    fontSize: '0.8rem',
    color: '#81C784',
    fontWeight: 700,
  },
};