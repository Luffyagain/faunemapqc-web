// Configuration par défaut Sentinel-2 / Copernicus Data Space Ecosystem (CDSE)
// Tu peux laisser COPERNICUS_INSTANCE_ID vide ici et le coller directement
// dans l'appli (Carte -> Calques -> Configurer Sentinel-2).
export const DEFAULT_SENTINEL_SETTINGS = {
  sentinelInstanceId: 'cdab4ba9-29a6-4a51-84fd-0b030561eab0',
  sentinelTrueColorLayer: 'TRUE_COLOR',
  sentinelNdviLayer: 'VEGETATION_INDEX',
  sentinelDaysWindow: 60, // 30 | 60 | 120 | 0 (sans limite)
  showNdvi: false,
};

export const SENTINEL_WINDOWS = [
  { days: 30, label: '30 jours' },
  { days: 60, label: '60 jours' },
  { days: 120, label: '120 jours' },
  { days: 0, label: 'Sans filtre' },
];

export const EOX_FALLBACK_TILES = [
  'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/{z}/{y}/{x}.jpg',
];

const formatIsoDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// Construit l'URL WMTS Copernicus CDSE compatible MapLibre (tuiles 256px WebMercator)
export const buildCopernicusWmtsUrl = ({
  instanceId,
  layerName,
  daysWindow = 60,
  maxCloudCover = 25,
}) => {
  const cleanId = String(instanceId || '').trim();
  const cleanLayer = String(layerName || '1_TRUE_COLOR').trim();
  if (!cleanId) return null;

  const baseUrl = `https://sh.dataspace.copernicus.eu/ogc/wmts/${encodeURIComponent(
    cleanId
  )}`;

  const params = [
    'SERVICE=WMTS',
    'REQUEST=GetTile',
    'VERSION=1.0.0',
    `LAYER=${encodeURIComponent(cleanLayer)}`,
    'STYLE=default',
    'FORMAT=image/jpeg',
    'TILEMATRIXSET=PopularWebMercator256',
    'TILEMATRIX={z}',
    'TILEROW={y}',
    'TILECOL={x}',
    `MAXCC=${maxCloudCover}`,
  ];

  if (daysWindow > 0) {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - daysWindow);
    params.push(`TIME=${formatIsoDate(start)}/${formatIsoDate(end)}`);
  }

  return `${baseUrl}?${params.join('&')}`;
};

export const getSentinelBasemapConfig = (settings) => {
  const cleanId = String(settings?.sentinelInstanceId || '').trim();
  if (!cleanId) {
    return {
      isLiveCopernicus: false,
      sublabel: 'Sans nuages (EOX)',
      tiles: EOX_FALLBACK_TILES,
      maxzoom: 15,
      attribution: '© Sentinel-2 cloudless by EOX',
    };
  }

  const days = Number(settings?.sentinelDaysWindow ?? 60);
  const url = buildCopernicusWmtsUrl({
    instanceId: cleanId,
    layerName: settings?.sentinelTrueColorLayer || '1_TRUE_COLOR',
    daysWindow: days,
  });

  return {
    isLiveCopernicus: true,
    sublabel: days > 0 ? `Récent (${days} j)` : 'Copernicus récent',
    tiles: [url],
    maxzoom: 16,
    attribution: '© Copernicus Sentinel-2 (CDSE)',
  };
};

export const getNdviOverlayUrl = (settings) => {
  const cleanId = String(settings?.sentinelInstanceId || '').trim();
  if (!cleanId) return null;
  return buildCopernicusWmtsUrl({
    instanceId: cleanId,
    layerName: settings?.sentinelNdviLayer || '3_NDVI',
    daysWindow: Number(settings?.sentinelDaysWindow ?? 60),
  });
};