const KEYS = {
  PROFILE: '@faunemapqc:profile',
  MARKERS: '@faunemapqc:markers',
  TRACKS: '@faunemapqc:tracks',
  TERRITORIES: '@faunemapqc:territories',
  WEATHER_CACHE: '@faunemapqc:weather_cache',
  MAP_SETTINGS: '@faunemapqc:map_settings',
};

const readJSON = async (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

const writeJSON = async (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

export const getProfile = () => readJSON(KEYS.PROFILE, null);

export const saveProfile = async (nom) => {
  const cleanName = String(nom || '').trim() || 'Explorateur';
  const profile = {
    nom: cleanName,
    updatedAt: new Date().toISOString(),
  };
  await writeJSON(KEYS.PROFILE, profile);
  return profile;
};

export const getMarkers = () => readJSON(KEYS.MARKERS, []);
export const saveMarkers = (markers) => writeJSON(KEYS.MARKERS, markers);

export const getTracks = () => readJSON(KEYS.TRACKS, []);
export const saveTracks = (tracks) => writeJSON(KEYS.TRACKS, tracks);

export const getTerritories = () => readJSON(KEYS.TERRITORIES, []);
export const saveTerritories = (territories) =>
  writeJSON(KEYS.TERRITORIES, territories);

export const getWeatherCache = () => readJSON(KEYS.WEATHER_CACHE, null);
export const saveWeatherCache = (weatherData) =>
  writeJSON(KEYS.WEATHER_CACHE, weatherData);

export const DEFAULT_MAP_SETTINGS = {
  basemap: 'satellite',
  showForet: true,
  showZec: true,
  showMarkers: true,
  showGpsBar: true,
  showCrosshair: false,
  showRelief: false,
  showTerritories: true,
};

export const getMapSettings = async () => {
  const saved = await readJSON(KEYS.MAP_SETTINGS, null);
  return { ...DEFAULT_MAP_SETTINGS, ...(saved || {}) };
};

export const saveMapSettings = (settings) =>
  writeJSON(KEYS.MAP_SETTINGS, settings);

export const getDashboardSummary = async () => {
  const [markers, tracks, territories] = await Promise.all([
    getMarkers(),
    getTracks(),
    getTerritories(),
  ]);

  const observations = markers.filter((m) => m.type === 'observation').length;
  const cameras = markers.filter((m) => m.type === 'camera').length;
  const spots = markers.filter((m) => m.type === 'spot').length;
  const recoltes = markers.filter((m) => m.type === 'recolte').length;

  return {
    stats: {
      totalMarkers: markers.length,
      observations,
      cameras,
      spots,
      recoltes,
      tracks: tracks.length,
      territories: territories.length,
    },
    recentTerritories: territories.slice(0, 3),
  };
};