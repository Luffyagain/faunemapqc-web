import dictionnaire from './dictionnaire_essences.json';
import especes from './especes.json';
import { evaluerPolygoneToutesEspeces } from './iqh_scoring';

export const ZONE_PRESETS = [
  { id: '2km', label: '2 × 2 km', sizeKm: 2 },
  { id: '5km', label: '5 × 5 km', sizeKm: 5 },
  { id: '10km', label: '10 × 10 km', sizeKm: 10 },
  { id: '20km', label: '20 × 20 km', sizeKm: 20 },
];

// Calcule la superficie en km² d'une emprise [minLon, minLat, maxLon, maxLat]
export const computeBboxAreaKm2 = (bbox) => {
  if (!Array.isArray(bbox) || bbox.length !== 4) return 0;
  const [minLon, minLat, maxLon, maxLat] = bbox;
  const midLatRad = (((minLat + maxLat) / 2) * Math.PI) / 180;
  const heightKm = Math.abs(maxLat - minLat) * 111.32;
  const widthKm = Math.abs(maxLon - minLon) * 111.32 * Math.cos(midLatRad);
  return Math.max(0.01, widthKm * heightKm);
};

// Calcule la superficie en km² d'un polygone tracé au GPS [[lon, lat], ...]
export const computePolygonAreaKm2 = (coords = []) => {
  if (!Array.isArray(coords) || coords.length < 3) return 0;
  const ring =
    coords[0][0] === coords[coords.length - 1][0] &&
    coords[0][1] === coords[coords.length - 1][1]
      ? coords
      : [...coords, coords[0]];

  const avgLat =
    ring.reduce((acc, pt) => acc + pt[1], 0) / Math.max(1, ring.length);
  const cosLat = Math.max(0.2, Math.cos((avgLat * Math.PI) / 180));

  let area2 = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const x1 = ring[i][0] * 111.32 * cosLat;
    const y1 = ring[i][1] * 111.32;
    const x2 = ring[i + 1][0] * 111.32 * cosLat;
    const y2 = ring[i + 1][1] * 111.32;
    area2 += x1 * y2 - x2 * y1;
  }
  return Math.max(0.001, Math.abs(area2) / 2);
};

// Calcule la bbox [minLon, minLat, maxLon, maxLat] et le centre d'un tracé GPS
export const computePolygonBounds = (coords = []) => {
  if (!Array.isArray(coords) || coords.length === 0) {
    return { bbox: null, center: [-72.78, 47.43] };
  }
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;

  for (const pt of coords) {
    if (!Array.isArray(pt) || pt.length < 2) continue;
    if (pt[0] < minLon) minLon = pt[0];
    if (pt[0] > maxLon) maxLon = pt[0];
    if (pt[1] < minLat) minLat = pt[1];
    if (pt[1] > maxLat) maxLat = pt[1];
  }

  return {
    bbox: [minLon, minLat, maxLon, maxLat],
    center: [(minLon + maxLon) / 2, (minLat + maxLat) / 2],
  };
};

// Construit un territoire complet à partir d'un tracé GPS réel
export const buildTerritoryFromTrack = (trackPoints = []) => {
  if (!Array.isArray(trackPoints) || trackPoints.length < 3) return null;
  const first = trackPoints[0];
  const last = trackPoints[trackPoints.length - 1];
  const closedRing =
    first[0] === last[0] && first[1] === last[1]
      ? trackPoints
      : [...trackPoints, first];

  const { bbox, center } = computePolygonBounds(closedRing);
  const areaKm2 = Number(computePolygonAreaKm2(closedRing).toFixed(2));
  const areaHa = Math.max(1, Math.round(areaKm2 * 100));

  return {
    mode: 'gps_track',
    polygon: [closedRing],
    bbox,
    center,
    areaKm2,
    areaHa,
  };
};

export const bboxToPolygon = (bbox) => {
  const [minLon, minLat, maxLon, maxLat] = bbox;
  return [
    [
      [minLon, minLat],
      [maxLon, minLat],
      [maxLon, maxLat],
      [minLon, maxLat],
      [minLon, minLat],
    ],
  ];
};

// Retourne la géométrie GeoJSON Polygon d'un territoire (tracé GPS ou cadre bbox)
export const getTerritoryPolygonCoords = (territory) => {
  if (Array.isArray(territory?.polygon) && territory.polygon.length > 0) {
    return territory.polygon;
  }
  if (Array.isArray(territory?.bbox) && territory.bbox.length === 4) {
    return bboxToPolygon(territory.bbox);
  }
  return null;
};

export const buildTerritoryGeometry = (center, sizeKm = 5) => {
  const lon = Array.isArray(center) ? center[0] : -72.78;
  const lat = Array.isArray(center) ? center[1] : 47.43;
  const safeCos = Math.max(0.2, Math.cos((lat * Math.PI) / 180));

  const dLat = sizeKm / 2 / 111.32;
  const dLon = sizeKm / 2 / (111.32 * safeCos);

  const bbox = [lon - dLon, lat - dLat, lon + dLon, lat + dLat];
  const areaKm2 = Number(computeBboxAreaKm2(bbox).toFixed(1));
  return {
    mode: 'box',
    center: [lon, lat],
    bbox,
    sizeKm,
    areaKm2,
    areaHa: Math.round(areaKm2 * 100),
  };
};

