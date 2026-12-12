import { useCallback, useEffect, useState } from 'react';
import { getMarkers, getTerritories, saveTerritories } from '../data/storage';
import {
  countMarkersInTerritory,
  deleteTerritoryOfflinePack,
  downloadTerritoryOffline,
  getLocalStorageStats,
  getZoomForSizeKm,
} from '../data/territories_utils';
import { formatDateCourte, formatDMSPair } from '../data/markers_config';

export default function TerritoriesScreen({
  activeTerritoryId,
  onStartAddTerritory,
  onOpenTerritoryOnMap,
  onDataChanged,
}) {
  const [territories, setTerritories] = useState([]);
  const [markers, setMarkers] = useState([]);
  const [storageStats, setStorageStats] = useState({
    jsonKB: 0,
    offlineMB: 0,
    usedMB: 0,
    quotaMB: 5,
    percent: 0,
    packsCount: 0,
    offlineSupported: false,
  });

  const [storageModalVisible, setStorageModalVisible] = useState(false);
  const [editingZone, setEditingZone] = useState(null);
  const [editNom, setEditNom] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const chargerDonnees = useCallback(async () => {
    const [zones, mks, stats] = await Promise.all([
      getTerritories(),
      getMarkers(),
      getLocalStorageStats(),
    ]);
    setTerritories(zones);
    setMarkers(mks);
    setStorageStats(stats);
  }, []);

  useEffect(() => {
    chargerDonnees();
  }, [chargerDonnees]);

  const ouvrirEdition = (zone) => {
    setEditingZone(zone);
    setEditNom(zone.nom || '');
    setEditDesc(zone.description || '');
  };

  const sauvegarderEdition = async () => {
    if (!editingZone) return;
    const cleanNom = editNom.trim() || editingZone.nom;
    const next = territories.map((z) =>
      z.id === editingZone.id
        ? { ...z, nom: cleanNom, description: editDesc.trim() }
        : z
    );
    setTerritories(next);
    await saveTerritories(next);
    setEditingZone(null);
    if (onDataChanged) onDataChanged();
  };

  const supprimerTerritoire = async (zone) => {
    if (
      !window.confirm(
        `Supprimer le territoire « ${zone.nom} » ? Tes marqueurs terrain seront conservés.`
      )
    ) {
      return;
    }
    await deleteTerritoryOfflinePack(zone.id);
    const next = territories.filter((z) => z.id !== zone.id);
    setTerritories(next);
    await saveTerritories(next);
    const stats = await getLocalStorageStats();
    setStorageStats(stats);
    if (onDataChanged) onDataChanged();
  };

  const telechargerHorsLigne = async (zone) => {
    try {
      await downloadTerritoryOffline(zone);
    } catch (err) {
      window.alert(
        `${err.message}\n\nTes polygones écoforestiers, tes ZEC et tous tes marqueurs restent consultables depuis cette page.`
      );
    }
  };

  const ouvrirSurCarte = (zone) => {
    if (!onOpenTerritoryOnMap) return;
    const center = zone.center || [-72.78, 47.43];
    onOpenTerritoryOnMap({
      lon: center[0],
      lat: center[1],
      zoom: zone.mode === 'gps_track' ? 13.5 : getZoomForSizeKm(zone.sizeKm),
      territoryId: zone.id,
    });
  };

  return (
    <div className="screen-column">
      <button
        type="button"
        className="storage-bar"
        onClick={() => setStorageModalVisible(true)}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              border: '2.5px solid #3A3A3A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: '50%',
                border: `2px solid ${
                  storageStats.percent > 0 ? '#FFA726' : '#66BB6A'
                }`,
              }}
            />
          </div>
          <div>
            <div style={{ color: '#FFFFFF', fontSize: 14.5, fontWeight: 700 }}>
              Stockage local navigateur
            </div>
            <div style={{ color: '#9E9E9E', fontSize: 11.5, marginTop: 1 }}>
              {storageStats.jsonKB} Ko utilisés • {territories.length} zone
              {territories.length > 1 ? 's' : ''}
            </div>
          </div>
        </div>
        <span style={{ color: '#FFA726', fontSize: 14, fontWeight: 800 }}>
          {storageStats.percent} % ›
        </span>
      </button>

      <div className="screen-scroll">
        <button
          type="button"
          className="add-territory-card"
          onClick={onStartAddTerritory}
        >
          <span
            style={{
              color: '#81C784',
              fontSize: 30,
              fontWeight: 700,
              lineHeight: 1,
            }}
          >
            +
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ color: '#FFFFFF', fontSize: 15.5, fontWeight: 700 }}>
              Créer un territoire
            </div>
            <div style={{ color: '#B0C4B1', fontSize: 12, marginTop: 2 }}>
              Par cadre fixe (2–20 km) ou par tracé GPS réel en marchant
            </div>
          </div>
          <span style={{ color: '#81C784', fontSize: 24, fontWeight: 700 }}>
            ›
          </span>
        </button>

        {territories.length === 0 ? (
          <div style={{ padding: '36px 16px', textAlign: 'center' }}>
            <div
              style={{
                color: '#FFFFFF',
                fontSize: 16,
                fontWeight: 700,
                marginBottom: 6,
              }}
            >
              Aucun territoire sauvegardé
            </div>
            <p style={{ color: '#9E9E9E', fontSize: 13, lineHeight: 1.45 }}>
              Délimite ton secteur de chasse ou d'inventaire (en cadre fixe ou
              en marchant avec ton tracé GPS) pour obtenir son résumé écologique
              complet.
            </p>
          </div>
        ) : (
          territories.map((zone) => {
            const counts = countMarkersInTerritory(zone, markers);
            const estActif = activeTerritoryId === zone.id;
            const summary = zone.ecoSummary || null;

            return (
              <div
                key={zone.id}
                className="card-dark"
                style={
                  estActif
                    ? { borderColor: '#FFA726', backgroundColor: '#23201B' }
                    : undefined
                }
              >
                <div
                  style={{ cursor: 'pointer' }}
                  onClick={() => ouvrirSurCarte(zone)}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: 10,
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 16.5, fontWeight: 800 }}>
                        {zone.mode === 'gps_track' ? '🥾 ' : '📐 '}
                        {zone.nom}
                      </div>
                      {zone.description && (
                        <div
                          style={{
                            color: '#B0B0B0',
                            fontSize: 12.5,
                            marginTop: 3,
                          }}
                        >
                          {zone.description}
                        </div>
                      )}
                    </div>
                    <span
                      style={{
                        backgroundColor: 'rgba(255, 167, 38, 0.16)',
                        border: '1px solid #FFA726',
                        color: '#FFCA28',
                        fontSize: 12,
                        fontWeight: 700,
                        padding: '3px 9px',
                        borderRadius: 10,
                        flexShrink: 0,
                      }}
                    >
                      {zone.areaKm2 < 1 && zone.areaHa
                        ? `${zone.areaHa} ha`
                        : `${zone.areaKm2 || 25} km²`}
                    </span>
                  </div>

                  {/* Résumé écologique du territoire */}
                  {summary &&
                    (summary.essencesPrincipales?.length > 0 ||
                      summary.especesPotentielles?.length > 0) && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: 10,
                          borderRadius: 10,
                          background: '#161B17',
                          border: '1px solid #2A3D2D',
                        }}
                      >
                        {summary.essencesPrincipales?.length > 0 && (
                          <div style={{ fontSize: 12, color: '#D7ECD9', marginBottom: 6 }}>
                            <strong style={{ color: '#81C784' }}>
                              🌲 Essences dominantes :{' '}
                            </strong>
                            {summary.essencesPrincipales.join(' • ')}
                          </div>
                        )}
                        {summary.especesPotentielles?.length > 0 && (
                          <div>
                            <div
                              style={{
                                fontSize: 11.5,
                                color: '#A5D6A7',
                                fontWeight: 700,
                                marginBottom: 4,
                              }}
                            >
                              🦌 Espèces potentielles :
                            </div>
                            <div className="tag-row">
                              {summary.especesPotentielles.map((sp) => (
                                <span
                                  key={sp.id}
                                  className="tag-pill"
                                  style={{
                                    border: `1px solid ${sp.couleur}`,
                                    color: '#FFFFFF',
                                  }}
                                >
                                  {sp.nom} ({sp.niveauLabel})
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                  <div className="tag-row" style={{ marginTop: 10 }}>
                    <span className="tag-pill">🐾 {counts.observations} obs.</span>
                    <span className="tag-pill">📷 {counts.cameras} cam.</span>
                    <span className="tag-pill">
                      🔭 {counts.spots} spot{counts.spots > 1 ? 's' : ''}
                    </span>
                    {counts.recoltes > 0 && (
                      <span className="tag-pill">🎯 {counts.recoltes}</span>
                    )}
                  </div>

                  {zone.center && (
                    <div
                      style={{
                        color: '#A5D6A7',
                        fontSize: 11.5,
                        marginTop: 9,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      📍 Centre : {formatDMSPair(zone.center[1], zone.center[0])}
                    </div>
                  )}

                  <div style={{ color: '#888888', fontSize: 11, marginTop: 4 }}>
                    Créé le {formatDateCourte(zone.createdAt)}
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: 7,
                    marginTop: 12,
                    paddingTop: 10,
                    borderTop: '1px solid #2C2C2C',
                  }}
                >
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ flex: 1, padding: '9px 10px', fontSize: 13 }}
                    onClick={() => ouvrirSurCarte(zone)}
                  >
                    🗺️ Ouvrir
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ flex: 1 }}
                    onClick={() => telechargerHorsLigne(zone)}
                  >
                    ⬇️ Hors-ligne
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => ouvrirEdition(zone)}
                  >
                    ✏️
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => supprimerTerritoire(zone)}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {storageModalVisible && (
        <div
          className="center-modal-backdrop"
          onClick={() => setStorageModalVisible(false)}
        >
          <div
            className="center-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-title">Détails du stockage local</div>
            <div
              style={{
                height: 8,
                borderRadius: 4,
                background: '#2E2E2E',
                overflow: 'hidden',
                marginBottom: 14,
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${Math.max(2, storageStats.percent)}%`,
                  background: '#FFA726',
                }}
              />
            </div>
            <div className="info-row">
              <span className="muted">Données terrain (marqueurs, tracés, zones)</span>
              <strong>{storageStats.jsonKB} Ko</strong>
            </div>
            <div className="info-row">
              <span className="muted">Couches écoforestières (Mauricie PMTiles)</span>
              <strong>Inclus</strong>
            </div>
            <button
              type="button"
              className="btn-primary"
              style={{ marginTop: 14 }}
              onClick={() => setStorageModalVisible(false)}
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {editingZone && (
        <div
          className="center-modal-backdrop"
          onClick={() => setEditingZone(null)}
        >
          <div
            className="center-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-title">Modifier le territoire</div>
            <label className="field-label">Nom du secteur</label>
            <input
              className="text-input"
              value={editNom}
              onChange={(e) => setEditNom(e.target.value)}
              placeholder="Ex. Secteur Lac-Édouard"
            />
            <label className="field-label">Description / notes</label>
            <textarea
              className="text-input text-area"
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              placeholder="Accès, numéro de chemin forestier, notes..."
            />
            <button
              type="button"
              className="btn-primary"
              onClick={sauvegarderEdition}
            >
              Enregistrer
            </button>
            <button
              type="button"
              className="btn-text-muted"
              onClick={() => setEditingZone(null)}
            >
              Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  );
}