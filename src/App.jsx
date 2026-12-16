import { useCallback, useEffect, useState } from 'react';

import HomeScreen from './screens/HomeScreen';
import MapScreen from './screens/MapScreen';
import SpeciesScreen from './screens/SpeciesScreen';
import DictionaryScreen from './screens/DictionaryScreen';
import MarkersScreen from './screens/MarkersScreen';
import TerritoriesScreen from './screens/TerritoriesScreen';
import WeatherScreen from './screens/WeatherScreen';
import SurvivalScreen from './screens/SurvivalScreen';
import SimulateurSylvicole from './components/SimulateurSylvicole';
import RegionsCatalogue from './components/RegionsCatalogue';
import regionsData from './data/regions.json';
import { getDashboardSummary, getProfile, saveProfile } from './data/storage';

const ACTIVE_REGION_STORAGE_KEY = 'faunemap_web_active_region_v1';

const DEFAULT_REGION =
  (Array.isArray(regionsData) &&
    regionsData.find((r) => r?.id === 'mauricie')) || {
    id: 'mauricie',
    nom: 'Mauricie / Haute-Mauricie',
    center: [-72.78, 47.43],
    zoom: 11.5,
    embedded: true,
  };

function loadSavedRegion() {
  try {
    const savedId = window.localStorage.getItem(ACTIVE_REGION_STORAGE_KEY);
    if (savedId && Array.isArray(regionsData)) {
      const found = regionsData.find((r) => r?.id === savedId);
      if (found) return found;
    }
  } catch {
    // Ignore si localStorage indisponible
  }
  return DEFAULT_REGION;
}

const INITIAL_STATS = {
  totalMarkers: 0,
  observations: 0,
  cameras: 0,
  spots: 0,
  recoltes: 0,
  tracks: 0,
  territories: 0,
};