export const getZoomForSizeKm = (sizeKm = 5) => {
  if (sizeKm <= 2) return 13.5;
  if (sizeKm <= 5) return 12.2;
  if (sizeKm <= 10) return 11.1;
  return 10.0;
};

// Vérifie si un point [lon, lat] est dans un anneau GeoJSON
export const pointDansAnneau = (lon, lat, ring = []) => {
  let dedans = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    const intersecte =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersecte) dedans = !dedans;
  }
  return dedans;
};

export const countMarkersInTerritory = (territory, markers = []) => {
  const poly = getTerritoryPolygonCoords(territory);
  const ring = poly?.[0];
  if (!Array.isArray(ring) || ring.length < 3) {
    return { total: 0, observations: 0, cameras: 0, spots: 0, recoltes: 0 };
  }

  const inside = markers.filter(
    (m) =>
      typeof m.lon === 'number' &&
      typeof m.lat === 'number' &&
      pointDansAnneau(m.lon, m.lat, ring)
  );

  return {
    total: inside.length,
    observations: inside.filter((m) => m.type === 'observation').length,
    cameras: inside.filter((m) => m.type === 'camera').length,
    spots: inside.filter((m) => m.type === 'spot').length,
    recoltes: inside.filter((m) => m.type === 'recolte').length,
  };
};

// Analyse écologique d'un territoire à partir des peuplements forestiers (gr_ess, cl_dens, etc.)
export const analyserTerritoireEcologie = (featuresProps = []) => {
  const validStands = (featuresProps || []).filter(
    (p) => p && (p.gr_ess || p.cl_dens || p.co_ter)
  );

  if (validStands.length === 0) {
    return {
      peuplementsCount: 0,
      essencesPrincipales: [],
      especesPotentielles: [],
    };
  }

  // 1. Essences principales
  const essenceCounts = {};
  for (const stand of validStands) {
    const raw = String(stand.gr_ess || '').trim().toUpperCase();
    if (!raw) continue;
    if (dictionnaire.essences?.[raw]) {
      const nom = dictionnaire.essences[raw].nom;
      essenceCounts[nom] = (essenceCounts[nom] || 0) + 1;
    } else {
      for (let i = 0; i < raw.length; i += 2) {
        const code = raw.slice(i, i + 2);
        const nom = dictionnaire.essences?.[code]?.nom;
        if (nom) {
          essenceCounts[nom] = (essenceCounts[nom] || 0) + 1;
        }
      }
    }
  }

  const essencesPrincipales = Object.entries(essenceCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([nom]) => nom);

  // 2. Espèces potentielles (sans afficher de %)
  const speciesTotals = {};
  for (const stand of validStands) {
    const evals = evaluerPolygoneToutesEspeces(stand, especes);
    for (const ev of evals) {
      if (!speciesTotals[ev.speciesId]) {
        speciesTotals[ev.speciesId] = {
          speciesId: ev.speciesId,
          nom: ev.nom,
          sum: 0,
          count: 0,
          bestNiveau: ev.niveau,
          bestScore: ev.score,
        };
      }
      speciesTotals[ev.speciesId].sum += ev.score;
      speciesTotals[ev.speciesId].count += 1;
      if (ev.score > speciesTotals[ev.speciesId].bestScore) {
        speciesTotals[ev.speciesId].bestScore = ev.score;
        speciesTotals[ev.speciesId].bestNiveau = ev.niveau;
      }
    }
  }

  const especesPotentielles = Object.values(speciesTotals)
    .map((s) => ({
      speciesId: s.speciesId,
      nom: s.nom,
      avg: s.sum / Math.max(1, s.count),
      niveau: s.bestNiveau,
    }))
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 4)
    .map((s) => ({
      id: s.speciesId,
      nom: s.nom,
      niveauLabel: s.niveau.label,
      couleur: s.niveau.couleur,
    }));

  return {
    peuplementsCount: validStands.length,
    essencesPrincipales,
    especesPotentielles,
  };
};

export const getLocalStorageStats = async (quotaMB = 5) => {
  let jsonBytes = 0;
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith('@faunemapqc:')) {
        const val = window.localStorage.getItem(k);
        if (val) jsonBytes += val.length * 2;
      }
    }
  } catch {
    jsonBytes = 0;
  }

  const usedMB = jsonBytes / (1024 * 1024);
  const percent = Math.min(100, Math.round((usedMB / quotaMB) * 100));

  return {
    jsonKB: Math.max(1, Math.round(jsonBytes / 1024)),
    offlineMB: 0,
    usedMB: Number(usedMB.toFixed(2)),
    quotaMB,
    percent,
    packsCount: 0,
    offlineSupported: false,
  };
};

export const downloadTerritoryOffline = async () => {
  throw new Error(
    "Sur navigateur Web (Safari/Chrome), le téléchargement de tuiles satellite hors-ligne n'est pas autorisé par le système. Cette fonction est réservée à l'application Android native."
  );
};

export const deleteTerritoryOfflinePack = async () => {};