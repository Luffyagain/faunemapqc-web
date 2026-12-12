import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getMarkers,
  getTracks,
  saveMarkers,
  saveTracks,
} from '../data/storage';
import {
  formatDateCourte,
  formatDistance,
  formatDMSPair,
  getMarkerVisual,
  getSpeciesMeta,
  longueurTrace,
  MARKER_TYPES,
} from '../data/markers_config';
import { deleteLocalPhoto } from '../data/photo_storage';

const TYPE_FILTERS = [
  { id: 'all', label: 'Tous', icon: '📌' },
  ...Object.values(MARKER_TYPES).map((t) => ({
    id: t.id,
    label: t.shortLabel,
    icon: t.icon,
  })),
];

export default function MarkersScreen({ onFocusOnMap, onDataChanged }) {
  const [activeTab, setActiveTab] = useState('markers');
  const [typeFilter, setTypeFilter] = useState('all');
  const [markers, setMarkers] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fullPhotoUri, setFullPhotoUri] = useState(null);

  const chargerDonnees = useCallback(async () => {
    setLoading(true);
    try {
      const [savedMarkers, savedTracks] = await Promise.all([
        getMarkers(),
        getTracks(),
      ]);
      setMarkers(Array.isArray(savedMarkers) ? savedMarkers : []);
      setTracks(Array.isArray(savedTracks) ? savedTracks : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    chargerDonnees();
  }, [chargerDonnees]);

  const filteredMarkers = useMemo(() => {
    if (typeFilter === 'all') return markers;
    return markers.filter((m) => (m.type || 'observation') === typeFilter);
  }, [markers, typeFilter]);

  const handleFocusMarker = (marker) => {
    if (!onFocusOnMap) return;
    onFocusOnMap({
      lon: marker.lon,
      lat: marker.lat,
      zoom: 15,
      markerId: marker.id,
    });
  };

  const handleDeleteMarker = async (marker) => {
    if (!window.confirm(`Supprimer le marqueur « ${marker.titre} » ?`)) return;
    if (marker.photoUri) await deleteLocalPhoto(marker.photoUri);
    const next = markers.filter((m) => m.id !== marker.id);
    setMarkers(next);
    await saveMarkers(next);
    if (onDataChanged) onDataChanged();
  };

  const handleFocusTrack = (track) => {
    if (!onFocusOnMap) return;
    const firstPt = Array.isArray(track.coordinates)
      ? track.coordinates[0]
      : null;
    if (!Array.isArray(firstPt) || firstPt.length < 2) {
      window.alert('Ce tracé ne contient pas de point GPS.');
      return;
    }
    onFocusOnMap({ lon: firstPt[0], lat: firstPt[1], zoom: 14 });
  };

  const handleDeleteTrack = async (track) => {
    if (!window.confirm(`Supprimer le tracé GPS « ${track.nom} » ?`)) return;
    const next = tracks.filter((t) => t.id !== track.id);
    setTracks(next);
    await saveTracks(next);
    if (onDataChanged) onDataChanged();
  };

  return (
    <div className="screen-column">
      {/* Onglets Marqueurs / Tracés */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          padding: 10,
          background: '#181818',
          borderBottom: '1px solid #2A2A2A',
        }}
      >
        <button
          className={`pill-chip ${activeTab === 'markers' ? 'active' : ''}`}
          style={{ flex: 1, borderRadius: 10, padding: '9px 10px' }}
          onClick={() => setActiveTab('markers')}
        >
          📍 Marqueurs ({markers.length})
        </button>
        <button
          className={`pill-chip ${activeTab === 'tracks' ? 'active' : ''}`}
          style={{ flex: 1, borderRadius: 10, padding: '9px 10px' }}
          onClick={() => setActiveTab('tracks')}
        >
          🥾 Tracés GPS ({tracks.length})
        </button>
      </div>

      {activeTab === 'markers' ? (
        <div className="screen-scroll">
          <div className="tag-row" style={{ marginBottom: 12 }}>
            {TYPE_FILTERS.map((f) => (
              <button
                key={f.id}
                className={`pill-chip ${typeFilter === f.id ? 'active' : ''}`}
                style={{ padding: '6px 10px', fontSize: 12 }}
                onClick={() => setTypeFilter(f.id)}
              >
                {f.icon} {f.label}
              </button>
            ))}
          </div>

          {filteredMarkers.length === 0 ? (
            <div className="card-dark" style={{ textAlign: 'center', padding: 20 }}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>
                {loading ? 'Chargement...' : 'Aucun marqueur enregistré'}
              </div>
              <p className="muted">
                Ouvre « ⚡ Actions » sur la carte pour ajouter une observation,
                une caméra ou un spot.
              </p>
            </div>
          ) : (
            filteredMarkers.map((item) => {
              const visuel = getMarkerVisual(item);
              const sp = item.speciesId ? getSpeciesMeta(item.speciesId) : null;
              return (
                <div key={item.id} className="card-dark">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: '50%',
                        backgroundColor: visuel.color,
                        border: '1.5px solid #FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 17,
                        flexShrink: 0,
                      }}
                    >
                      {visuel.icon}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 15.5, fontWeight: 700 }}>
                        {item.titre}
                      </div>
                      <div
                        style={{
                          color: '#A5D6A7',
                          fontSize: 12,
                          fontWeight: 600,
                          marginTop: 2,
                        }}
                      >
                        {visuel.badgeLabel}
                        {sp ? ` • ${sp.label}` : ''}
                        {item.indice ? ` • ${item.indice}` : ''}
                        {item.orientation
                          ? ` • Orient. ${item.orientation}`
                          : ''}
                      </div>
                    </div>
                    <span style={{ color: '#8E8E8E', fontSize: 11.5 }}>
                      {formatDateCourte(item.createdAt)}
                    </span>
                  </div>

                  {item.photoUri && (
                    <div
                      style={{
                        marginTop: 10,
                        borderRadius: 10,
                        overflow: 'hidden',
                        border: '1px solid #343434',
                        position: 'relative',
                        cursor: 'pointer',
                      }}
                      onClick={() => setFullPhotoUri(item.photoUri)}
                    >
                      <img
                        src={item.photoUri}
                        alt={item.titre}
                        style={{
                          width: '100%',
                          height: 140,
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          right: 8,
                          bottom: 8,
                          background: 'rgba(18,18,18,0.84)',
                          padding: '4px 9px',
                          borderRadius: 6,
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        🔍 Plein écran
                      </span>
                    </div>
                  )}

                  {item.note && (
                    <p
                      style={{
                        color: '#E0E0E0',
                        fontSize: 13,
                        lineHeight: 1.45,
                        marginTop: 8,
                      }}
                    >
                      {item.note}
                    </p>
                  )}

                  <div
                    style={{
                      color: '#9E9E9E',
                      fontSize: 11.5,
                      marginTop: 8,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    📍 {formatDMSPair(item.lat, item.lon)}
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 11 }}>
                    <button
                      className="btn-primary"
                      style={{ flex: 1, padding: '9px 10px', fontSize: 12.5 }}
                      onClick={() => handleFocusMarker(item)}
                    >
                      🗺️ Voir sur la carte
                    </button>
                    <button
                      className="btn-danger"
                      onClick={() => handleDeleteMarker(item)}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="screen-scroll">
          {tracks.length === 0 ? (
            <div className="card-dark" style={{ textAlign: 'center', padding: 20 }}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>
                {loading ? 'Chargement...' : 'Aucun tracé GPS enregistré'}
              </div>
              <p className="muted">
                Démarre un tracé depuis la carte pour enregistrer ton parcours.
              </p>
            </div>
          ) : (
            tracks.map((item) => {
              const ptsCount = Array.isArray(item.coordinates)
                ? item.coordinates.length
                : 0;
              const distM =
                typeof item.distanceM === 'number'
                  ? item.distanceM
                  : longueurTrace(item.coordinates || []);

              return (
                <div key={item.id} className="card-dark">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: '50%',
                        backgroundColor: '#00838F',
                        border: '1.5px solid #FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 17,
                      }}
                    >
                      🥾
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 15.5, fontWeight: 700 }}>
                        {item.nom || 'Tracé GPS'}
                      </div>
                      <div
                        style={{
                          color: '#A5D6A7',
                          fontSize: 12,
                          fontWeight: 600,
                          marginTop: 2,
                        }}
                      >
                        {formatDistance(distM)} • {ptsCount} point
                        {ptsCount > 1 ? 's' : ''}
                      </div>
                    </div>
                    <span style={{ color: '#8E8E8E', fontSize: 11.5 }}>
                      {formatDateCourte(item.createdAt)}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 11 }}>
                    <button
                      className="btn-primary"
                      style={{ flex: 1, padding: '9px 10px', fontSize: 12.5 }}
                      onClick={() => handleFocusTrack(item)}
                    >
                      🗺️ Voir sur la carte
                    </button>
                    <button
                      className="btn-danger"
                      onClick={() => handleDeleteTrack(item)}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {fullPhotoUri && (
        <div
          className="full-photo-backdrop"
          onClick={() => setFullPhotoUri(null)}
        >
          <button
            className="full-photo-close"
            onClick={() => setFullPhotoUri(null)}
          >
            ✕ Fermer
          </button>
          <img
            src={fullPhotoUri}
            alt="Observation"
            className="full-photo-img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}