export default function App() {
  const [activeScreen, setActiveScreen] = useState('home');
  const [activeSpecies, setActiveSpecies] = useState('orignal');
  const [activeRegion, setActiveRegion] = useState(loadSavedRegion);
  const [mapFocusTarget, setMapFocusTarget] = useState(null);
  const [activeTerritoryId, setActiveTerritoryId] = useState(null);
  const [zonePickerTrigger, setZonePickerTrigger] = useState(0);
  const [compassTrigger, setCompassTrigger] = useState(0);
  const [simulatorPolygon, setSimulatorPolygon] = useState(null);

  const [profile, setProfile] = useState(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [profileInput, setProfileInput] = useState('');

  const [menuVisible, setMenuVisible] = useState(false);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [recentTerritories, setRecentTerritories] = useState([]);

  const refreshDashboard = useCallback(async () => {
    const summary = await getDashboardSummary();
    setStats(summary.stats);
    setRecentTerritories(summary.recentTerritories);
  }, []);

  useEffect(() => {
    (async () => {
      const savedProfile = await getProfile();
      if (savedProfile) {
        setProfile(savedProfile);
        setProfileInput(savedProfile.nom);
      } else {
        setProfileModalVisible(true);
      }
      await refreshDashboard();
      setProfileLoaded(true);
    })();
  }, [refreshDashboard]);

  useEffect(() => {
    if (activeScreen === 'home') {
      refreshDashboard();
    }
  }, [activeScreen, refreshDashboard]);

  const handleSaveProfile = async (fallbackName) => {
    const chosenName =
      typeof fallbackName === 'string' ? fallbackName : profileInput;
    const saved = await saveProfile(chosenName);
    setProfile(saved);
    setProfileInput(saved.nom);
    setProfileModalVisible(false);
  };

  const handleOpenSpeciesOnMap = (speciesId) => {
    setActiveSpecies(speciesId);
    setActiveScreen('map');
  };

  const handleFocusOnMap = (target) => {
    if (target.territoryId) {
      setActiveTerritoryId(target.territoryId);
    }
    setMapFocusTarget({ ...target, ts: Date.now() });
    setActiveScreen('map');
  };

  const handleActivateRegion = (region) => {
    const nextRegion = region || DEFAULT_REGION;
    setActiveRegion(nextRegion);
    try {
      window.localStorage.setItem(ACTIVE_REGION_STORAGE_KEY, nextRegion.id);
    } catch {
      // Ignore
    }

    if (
      Array.isArray(nextRegion.center) &&
      nextRegion.center.length >= 2 &&
      Number.isFinite(Number(nextRegion.center[0])) &&
      Number.isFinite(Number(nextRegion.center[1]))
    ) {
      setMapFocusTarget({
        lon: Number(nextRegion.center[0]),
        lat: Number(nextRegion.center[1]),
        zoom: Math.max(Number(nextRegion.zoom) || 10.5, 10.5),
        ts: Date.now(),
      });
    }

    setActiveScreen('map');
  };

  const handleStartAddTerritory = () => {
    setZonePickerTrigger(Date.now());
    setActiveScreen('map');
  };

  const handleOpenCompass = () => {
    setCompassTrigger(Date.now());
    setActiveScreen('map');
  };

  const handleSimulatePolygon = (polygonInfo) => {
    setSimulatorPolygon(polygonInfo);
    setActiveScreen('simulator');
  };

  const navigateFromMenu = (screen) => {
    setMenuVisible(false);
    setActiveScreen(screen);
  };

  const openProfileEditor = () => {
    setMenuVisible(false);
    setProfileInput(profile?.nom || '');
    setProfileModalVisible(true);
  };

  return (
    <div className="app-shell">
      {/* Bandeau supérieur */}
      <header className="top-header">
        <button
          type="button"
          className="menu-btn"
          onClick={() => setMenuVisible(true)}
          aria-label="Ouvrir le menu"
        >
          ☰
        </button>

        <button
          type="button"
          className="brand-btn"
          onClick={() => setActiveScreen('home')}
        >
          Faune<span className="brand-accent">Map</span>QC
        </button>

        <button
          type="button"
          className="profile-pill"
          onClick={() => setActiveScreen('home')}
        >
          👤 {profile?.nom || 'Local'}
        </button>
      </header>

      {/* Contenu principal */}
      <main className="app-content">
        {activeScreen === 'home' && (
          <HomeScreen
            profile={profile}
            stats={stats}
            recentTerritories={recentTerritories}
            onNavigate={setActiveScreen}
            onEditProfile={openProfileEditor}
          />
        )}

        {activeScreen === 'map' && (
          <MapScreen
            activeSpecies={activeSpecies}
            onSelectSpecies={setActiveSpecies}
            activeRegion={activeRegion}
            focusTarget={mapFocusTarget}
            activeTerritoryId={activeTerritoryId}
            onSelectTerritory={setActiveTerritoryId}
            zonePickerTrigger={zonePickerTrigger}
            compassTrigger={compassTrigger}
            onOpenMarkersList={() => setActiveScreen('markers')}
            onOpenTerritories={() => setActiveScreen('territories')}
            onOpenRegions={() => setActiveScreen('regions')}
            onSimulatePolygon={handleSimulatePolygon}
            onDataChanged={refreshDashboard}
          />
        )}

        {activeScreen === 'regions' && (
          <div style={{ height: '100%', overflowY: 'auto', padding: '0 8px 24px' }}>
            <RegionsCatalogue
              activeRegionId={activeRegion?.id}
              onActivateRegion={handleActivateRegion}
            />
          </div>
        )}

        {activeScreen === 'territories' && (
          <TerritoriesScreen
            activeTerritoryId={activeTerritoryId}
            onStartAddTerritory={handleStartAddTerritory}
            onOpenTerritoryOnMap={handleFocusOnMap}
            onDataChanged={refreshDashboard}
          />
        )}

        {activeScreen === 'weather' && (
          <WeatherScreen activeTerritoryId={activeTerritoryId} />
        )}

        {activeScreen === 'species' && (
          <SpeciesScreen onOpenOnMap={handleOpenSpeciesOnMap} />
        )}

        {activeScreen === 'survival' && (
          <SurvivalScreen onOpenCompass={handleOpenCompass} />
        )}

        {activeScreen === 'dictionary' && <DictionaryScreen />}

        {activeScreen === 'simulator' && (
          <SimulateurSylvicole
            polygonContext={simulatorPolygon}
            onClearPolygon={() => setSimulatorPolygon(null)}
            onBackToMap={() => setActiveScreen('map')}
          />
        )}

        {activeScreen === 'markers' && (
          <MarkersScreen
            onFocusOnMap={handleFocusOnMap}
            onDataChanged={refreshDashboard}
          />
        )}
      </main>

      {/* Barre de navigation basse (5 onglets) */}
      <nav className="tab-bar">
        <button
          type="button"
          className={`tab-item ${activeScreen === 'weather' ? 'active' : ''}`}
          onClick={() => setActiveScreen('weather')}
        >
          <span className="tab-icon">☀️</span>
          <span className="tab-label">Météo</span>
        </button>

        <button
          type="button"
          className={`tab-item ${activeScreen === 'map' ? 'active' : ''}`}
          onClick={() => setActiveScreen('map')}
        >
          <span className="tab-icon">🗺️</span>
          <span className="tab-label">Carte</span>
        </button>

        <button
          type="button"
          className={`tab-item ${
            activeScreen === 'territories' ? 'active' : ''
          }`}
          onClick={() => setActiveScreen('territories')}
        >
          <span className="tab-icon">📐</span>
          <span className="tab-label">Territoires</span>
        </button>

        <button
          type="button"
          className={`tab-item ${activeScreen === 'species' ? 'active' : ''}`}
          onClick={() => setActiveScreen('species')}
        >
          <span className="tab-icon">🦌</span>
          <span className="tab-label">Espèces</span>
        </button>

        <button
          type="button"
          className={`tab-item ${activeScreen === 'survival' ? 'active' : ''}`}
          onClick={() => setActiveScreen('survival')}
        >
          <span className="tab-icon">🏕️</span>
          <span className="tab-label">Survie</span>
        </button>
      </nav>

      {/* Menu latéral ☰ */}
      {menuVisible && (
        <div className="drawer-overlay">
          <aside className="drawer-panel">
            <div className="drawer-header">
              <div className="drawer-brand">FauneMapQC</div>
              <div className="drawer-user">
                👤 {profile?.nom || 'Explorateur'} • Mode local
              </div>
            </div>

            <button
              type="button"
              className={`drawer-item ${
                activeScreen === 'home' ? 'active' : ''
              }`}
              onClick={() => navigateFromMenu('home')}
            >
              🏠 Accueil (Tableau de bord)
            </button>

            <button
              type="button"
              className={`drawer-item ${
                activeScreen === 'regions' ? 'active' : ''
              }`}
              onClick={() => navigateFromMenu('regions')}
            >
              🗺️ Régions du Québec
            </button>

            <button
              type="button"
              className={`drawer-item ${
                activeScreen === 'survival' ? 'active' : ''
              }`}
              onClick={() => navigateFromMenu('survival')}
            >
              🏕️ Guide de survie boréale
            </button>

            <button
              type="button"
              className={`drawer-item ${
                activeScreen === 'dictionary' ? 'active' : ''
              }`}
              onClick={() => navigateFromMenu('dictionary')}
            >
              📖 Dictionnaire écoforestier
            </button>

            <button
              type="button"
              className={`drawer-item ${
                activeScreen === 'simulator' ? 'active' : ''
              }`}
              onClick={() => navigateFromMenu('simulator')}
            >
              🌲 Simulateur sylvicole
            </button>

            <button
              type="button"
              className={`drawer-item ${
                activeScreen === 'markers' ? 'active' : ''
              }`}
              onClick={() => navigateFromMenu('markers')}
            >
              📍 Mes marqueurs & tracés
            </button>

            <div className="drawer-divider" />

            <button
              type="button"
              className="drawer-item"
              onClick={openProfileEditor}
            >
              ✏️ Modifier mon profil local
            </button>

            <div className="drawer-footer">
              Bêta 3 • Données stockées sur l&apos;appareil
            </div>
          </aside>

          <div
            className="drawer-backdrop"
            onClick={() => setMenuVisible(false)}
          />
        </div>
      )}

      {/* Fenêtre Profil local */}
      {profileModalVisible && profileLoaded && (
        <div
          className="center-modal-backdrop"
          onClick={() => {
            if (profile) setProfileModalVisible(false);
          }}
        >
          <div
            className="center-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-title">
              {profile
                ? 'Modifier ton profil local'
                : 'Bienvenue dans FauneMapQC'}
            </div>
            <p className="modal-subtitle">
              Aucun compte ni connexion requise : tes marqueurs, caméras et
              territoires restent enregistrés sur ton appareil.
            </p>

            <input
              className="text-input"
              placeholder="Ton prénom ou pseudo (ex. Adrien)"
              value={profileInput}
              onChange={(e) => setProfileInput(e.target.value)}
              maxLength={24}
            />

            <button
              type="button"
              className="btn-primary"
              onClick={() => handleSaveProfile()}
            >
              Enregistrer
            </button>

            {!profile ? (
              <button
                type="button"
                className="btn-text-muted"
                onClick={() => handleSaveProfile('Explorateur')}
              >
                Continuer sans nom
              </button>
            ) : (
              <button
                type="button"
                className="btn-text-muted"
                onClick={() => setProfileModalVisible(false)}
              >
                Annuler
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}