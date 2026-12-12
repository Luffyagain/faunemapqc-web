import especes from './especes.json';

// 4 familles de marqueurs terrain
export const MARKER_TYPES = {
  observation: {
    id: 'observation',
    label: 'Observation',
    shortLabel: 'Obs.',
    icon: '🐾',
    color: '#2E7D32',
  },
  spot: {
    id: 'spot',
    label: "Spot d'observation",
    shortLabel: 'Spot',
    icon: '🔭',
    color: '#0288D1',
  },
  camera: {
    id: 'camera',
    label: 'Caméra de chasse',
    shortLabel: 'Caméra',
    icon: '📷',
    color: '#F57C00',
  },
  recolte: {
    id: 'recolte',
    label: 'Bête récoltée',
    shortLabel: 'Récolte',
    icon: '🎯',
    color: '#C62828',
  },
};

// Symbole et couleur par espèce (alignés sur especes.json)
export const SPECIES_SYMBOLS = {
  orignal: { icon: '🫎', label: 'Orignal', color: '#2E7D32' },
  ours_noir: { icon: '🐻', label: 'Ours noir', color: '#5D4037' },
  cerf_virginie: { icon: '🦌', label: 'Cerf de Virginie', color: '#D84315' },
  lynx_canada: { icon: '🐆', label: 'Lynx du Canada', color: '#F9A825' },
  lievre_amerique: { icon: '🐇', label: "Lièvre d'Amérique", color: '#8D6E63' },
  renard_roux: { icon: '🦊', label: 'Renard roux', color: '#EF6C00' },
  loup_gris: { icon: '🐺', label: 'Loup gris', color: '#546E7A' },
  chouette_rayee: { icon: '🦉', label: 'Chouette rayée', color: '#5E35B1' },
  gelinotte_huppee: { icon: '🐦', label: 'Gélinotte huppée', color: '#7CB342' },
  tetras_canada: { icon: '🪶', label: 'Tétras du Canada', color: '#00838F' },
};

export const INDICES_OBSERVATION = [
  'Visuel',
  'Piste / trace',
  'Frottage',
  'Souille / grattage',
  'Crottin / fèces',
  'Cri / tambourinage',
  'Ravage / broutage',
];

export const ORIENTATIONS_CAMERA = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];

export const getSpeciesMeta = (speciesId) => {
  if (!speciesId) return null;
  const fromConfig = SPECIES_SYMBOLS[speciesId];
  const fromJson = especes.find((e) => e.id === speciesId);
  return {
    id: speciesId,
    icon: fromConfig?.icon || '🐾',
    label: fromJson?.nom || fromConfig?.label || speciesId,
    color: fromJson?.couleur || fromConfig?.color || '#2E7D32',
  };
};

// Retourne l'icône et la couleur exactes à afficher pour un marqueur
export const getMarkerVisual = (marker) => {
  const typeMeta = MARKER_TYPES[marker?.type] || MARKER_TYPES.observation;
  if (marker?.type === 'observation' && marker?.speciesId) {
    const sp = getSpeciesMeta(marker.speciesId);
    return {
      icon: sp.icon,
      color: sp.color,
      badgeLabel: sp.label,
    };
  }
  if (marker?.type === 'recolte' && marker?.speciesId) {
    const sp = getSpeciesMeta(marker.speciesId);
    return {
      icon: '🎯',
      color: typeMeta.color,
      badgeLabel: `Récolte • ${sp.label}`,
    };
  }
  return {
    icon: typeMeta.icon,
    color: typeMeta.color,
    badgeLabel: typeMeta.label,
  };
};

// Conversion degrés décimaux -> DMS
export const toDMS = (deg, isLat) => {
  const dir = isLat ? (deg >= 0 ? 'N' : 'S') : deg >= 0 ? 'E' : 'O';
  let totalSeconds = Math.round(Math.abs(deg) * 3600);
  const d = Math.floor(totalSeconds / 3600);
  totalSeconds %= 3600;
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${d}°${String(m).padStart(2, '0')}'${String(s).padStart(2, '0')}"${dir}`;
};

export const formatDMSPair = (lat, lon) =>
  `${toDMS(lat, true)}   ${toDMS(lon, false)}`;

// Distance géodésique en mètres entre deux points [lon, lat] (Haversine)
export const distanceMetres = (pt1, pt2) => {
  if (!pt1 || !pt2) return 0;
  const R = 6371000;
  const toRad = (v) => (v * Math.PI) / 180;
  const dLat = toRad(pt2[1] - pt1[1]);
  const dLon = toRad(pt2[0] - pt1[0]);
  const lat1 = toRad(pt1[1]);
  const lat2 = toRad(pt2[1]);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// Longueur totale d'une polyligne [[lon, lat], ...] en mètres
export const longueurTrace = (coords = []) => {
  let total = 0;
  for (let i = 1; i < coords.length; i++) {
    total += distanceMetres(coords[i - 1], coords[i]);
  }
  return total;
};

export const formatDistance = (metres = 0) => {
  if (metres < 1000) return `${Math.round(metres)} m`;
  return `${(metres / 1000).toFixed(2)} km`;
};

export const formatDateCourte = (iso) => {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    const jour = String(d.getDate()).padStart(2, '0');
    const mois = String(d.getMonth() + 1).padStart(2, '0');
    const annee = d.getFullYear();
    const h = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${jour}/${mois}/${annee} à ${h}:${min}`;
  } catch (e) {
    return '';
  }
};