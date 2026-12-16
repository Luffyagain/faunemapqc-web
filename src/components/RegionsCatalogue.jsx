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

export default function RegionsCatalogue({
  activeRegionId = 'mauricie',
  onActivateRegion,
  onSelectRegionCenter,
}) {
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

  const handleOpenRegion = (region) => {
    if (onActivateRegion) {
      onActivateRegion(region);
      return;
    }
    if (onSelectRegionCenter && Array.isArray(region.center)) {
      onSelectRegionCenter({
        lon: region.center[0],
        lat: region.center[1],
        zoom: Math.max(Number(region.zoom) || 10.5, 10.5),
        nom: region.nom,
      });
    }
  };

  return (
    <section style={styles.section}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Régions écoforestières du Québec</h2>
          <p style={styles.subtitle}>
            Sur Web / iOS, touche une région pour afficher ses peuplements MRNF
            directement sur la carte. Sur Android, les packs .mbtiles se
            téléchargent pour un usage 100 % hors-ligne.
          </p>
        </div>

        <div style={styles.statsRow}>
          <span style={styles.statPill}>
            🗺️ {regions.length} régions disponibles
          </span>
          <span style={styles.statPill}>
            💾 Packs Android : ~{totalDownloadMo} Mo
          </span>
        </div>
      </div>

      <div style={styles.grid}>
        {regions.map((region) => {
          const isActive = region.id === activeRegionId;
          const safeUrl = isSafeReleaseUrl(region.url) ? region.url : null;

          return (
            <article
              key={region.id}
              style={{
                ...styles.card,
                ...(isActive ? styles.cardActive : {}),
              }}
            >
              <div style={styles.cardTop}>
                <h3 style={styles.regionName}>{region.nom}</h3>
                <span
                  style={{
                    ...styles.badge,
                    ...(isActive
                      ? styles.badgeActive
                      : region.embedded
                      ? styles.badgeEmbedded
                      : styles.badgePack),
                  }}
                >
                  {isActive
                    ? '✓ Active'
                    : region.embedded
                    ? 'Par défaut'
                    : `~${region.tailleMo} Mo`}
                </span>
              </div>

              {region.secteur ? (
                <p style={styles.secteur}>{region.secteur}</p>
              ) : null}

              <div style={styles.metaRow}>
                <span>Version {region.version || 1}</span>
                <span>{region.embedded ? 'Serveur local' : 'Tuiles PMTiles R2'}</span>
              </div>

              <div style={styles.actions}>
                <button
                  type="button"
                  style={{
                    ...styles.openBtn,
                    ...(isActive ? styles.openBtnActive : {}),
                  }}
                  onClick={() => handleOpenRegion(region)}
                >
                  {isActive ? '🗺️ Voir la carte' : '🗺️ Afficher sur la carte'}
                </button>

                {!region.embedded && safeUrl ? (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={styles.downloadLink}
                    title="Télécharger le pack hors-ligne Android (.mbtiles)"
                  >
                    ⬇️ .mbtiles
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
    padding: '20px 14px',
    borderRadius: '14px',
    border: '1px solid #2A2A2A',
    maxWidth: '1120px',
    margin: '14px auto',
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
    fontSize: '1.3rem',
    color: '#FFFFFF',
  },
  subtitle: {
    margin: '6px 0 0',
    fontSize: '0.88rem',
    color: '#BDBDBD',
    lineHeight: 1.45,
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
    fontSize: '0.8rem',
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
  cardActive: {
    borderColor: '#66BB6A',
    backgroundColor: '#19261C',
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
    fontSize: '0.74rem',
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  badgeActive: {
    backgroundColor: 'rgba(46, 125, 50, 0.35)',
    border: '1px solid #81C784',
    color: '#E8F5E9',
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
  openBtn: {
    flex: 1,
    backgroundColor: '#2E7D32',
    border: '1px solid #66BB6A',
    color: '#FFFFFF',
    borderRadius: '8px',
    padding: '9px 10px',
    fontSize: '0.82rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
  openBtnActive: {
    backgroundColor: '#1B5E20',
    borderColor: '#A5D6A7',
  },
  downloadLink: {
    textAlign: 'center',
    textDecoration: 'none',
    backgroundColor: '#262626',
    border: '1px solid #444444',
    color: '#E0E0E0',
    borderRadius: '8px',
    padding: '9px 10px',
    fontSize: '0.78rem',
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
};