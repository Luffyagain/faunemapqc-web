import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { PMTiles, Protocol } from 'pmtiles';

import dictionnaire from '../data/dictionnaire_essences.json';
import especes from '../data/especes.json';
import { REGLES_IQH } from '../data/regles_iqh';
import { evaluerPolygoneToutesEspeces } from '../data/iqh_scoring';
import {
  DEFAULT_MAP_SETTINGS,
  getMapSettings,
  getMarkers,
  getTerritories,
  getTracks,
  saveMapSettings,
  saveMarkers,
  saveTerritories,
  saveTracks,
} from '../data/storage';
import {
  distanceMetres,
  formatDateCourte,
  formatDistance,
  formatDMSPair,
  getMarkerVisual,
  getSpeciesMeta,
  INDICES_OBSERVATION,
  longueurTrace,
  MARKER_TYPES,
  ORIENTATIONS_CAMERA,
  SPECIES_SYMBOLS,
} from '../data/markers_config';
import {
  analyserTerritoireEcologie,
  bboxToPolygon,
  buildTerritoryFromTrack,
  buildTerritoryGeometry,
  computePolygonAreaKm2,
  getTerritoryPolygonCoords,
  pointDansAnneau,
  ZONE_PRESETS,
} from '../data/territories_utils';
import {
  DEFAULT_SENTINEL_SETTINGS,
  getNdviOverlayUrl,
  getSentinelBasemapConfig,
  SENTINEL_WINDOWS,
} from '../data/sentinel_config';
import { compressImageFile, deleteLocalPhoto } from '../data/photo_storage';
import {
  angleRelatif,
  calculerAzimut,
  degresVersCardinal,
  estimerTempsMarche,
  formatCap,
  lisserCap,
} from '../data/navigation_utils';
import LegendModal from '../components/LegendModal';
import CompassModal from '../components/CompassModal';

maplibregl.setWorkerUrl(workerUrl);

const pmtilesProtocol = new Protocol();
maplibregl.addProtocol('pmtiles', (params, abortController) =>
  pmtilesProtocol.tile(params, abortController)
);

const R2_PMTILES_BASE_URL =
  'https://pub-5eaca8d320a94f6d836fe3215ba2dfcf.r2.dev';
const REGION_ID_REGEX = /^[a-z0-9_]{2,40}$/;
const registeredPmtilesUrls = new Set();

const getRegionPmtilesHttpUrl = (regionId) => {
  if (
    !regionId ||
    regionId === 'mauricie' ||
    !REGION_ID_REGEX.test(regionId)
  ) {
    return new URL('./mauricie_extra_light.pmtiles', window.location.href).href;
  }
  return `${R2_PMTILES_BASE_URL}/${regionId}_extra_light.pmtiles`;
};

const ensurePmtilesRegistered = (url) => {
  if (!registeredPmtilesUrls.has(url)) {
    pmtilesProtocol.add(new PMTiles(url));
    registeredPmtilesUrls.add(url);
  }
};

const INITIAL_CENTER = [-72.78, 47.43];
const INITIAL_ZOOM = 11.5;

const STATIC_BASEMAPS = {
  satellite: {
    id: 'satellite',
    label: 'Satellite',
    sublabel: 'ESRI HD + Villes',
    icon: '🛰️',
    tiles: [
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    ],
  },
  topo: {
    id: 'topo',
    label: 'Topo',
    sublabel: 'Relief & chemins',
    icon: '🗺️',
    tiles: [
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    ],
  },
};

const HYBRID_LABELS_TILES = [
  'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
];

const HILLSHADE_TILES = [
  'https://server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade/MapServer/tile/{z}/{y}/{x}',
];

const LISTE_FILTRES = [
  'aucun',
  ...especes.map((e) => e.id).filter((id) => Boolean(REGLES_IQH[id])),
];

const EMPTY_FC = { type: 'FeatureCollection', features: [] };

const traduireEssences = (grEss) => {
  if (!grEss) return 'Terrain non forestier';
  const clean = String(grEss).trim().toUpperCase();
  if (dictionnaire.essences?.[clean]) {
    return `${dictionnaire.essences[clean].nom} (${clean})`;
  }
  const morceaux = [];
  for (let i = 0; i < clean.length; i += 2) {
    const code = clean.slice(i, i + 2);
    const info = dictionnaire.essences?.[code];
    morceaux.push(info ? `${info.nom} (${code})` : code);
  }
  return morceaux.join(' / ');
};

const pointDansPolygone = (lon, lat, rings) => {
  if (!rings || rings.length === 0 || !pointDansAnneau(lon, lat, rings[0])) {
    return false;
  }
  for (let i = 1; i < rings.length; i++) {
    if (pointDansAnneau(lon, lat, rings[i])) return false;
  }
  return true;
};

const trouverTerritoire = (lon, lat, geojson) => {
  if (typeof lon !== 'number' || typeof lat !== 'number') return null;
  const features = geojson?.features || [];
  for (let i = 0; i < features.length; i++) {
    const geom = features[i]?.geometry;
    if (!geom?.coordinates) continue;
    let trouve = false;
    if (geom.type === 'Polygon') {
      trouve = pointDansPolygone(lon, lat, geom.coordinates);
    } else if (geom.type === 'MultiPolygon') {
      for (let p = 0; p < geom.coordinates.length; p++) {
        if (pointDansPolygone(lon, lat, geom.coordinates[p])) {
          trouve = true;
          break;
        }
      }
    }
    if (trouve) {
      const props = features[i]?.properties || {};
      return {
        nom: props.NM_TSJP || props.nm_tsjp || 'Territoire faunique',
        type: props.DE_TSJP || props.de_tsjp || '',
      };
    }
  }
  return null;
};

const setGeoSource = (map, id, data) => {
  const src = map?.getSource(id);
  if (src && typeof src.setData === 'function') {
    src.setData(data || EMPTY_FC);
  }
};

// Récupère les peuplements forestiers (PMTiles) situés à l'intérieur d'un territoire
const collecterPeuplementsDansZone = (map, polygonCoords, center) => {
  if (!map || !map.getLayer('foret-fill')) return [];
  const ring = polygonCoords?.[0];
  if (!Array.isArray(ring) || ring.length < 3) return [];

  const rendered = map.queryRenderedFeatures({ layers: ['foret-fill'] }) || [];
  const seen = new Set();
  const matchedProps = [];

  for (const f of rendered) {
    const props = f?.properties;
    if (!props) continue;
    const key =
      props.fid ||
      `${props.gr_ess || ''}_${props.cl_dens || ''}_${props.cl_haut || ''}_${
        props.cl_age || ''
      }_${f.id || ''}`;
    if (seen.has(key)) continue;

    const geom = f.geometry;
    let samplePt = null;
    if (geom?.type === 'Polygon') {
      samplePt = geom.coordinates?.[0]?.[0];
    } else if (geom?.type === 'MultiPolygon') {
      samplePt = geom.coordinates?.[0]?.[0]?.[0];
    }

    if (
      Array.isArray(samplePt) &&
      samplePt.length >= 2 &&
      pointDansAnneau(samplePt[0], samplePt[1], ring)
    ) {
      seen.add(key);
      matchedProps.push(props);
    }
  }

  // Repli si la zone est très petite à l'intérieur d'un seul grand peuplement
  if (matchedProps.length === 0 && Array.isArray(center) && center.length >= 2) {
    try {
      const px = map.project(center);
      const atCenter = map.queryRenderedFeatures(px, {
        layers: ['foret-fill'],
      });
      for (const f of atCenter || []) {
        if (f?.properties) matchedProps.push(f.properties);
      }
    } catch {
      // Ignore si hors écran
    }
  }

  return matchedProps;
};

export default function MapScreen({
  activeSpecies = 'orignal',
  onSelectSpecies,
  activeRegion,
  focusTarget,
  activeTerritoryId,
  onSelectTerritory,
  zonePickerTrigger,
  compassTrigger,
  onOpenMarkersList,
  onOpenTerritories,
  onOpenRegions,
  onSimulatePolygon,
  onDataChanged,
}) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const loadedRegionIdRef = useRef(null);
  const territoiresRef = useRef(null);
  const domMarkersRef = useRef([]);
  const copyTimerRef = useRef(null);
  const lastZoneTriggerRef = useRef(0);
  const lastCompassTriggerRef = useRef(0);
  const headingRef = useRef(null);
  const gpsWatchIdRef = useRef(null);
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const isRecordingRef = useRef(false);
  const isTrackPausedRef = useRef(false);
  const isZoneTrackRecordingRef = useRef(false);
  const isZoneTrackPausedRef = useRef(false);
  const isMeasuringRef = useRef(false);
  const isPickingZoneRef = useRef(false);
  const settingsRef = useRef({
    ...DEFAULT_MAP_SETTINGS,
    ...DEFAULT_SENTINEL_SETTINGS,
    showTerritories: true,
  });

  const activeRegionId = activeRegion?.id || 'mauricie';
  const activeRegionName = activeRegion?.nom || 'Mauricie / Haute-Mauricie';

  const regionCenter = useMemo(() => {
    if (
      Array.isArray(activeRegion?.center) &&
      activeRegion.center.length >= 2 &&
      Number.isFinite(Number(activeRegion.center[0])) &&
      Number.isFinite(Number(activeRegion.center[1]))
    ) {
      return [Number(activeRegion.center[0]), Number(activeRegion.center[1])];
    }
    return INITIAL_CENTER;
  }, [activeRegion]);

  const regionZoom = useMemo(() => {
    const z = Number(activeRegion?.zoom);
    return Number.isFinite(z) && z >= 5 && z <= 18
      ? Math.max(z, 10.5)
      : INITIAL_ZOOM;
  }, [activeRegion]);

  const startCenter = useMemo(() => {
    if (
      focusTarget &&
      Number.isFinite(focusTarget.lon) &&
      Number.isFinite(focusTarget.lat)
    ) {
      return [focusTarget.lon, focusTarget.lat];
    }
    return regionCenter;
  }, [focusTarget, regionCenter]);

  const startZoom = useMemo(() => {
    if (focusTarget && Number.isFinite(focusTarget.zoom)) {
      return focusTarget.zoom;
    }
    return regionZoom;
  }, [focusTarget, regionZoom]);

  const [mapLoaded, setMapLoaded] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(startZoom);
  const [viewCenter, setViewCenter] = useState(startCenter);

  const [settings, setSettings] = useState(settingsRef.current);
  const [layersModalVisible, setLayersModalVisible] = useState(false);
  const [actionsModalVisible, setActionsModalVisible] = useState(false);
  const [legendExpanded, setLegendExpanded] = useState(false);
  const [legendModalVisible, setLegendModalVisible] = useState(false);

  // Boussole & guidage
  const [heading, setHeading] = useState(null);
  const [compassModalVisible, setCompassModalVisible] = useState(false);
  const [navTarget, setNavTarget] = useState(null);
  const [needsCompassPermission, setNeedsCompassPermission] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.DeviceOrientationEvent !== 'undefined' &&
      typeof window.DeviceOrientationEvent.requestPermission === 'function'
  );

  // Sentinel-2 / Copernicus
  const [sentinelModalVisible, setSentinelModalVisible] = useState(false);
  const [draftInstanceId, setDraftInstanceId] = useState('');
  const [draftTrueColorLayer, setDraftTrueColorLayer] = useState('TRUE_COLOR');
  const [draftNdviLayer, setDraftNdviLayer] = useState('VEGETATION_INDEX');
  const [draftDaysWindow, setDraftDaysWindow] = useState(60);

  const [copiedSource, setCopiedSource] = useState(null);
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [inspectedSpeciesId, setInspectedSpeciesId] = useState(null);
  const [selectedTerritoire, setSelectedTerritoire] = useState(null);

  // GPS
  const [gpsCoords, setGpsCoords] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('Appuie sur GPS pour te localiser');

  // Marqueurs & photos
  const [markers, setMarkers] = useState([]);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [markerModalVisible, setMarkerModalVisible] = useState(false);
  const [editingMarkerId, setEditingMarkerId] = useState(null);
  const [draftCoord, setDraftCoord] = useState(startCenter);
  const [draftType, setDraftType] = useState('observation');
  const [draftSpeciesId, setDraftSpeciesId] = useState('orignal');
  const [draftIndice, setDraftIndice] = useState(INDICES_OBSERVATION[0]);
  const [draftOrientation, setDraftOrientation] = useState('N');
  const [draftTitre, setDraftTitre] = useState('');
  const [draftNote, setDraftNote] = useState('');
  const [draftPhotoUri, setDraftPhotoUri] = useState(null);
  const [fullPhotoUri, setFullPhotoUri] = useState(null);

  // Mesure de distance
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [measurePoints, setMeasurePoints] = useState([]);

  // Tracés GPS simples
  const [savedTracks, setSavedTracks] = useState([]);
  const [isRecordingTrack, setIsRecordingTrack] = useState(false);
  const [isTrackPaused, setIsTrackPaused] = useState(false);
  const [activeTrackPoints, setActiveTrackPoints] = useState([]);
  const [saveTrackModalVisible, setSaveTrackModalVisible] = useState(false);
  const [trackNameInput, setTrackNameInput] = useState('');

  // Territoires personnalisés (Cadre fixe OU Tracé GPS réel + résumé écologique)
  const [savedTerritories, setSavedTerritories] = useState([]);
  const [isPickingZone, setIsPickingZone] = useState(false);
  const [zoneCreateMode, setZoneCreateMode] = useState('box'); // 'box' | 'gps_track'
  const [zoneSizeKm, setZoneSizeKm] = useState(5);
  const [zoneTrackPoints, setZoneTrackPoints] = useState([]);
  const [isZoneTrackRecording, setIsZoneTrackRecording] = useState(false);
  const [isZoneTrackPaused, setIsZoneTrackPaused] = useState(false);
  const [zoneSaveModalVisible, setZoneSaveModalVisible] = useState(false);
  const [zoneNameInput, setZoneNameInput] = useState('');
  const [zoneDescInput, setZoneDescInput] = useState('');
  const [pendingZoneGeom, setPendingZoneGeom] = useState(null);
  const [pendingEcoSummary, setPendingEcoSummary] = useState(null);

  const regleActive = REGLES_IQH[activeSpecies] || REGLES_IQH.aucun;
  const regleActiveRef = useRef(regleActive);
  useEffect(() => {
    regleActiveRef.current = regleActive;
  }, [regleActive]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);
  useEffect(() => {
    isMeasuringRef.current = isMeasuring;
  }, [isMeasuring]);
  useEffect(() => {
    isPickingZoneRef.current = isPickingZone;
  }, [isPickingZone]);

  const sentinelCfg = useMemo(
    () => getSentinelBasemapConfig(settings),
    [
      settings.sentinelInstanceId,
      settings.sentinelTrueColorLayer,
      settings.sentinelDaysWindow,
    ]
  );
  const basemapsMap = useMemo(
    () => ({
      ...STATIC_BASEMAPS,
      sentinel: {
        id: 'sentinel',
        label: 'Sentinel-2',
        sublabel: sentinelCfg.sublabel,
        icon: '🌍',
        tiles: sentinelCfg.tiles,
      },
    }),
    [sentinelCfg]
  );
  const basemapInfo = basemapsMap[settings.basemap] || basemapsMap.satellite;
  const hasCopernicusId = Boolean(
    String(settings.sentinelInstanceId || '').trim()
  );
  const showMyTerritories = settings.showTerritories !== false;

  const selectedFeatureScores = useMemo(() => {
    if (!selectedFeature) return [];
    return evaluerPolygoneToutesEspeces(selectedFeature, especes);
  }, [selectedFeature]);

  const activeFeatureScore = useMemo(() => {
    if (selectedFeatureScores.length === 0) return null;
    if (inspectedSpeciesId) {
      const found = selectedFeatureScores.find(
        (s) => s.speciesId === inspectedSpeciesId
      );
      if (found) return found;
    }
    if (activeSpecies && activeSpecies !== 'aucun') {
      const found = selectedFeatureScores.find(
        (s) => s.speciesId === activeSpecies
      );
      if (found) return found;
    }
    return [...selectedFeatureScores].sort((a, b) => b.score - a.score)[0];
  }, [selectedFeatureScores, inspectedSpeciesId, activeSpecies]);

  const chargerStockage = useCallback(async () => {
    const [savedSettings, savedMarkers, tracks, territories] =
      await Promise.all([
        getMapSettings(),
        getMarkers(),
        getTracks(),
        getTerritories(),
      ]);
    setSettings({
      ...DEFAULT_MAP_SETTINGS,
      ...DEFAULT_SENTINEL_SETTINGS,
      showTerritories: true,
      ...savedSettings,
    });
    setMarkers(savedMarkers);
    setSavedTracks(tracks);
    setSavedTerritories(territories);
  }, []);

  useEffect(() => {
    chargerStockage();
    fetch('./territoires_fauniques.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        territoiresRef.current = data;
      })
      .catch(() => {});

    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (gpsWatchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(gpsWatchIdRef.current);
      }
    };
  }, [chargerStockage]);

  const attacherEcouteurBoussole = useCallback(() => {
    const handleOrientation = (ev) => {
      let raw = null;
      if (typeof ev.webkitCompassHeading === 'number') {
        raw = ev.webkitCompassHeading;
      } else if (typeof ev.alpha === 'number') {
        raw = (360 - ev.alpha) % 360;
      }
      if (Number.isFinite(raw)) {
        const smoothed = lisserCap(headingRef.current, raw, 0.28);
        headingRef.current = smoothed;
        setHeading(smoothed);
      }
    };
    window.addEventListener('deviceorientationabsolute', handleOrientation, true);
    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => {
      window.removeEventListener(
        'deviceorientationabsolute',
        handleOrientation,
        true
      );
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, []);

  useEffect(() => {
    if (needsCompassPermission) return undefined;
    return attacherEcouteurBoussole();
  }, [needsCompassPermission, attacherEcouteurBoussole]);

  const demanderPermissionBoussole = async () => {
    try {
      if (
        typeof window.DeviceOrientationEvent?.requestPermission === 'function'
      ) {
        const res = await window.DeviceOrientationEvent.requestPermission();
        if (res === 'granted') {
          setNeedsCompassPermission(false);
          attacherEcouteurBoussole();
        } else {
          window.alert('Permission boussole refusée dans Safari.');
        }
      }
    } catch {
      window.alert('Impossible d’activer la boussole sur cet appareil.');
    }
  };

  useEffect(() => {
    if (zonePickerTrigger && zonePickerTrigger !== lastZoneTriggerRef.current) {
      lastZoneTriggerRef.current = zonePickerTrigger;
      setSelectedFeature(null);
      setInspectedSpeciesId(null);
      setSelectedTerritoire(null);
      setSelectedMarker(null);
      setIsMeasuring(false);
      setZoneCreateMode('box');
      setZoneTrackPoints([]);
      isZoneTrackRecordingRef.current = false;
      isZoneTrackPausedRef.current = false;
      setIsZoneTrackRecording(false);
      setIsZoneTrackPaused(false);
      setIsPickingZone(true);
    }
  }, [zonePickerTrigger]);

  useEffect(() => {
    if (compassTrigger && compassTrigger !== lastCompassTriggerRef.current) {
      lastCompassTriggerRef.current = compassTrigger;
      setCompassModalVisible(true);
    }
  }, [compassTrigger]);

  const updateSettingsBatch = (patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveMapSettings(next);
      return next;
    });
  };

  const updateSetting = (key, value) => {
    updateSettingsBatch({ [key]: value });
    if (key === 'showForet' && !value) {
      setSelectedFeature(null);
      setInspectedSpeciesId(null);
    }
    if (key === 'showZec' && !value) setSelectedTerritoire(null);
    if (key === 'showMarkers' && !value) setSelectedMarker(null);
  };

  // Initialisation MapLibre GL JS (avec la région active)
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const pmtilesUrl = getRegionPmtilesHttpUrl(activeRegionId);
    const zecUrl = new URL(
      './territoires_fauniques.json',
      window.location.href
    ).href;

    ensurePmtilesRegistered(pmtilesUrl);
    loadedRegionIdRef.current = activeRegionId;

    const initialFill = (REGLES_IQH[activeSpecies] || REGLES_IQH.orignal)
      .fillColor;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      center: startCenter,
      zoom: startZoom,
      attributionControl: false,
      preserveDrawingBuffer: true,
      style: {
        version: 8,
        sources: {
          satellite: {
            type: 'raster',
            tiles: STATIC_BASEMAPS.satellite.tiles,
            tileSize: 256,
            maxzoom: 19,
          },
          topo: {
            type: 'raster',
            tiles: STATIC_BASEMAPS.topo.tiles,
            tileSize: 256,
            maxzoom: 19,
          },
          sentinel: {
            type: 'raster',
            tiles: getSentinelBasemapConfig(settingsRef.current).tiles,
            tileSize: 256,
            maxzoom: 16,
          },
          relief: {
            type: 'raster',
            tiles: HILLSHADE_TILES,
            tileSize: 256,
            maxzoom: 16,
          },
          'hybrid-labels': {
            type: 'raster',
            tiles: HYBRID_LABELS_TILES,
            tileSize: 256,
            maxzoom: 19,
          },
          'foret-source': {
            type: 'vector',
            tiles: [`pmtiles://${pmtilesUrl}/{z}/{x}/{y}`],
            minzoom: 10,
            maxzoom: 10,
          },
          'zec-source': { type: 'geojson', data: zecUrl },
          'user-territories-source': { type: 'geojson', data: EMPTY_FC },
          'draft-zone-source': { type: 'geojson', data: EMPTY_FC },
          'saved-tracks-source': { type: 'geojson', data: EMPTY_FC },
          'active-track-source': { type: 'geojson', data: EMPTY_FC },
          'nav-line-source': { type: 'geojson', data: EMPTY_FC },
          'nav-target-source': { type: 'geojson', data: EMPTY_FC },
          'measure-source': { type: 'geojson', data: EMPTY_FC },
          'gps-source': { type: 'geojson', data: EMPTY_FC },
        },
        layers: [
          {
            id: 'basemap-satellite',
            type: 'raster',
            source: 'satellite',
            layout: { visibility: 'visible' },
          },
          {
            id: 'basemap-topo',
            type: 'raster',
            source: 'topo',
            layout: { visibility: 'none' },
          },
          {
            id: 'basemap-sentinel',
            type: 'raster',
            source: 'sentinel',
            layout: { visibility: 'none' },
          },
          {
            id: 'relief-layer',
            type: 'raster',
            source: 'relief',
            layout: { visibility: 'none' },
            paint: { 'raster-opacity': 0.38 },
          },
          {
            id: 'foret-fill',
            type: 'fill',
            source: 'foret-source',
            'source-layer': 'ecoforet_light',
            paint: { 'fill-color': initialFill },
          },
          {
            id: 'foret-outline',
            type: 'line',
            source: 'foret-source',
            'source-layer': 'ecoforet_light',
            paint: {
              'line-color': 'rgba(255, 255, 255, 0.35)',
              'line-width': 0.8,
            },
          },
          {
            id: 'hybrid-labels-layer',
            type: 'raster',
            source: 'hybrid-labels',
            layout: { visibility: 'visible' },
            paint: { 'raster-opacity': 0.92 },
          },
          {
            id: 'zec-fill',
            type: 'fill',
            source: 'zec-source',
            paint: { 'fill-color': 'rgba(186, 104, 200, 0.14)' },
          },
          {
            id: 'zec-outline',
            type: 'line',
            source: 'zec-source',
            paint: {
              'line-color': '#CE93D8',
              'line-width': 2.2,
              'line-dasharray': [3, 2],
            },
          },
          {
            id: 'user-territories-fill',
            type: 'fill',
            source: 'user-territories-source',
            paint: {
              'fill-color': [
                'case',
                ['==', ['get', 'active'], 1],
                'rgba(255, 167, 38, 0.16)',
                'rgba(255, 202, 40, 0.06)',
              ],
            },
          },
          {
            id: 'user-territories-outline',
            type: 'line',
            source: 'user-territories-source',
            paint: {
              'line-color': [
                'case',
                ['==', ['get', 'active'], 1],
                '#FFA726',
                'rgba(255, 202, 40, 0.65)',
              ],
              'line-width': ['case', ['==', ['get', 'active'], 1], 3, 1.8],
            },
          },
          {
            id: 'draft-zone-fill',
            type: 'fill',
            source: 'draft-zone-source',
            filter: ['==', '$type', 'Polygon'],
            paint: { 'fill-color': 'rgba(129, 199, 132, 0.24)' },
          },
          {
            id: 'draft-zone-outline',
            type: 'line',
            source: 'draft-zone-source',
            paint: {
              'line-color': '#81C784',
              'line-width': 3,
              'line-dasharray': [3, 2],
            },
          },
          {
            id: 'draft-zone-points',
            type: 'circle',
            source: 'draft-zone-source',
            filter: ['==', '$type', 'Point'],
            paint: {
              'circle-radius': 5,
              'circle-color': '#81C784',
              'circle-stroke-width': 2,
              'circle-stroke-color': '#121212',
            },
          },
          {
            id: 'saved-tracks-line',
            type: 'line',
            source: 'saved-tracks-source',
            paint: {
              'line-color': '#26C6DA',
              'line-width': 3.2,
              'line-opacity': 0.9,
            },
          },
          {
            id: 'active-track-line',
            type: 'line',
            source: 'active-track-source',
            paint: { 'line-color': '#FF5722', 'line-width': 4 },
          },
          {
            id: 'nav-line',
            type: 'line',
            source: 'nav-line-source',
            paint: {
              'line-color': '#FFA726',
              'line-width': 3.5,
              'line-dasharray': [2, 2],
            },
          },
          {
            id: 'nav-target-halo',
            type: 'circle',
            source: 'nav-target-source',
            paint: {
              'circle-radius': 18,
              'circle-color': 'rgba(255, 167, 38, 0.25)',
              'circle-stroke-width': 2.5,
              'circle-stroke-color': '#FFA726',
            },
          },
          {
            id: 'measure-line',
            type: 'line',
            source: 'measure-source',
            filter: ['==', '$type', 'LineString'],
            paint: {
              'line-color': '#FFEB3B',
              'line-width': 3,
              'line-dasharray': [2, 2],
            },
          },
          {
            id: 'measure-points',
            type: 'circle',
            source: 'measure-source',
            filter: ['==', '$type', 'Point'],
            paint: {
              'circle-radius': 5.5,
              'circle-color': '#FFEB3B',
              'circle-stroke-width': 2,
              'circle-stroke-color': '#121212',
            },
          },
          {
            id: 'gps-halo',
            type: 'circle',
            source: 'gps-source',
            paint: {
              'circle-radius': 14,
              'circle-color': 'rgba(33, 150, 243, 0.28)',
            },
          },
          {
            id: 'gps-point',
            type: 'circle',
            source: 'gps-source',
            paint: {
              'circle-radius': 6,
              'circle-color': '#2196F3',
              'circle-stroke-width': 2.5,
              'circle-stroke-color': '#FFFFFF',
            },
          },
        ],
      },
    });

    map.addControl(
      new maplibregl.NavigationControl({ showZoom: false }),
      'top-right'
    );

    map.on('load', () => {
      setMapLoaded(true);
    });

    map.on('move', () => {
      const c = map.getCenter();
      setViewCenter([c.lng, c.lat]);
      setZoomLevel(map.getZoom());
    });

    map.on('click', (e) => {
      if (isPickingZoneRef.current) return;
      const { lng, lat } = e.lngLat;

      if (isMeasuringRef.current) {
        setMeasurePoints((prev) => [...prev, [lng, lat]]);
        return;
      }

      const curSettings = settingsRef.current;
      const territoire =
        curSettings.showZec && territoiresRef.current
          ? trouverTerritoire(lng, lat, territoiresRef.current)
          : null;

      if (curSettings.showForet && map.getLayer('foret-fill')) {
        const feats = map.queryRenderedFeatures(e.point, {
          layers: ['foret-fill'],
        });
        if (feats.length > 0) {
          setSelectedMarker(null);
          setSelectedTerritoire(null);
          setInspectedSpeciesId(null);
          setSelectedFeature({
            ...(feats[0].properties || {}),
            _territoire: territoire,
          });
          return;
        }
      }

      setSelectedMarker(null);
      setSelectedFeature(null);
      setInspectedSpeciesId(null);
      setSelectedTerritoire(territoire);
    });

    map.on('contextmenu', (e) => {
      if (isMeasuringRef.current || isPickingZoneRef.current) return;
      e.preventDefault();
      ouvrirCreationMarqueur([e.lngLat.lng, e.lngLat.lat], 'observation');
    });

    mapRef.current = map;
    return () => {
      domMarkersRef.current.forEach((m) => m.remove());
      domMarkersRef.current = [];
      loadedRegionIdRef.current = null;
      setMapLoaded(false);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Changement dynamique de source PMTiles si la région change à chaud
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded || loadedRegionIdRef.current === activeRegionId) {
      return;
    }

    const nextUrl = getRegionPmtilesHttpUrl(activeRegionId);
    ensurePmtilesRegistered(nextUrl);

    if (map.getLayer('foret-outline')) map.removeLayer('foret-outline');
    if (map.getLayer('foret-fill')) map.removeLayer('foret-fill');
    if (map.getSource('foret-source')) map.removeSource('foret-source');

    map.addSource('foret-source', {
      type: 'vector',
      tiles: [`pmtiles://${nextUrl}/{z}/{x}/{y}`],
      minzoom: 10,
      maxzoom: 10,
    });

    const visibility = settingsRef.current.showForet ? 'visible' : 'none';
    const beforeLayer = map.getLayer('hybrid-labels-layer')
      ? 'hybrid-labels-layer'
      : undefined;

    map.addLayer(
      {
        id: 'foret-fill',
        type: 'fill',
        source: 'foret-source',
        'source-layer': 'ecoforet_light',
        layout: { visibility },
        paint: { 'fill-color': regleActiveRef.current.fillColor },
      },
      beforeLayer
    );

    map.addLayer(
      {
        id: 'foret-outline',
        type: 'line',
        source: 'foret-source',
        'source-layer': 'ecoforet_light',
        layout: { visibility },
        paint: {
          'line-color': 'rgba(255, 255, 255, 0.35)',
          'line-width': 0.8,
        },
      },
      beforeLayer
    );

    loadedRegionIdRef.current = activeRegionId;
    setSelectedFeature(null);
    setInspectedSpeciesId(null);
  }, [activeRegionId, mapLoaded]);

  useEffect(() => {
    const map = mapRef.current;
    if (
      !map ||
      !mapLoaded ||
      !focusTarget ||
      !Number.isFinite(focusTarget.lon) ||
      !Number.isFinite(focusTarget.lat)
    ) {
      return;
    }
    map.easeTo({
      center: [focusTarget.lon, focusTarget.lat],
      zoom: focusTarget.zoom || 14,
      duration: 700,
    });
    if (focusTarget.markerId) {
      const found = markers.find((m) => m.id === focusTarget.markerId);
      if (found) {
        setSelectedFeature(null);
        setInspectedSpeciesId(null);
        setSelectedTerritoire(null);
        setSelectedMarker(found);
      }
    }
  }, [focusTarget, mapLoaded, markers]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    if (map.getLayer('foret-fill')) {
      map.setPaintProperty('foret-fill', 'fill-color', regleActive.fillColor);
    }
  }, [regleActive, mapLoaded]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    const setVis = (id, visible) => {
      if (map.getLayer(id)) {
        map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
      }
    };

    const sentinelTiles = sentinelCfg.tiles;
    if (map.getLayer('basemap-sentinel')) map.removeLayer('basemap-sentinel');
    if (map.getSource('sentinel')) map.removeSource('sentinel');
    map.addSource('sentinel', {
      type: 'raster',
      tiles: sentinelTiles,
      tileSize: 256,
      maxzoom: 16,
    });
    map.addLayer(
      {
        id: 'basemap-sentinel',
        type: 'raster',
        source: 'sentinel',
        layout: {
          visibility: settings.basemap === 'sentinel' ? 'visible' : 'none',
        },
      },
      'relief-layer'
    );

    const ndviUrl = settings.showNdvi ? getNdviOverlayUrl(settings) : null;
    if (map.getLayer('ndvi-layer')) map.removeLayer('ndvi-layer');
    if (map.getSource('ndvi-source')) map.removeSource('ndvi-source');
    if (ndviUrl) {
      map.addSource('ndvi-source', {
        type: 'raster',
        tiles: [ndviUrl],
        tileSize: 256,
        maxzoom: 16,
      });
      map.addLayer(
        {
          id: 'ndvi-layer',
          type: 'raster',
          source: 'ndvi-source',
          paint: { 'raster-opacity': 0.68 },
        },
        'relief-layer'
      );
    }

    setVis('basemap-satellite', settings.basemap === 'satellite');
    setVis('basemap-topo', settings.basemap === 'topo');
    setVis('hybrid-labels-layer', settings.basemap !== 'topo');
    setVis('relief-layer', settings.showRelief);
    setVis('foret-fill', settings.showForet);
    setVis('foret-outline', settings.showForet);
    setVis('zec-fill', settings.showZec);
    setVis('zec-outline', settings.showZec);
    setVis('user-territories-fill', showMyTerritories);
    setVis('user-territories-outline', showMyTerritories);
    setVis('saved-tracks-line', settings.showMarkers);
  }, [
    mapLoaded,
    settings.basemap,
    settings.showRelief,
    settings.showForet,
    settings.showZec,
    settings.showMarkers,
    settings.showNdvi,
    settings.sentinelInstanceId,
    settings.sentinelNdviLayer,
    settings.sentinelDaysWindow,
    sentinelCfg,
    showMyTerritories,
  ]);

  useEffect(() => {
    const map = mapRef.current;
    domMarkersRef.current.forEach((m) => m.remove());
    domMarkersRef.current = [];
    if (!map || !mapLoaded || !settings.showMarkers) return;

    markers.forEach((m) => {
      const visuel = getMarkerVisual(m);
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'pin-dom-badge';
      el.style.backgroundColor = visuel.color;
      el.textContent = visuel.icon;
      if (m.photoUri) {
        const dot = document.createElement('span');
        dot.className = 'pin-dom-photo-dot';
        el.appendChild(dot);
      }
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (isMeasuringRef.current || isPickingZoneRef.current) return;
        setSelectedFeature(null);
        setInspectedSpeciesId(null);
        setSelectedTerritoire(null);
        setSelectedMarker(m);
      });
      const mk = new maplibregl.Marker({ element: el })
        .setLngLat([m.lon, m.lat])
        .addTo(map);
      domMarkersRef.current.push(mk);
    });
  }, [markers, settings.showMarkers, mapLoaded]);

  const draftZonePreview = useMemo(() => {
    if (!isPickingZone || zoneCreateMode !== 'box') return null;
    return buildTerritoryGeometry(viewCenter, zoneSizeKm);
  }, [isPickingZone, zoneCreateMode, viewCenter, zoneSizeKm]);

  const zoneTrackDistanceM = useMemo(
    () => longueurTrace(zoneTrackPoints),
    [zoneTrackPoints]
  );

  const zoneTrackAreaKm2 = useMemo(() => {
    if (zoneTrackPoints.length < 3) return 0;
    return Number(computePolygonAreaKm2(zoneTrackPoints).toFixed(2));
  }, [zoneTrackPoints]);

  const navMetrics = useMemo(() => {
    if (!navTarget || !gpsCoords) return null;
    const distM = distanceMetres(
      [gpsCoords.lon, gpsCoords.lat],
      [navTarget.lon, navTarget.lat]
    );
    const azimut = calculerAzimut(
      gpsCoords.lat,
      gpsCoords.lon,
      navTarget.lat,
      navTarget.lon
    );
    const capActuel = Number.isFinite(heading) ? heading : 0;
    const delta = Number.isFinite(heading) ? angleRelatif(azimut, capActuel) : 0;
    const aligne = Number.isFinite(heading) && Math.abs(delta) <= 15;
    const arrive = distM <= 15;
    return { distM, azimut, delta, aligne, arrive };
  }, [navTarget, gpsCoords, heading]);

  // Synchronisation des couches GeoJSON dynamiques
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    // Territoires sauvegardés (cadre fixe ou polygone GPS)
    setGeoSource(map, 'user-territories-source', {
      type: 'FeatureCollection',
      features: savedTerritories
        .map((z) => {
          const coords = getTerritoryPolygonCoords(z);
          if (!coords) return null;
          return {
            type: 'Feature',
            properties: {
              id: z.id,
              nom: z.nom,
              active: z.id === activeTerritoryId ? 1 : 0,
            },
            geometry: { type: 'Polygon', coordinates: coords },
          };
        })
        .filter(Boolean),
    });

    // Aperçu en direct du territoire en cours de création
    if (isPickingZone && zoneCreateMode === 'box' && draftZonePreview) {
      setGeoSource(map, 'draft-zone-source', {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'Polygon',
              coordinates: bboxToPolygon(draftZonePreview.bbox),
            },
          },
        ],
      });
    } else if (
      isPickingZone &&
      zoneCreateMode === 'gps_track' &&
      zoneTrackPoints.length > 0
    ) {
      const features = zoneTrackPoints.map((pt, idx) => ({
        type: 'Feature',
        properties: { idx },
        geometry: { type: 'Point', coordinates: pt },
      }));
      if (zoneTrackPoints.length === 2) {
        features.push({
          type: 'Feature',
          properties: {},
          geometry: { type: 'LineString', coordinates: zoneTrackPoints },
        });
      } else if (zoneTrackPoints.length >= 3) {
        features.push({
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'Polygon',
            coordinates: [[...zoneTrackPoints, zoneTrackPoints[0]]],
          },
        });
      }
      setGeoSource(map, 'draft-zone-source', {
        type: 'FeatureCollection',
        features,
      });
    } else {
      setGeoSource(map, 'draft-zone-source', EMPTY_FC);
    }

    setGeoSource(map, 'saved-tracks-source', {
      type: 'FeatureCollection',
      features: savedTracks
        .filter((t) => Array.isArray(t.coordinates) && t.coordinates.length >= 2)
        .map((t) => ({
          type: 'Feature',
          properties: { id: t.id, nom: t.nom },
          geometry: { type: 'LineString', coordinates: t.coordinates },
        })),
    });

    setGeoSource(
      map,
      'active-track-source',
      activeTrackPoints.length >= 2
        ? {
            type: 'FeatureCollection',
            features: [
              {
                type: 'Feature',
                properties: {},
                geometry: { type: 'LineString', coordinates: activeTrackPoints },
              },
            ],
          }
        : EMPTY_FC
    );

    setGeoSource(
      map,
      'measure-source',
      isMeasuring && measurePoints.length > 0
        ? {
            type: 'FeatureCollection',
            features: [
              ...measurePoints.map((pt, idx) => ({
                type: 'Feature',
                properties: { idx },
                geometry: { type: 'Point', coordinates: pt },
              })),
              ...(measurePoints.length >= 2
                ? [
                    {
                      type: 'Feature',
                      properties: {},
                      geometry: {
                        type: 'LineString',
                        coordinates: measurePoints,
                      },
                    },
                  ]
                : []),
            ],
          }
        : EMPTY_FC
    );

    setGeoSource(
      map,
      'nav-line-source',
      navTarget && gpsCoords
        ? {
            type: 'FeatureCollection',
            features: [
              {
                type: 'Feature',
                properties: {},
                geometry: {
                  type: 'LineString',
                  coordinates: [
                    [gpsCoords.lon, gpsCoords.lat],
                    [navTarget.lon, navTarget.lat],
                  ],
                },
              },
            ],
          }
        : EMPTY_FC
    );

    setGeoSource(
      map,
      'nav-target-source',
      navTarget
        ? {
            type: 'FeatureCollection',
            features: [
              {
                type: 'Feature',
                properties: {},
                geometry: {
                  type: 'Point',
                  coordinates: [navTarget.lon, navTarget.lat],
                },
              },
            ],
          }
        : EMPTY_FC
    );

    if (map.getLayer('nav-line')) {
      map.setPaintProperty(
        'nav-line',
        'line-color',
        navMetrics?.aligne ? '#66BB6A' : '#FFA726'
      );
    }

    setGeoSource(
      map,
      'gps-source',
      gpsCoords
        ? {
            type: 'FeatureCollection',
            features: [
              {
                type: 'Feature',
                properties: {},
                geometry: {
                  type: 'Point',
                  coordinates: [gpsCoords.lon, gpsCoords.lat],
                },
              },
            ],
          }
        : EMPTY_FC
    );
  }, [
    mapLoaded,
    savedTerritories,
    activeTerritoryId,
    isPickingZone,
    zoneCreateMode,
    draftZonePreview,
    zoneTrackPoints,
    savedTracks,
    activeTrackPoints,
    isMeasuring,
    measurePoints,
    navTarget,
    navMetrics,
    gpsCoords,
  ]);

  // Suivi GPS Web (alimente aussi le tracé GPS simple et le tracé de territoire)
  const activerGPS = (centrer = true) => {
    if (!navigator.geolocation) {
      setGpsStatus('GPS non supporté sur ce navigateur');
      return;
    }
    if (gpsCoords && centrer && mapRef.current) {
      mapRef.current.easeTo({
        center: [gpsCoords.lon, gpsCoords.lat],
        zoom: 14,
        duration: 700,
      });
      return;
    }

    setGpsStatus('Recherche GPS...');
    if (gpsWatchIdRef.current !== null) {
      navigator.geolocation.clearWatch(gpsWatchIdRef.current);
    }
    let firstFix = centrer;
    gpsWatchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setGpsCoords({
          lat: latitude,
          lon: longitude,
          accuracy: Math.round(accuracy || 0),
        });
        if (firstFix && mapRef.current) {
          firstFix = false;
          mapRef.current.easeTo({
            center: [longitude, latitude],
            zoom: 14,
            duration: 700,
          });
        }
        if (isRecordingRef.current && !isTrackPausedRef.current) {
          setActiveTrackPoints((prev) => {
            const nextPt = [longitude, latitude];
            if (prev.length === 0) return [nextPt];
            if (distanceMetres(prev[prev.length - 1], nextPt) < 4) return prev;
            return [...prev, nextPt];
          });
        }
        if (isZoneTrackRecordingRef.current && !isZoneTrackPausedRef.current) {
          setZoneTrackPoints((prev) => {
            const nextPt = [longitude, latitude];
            if (prev.length === 0) return [nextPt];
            if (distanceMetres(prev[prev.length - 1], nextPt) < 5) return prev;
            return [...prev, nextPt];
          });
        }
      },
      () => setGpsStatus('Permission GPS refusée ou signal indisponible'),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 3000 }
    );
  };

  const centrerSurSecteur = () => {
    mapRef.current?.easeTo({
      center: regionCenter,
      zoom: regionZoom,
      duration: 700,
    });
  };

  const copierCoordonnees = async (lat, lon, source) => {
    try {
      await navigator.clipboard.writeText(formatDMSPair(lat, lon));
      setCopiedSource(source);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedSource(null), 1800);
    } catch {
      // Ignore
    }
  };

  const demarrerNavigation = (target) => {
    if (!target || !Number.isFinite(target.lon) || !Number.isFinite(target.lat))
      return;
    setActionsModalVisible(false);
    setSelectedMarker(null);
    setSelectedFeature(null);
    setInspectedSpeciesId(null);
    setSelectedTerritoire(null);
    setIsMeasuring(false);
    setNavTarget(target);
    if (!gpsCoords) activerGPS(false);
  };

  // ==================== MARQUEURS ====================
  const ouvrirCreationMarqueur = (coord, typeInitial = 'observation') => {
    const cible =
      coord || (gpsCoords ? [gpsCoords.lon, gpsCoords.lat] : viewCenter);
    setActionsModalVisible(false);
    setEditingMarkerId(null);
    setDraftCoord(cible);
    setDraftType(typeInitial);
    setDraftSpeciesId(
      activeSpecies && activeSpecies !== 'aucun' ? activeSpecies : 'orignal'
    );
    setDraftIndice(INDICES_OBSERVATION[0]);
    setDraftOrientation('N');
    setDraftTitre('');
    setDraftNote('');
    setDraftPhotoUri(null);
    setMarkerModalVisible(true);
  };

  const ouvrirEditionMarqueur = (marker) => {
    setSelectedMarker(null);
    setEditingMarkerId(marker.id);
    setDraftCoord([marker.lon, marker.lat]);
    setDraftType(marker.type || 'observation');
    setDraftSpeciesId(marker.speciesId || 'orignal');
    setDraftIndice(marker.indice || INDICES_OBSERVATION[0]);
    setDraftOrientation(marker.orientation || 'N');
    setDraftTitre(marker.titre || '');
    setDraftNote(marker.note || '');
    setDraftPhotoUri(marker.photoUri || null);
    setMarkerModalVisible(true);
  };

  const handlePhotoFileSelected = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      if (dataUrl) setDraftPhotoUri(dataUrl);
    } catch (err) {
      window.alert(err.message || "Impossible d'ajouter cette photo.");
    }
  };

  const enregistrerMarqueur = async () => {
    const needsSpecies = draftType === 'observation' || draftType === 'recolte';
    const sp = needsSpecies ? getSpeciesMeta(draftSpeciesId) : null;
    const typeMeta = MARKER_TYPES[draftType] || MARKER_TYPES.observation;

    const titreAuto =
      draftType === 'observation'
        ? `${sp?.label || 'Observation'} (${draftIndice})`
        : draftType === 'recolte'
        ? `Récolte — ${sp?.label || 'Gibier'}`
        : typeMeta.label;

    const cleanTitre = draftTitre.trim() || titreAuto;

    let nextMarkers;
    if (editingMarkerId) {
      nextMarkers = markers.map((m) =>
        m.id === editingMarkerId
          ? {
              ...m,
              type: draftType,
              speciesId: needsSpecies ? draftSpeciesId : null,
              indice: draftType === 'observation' ? draftIndice : null,
              orientation: draftType === 'camera' ? draftOrientation : null,
              titre: cleanTitre,
              note: draftNote.trim(),
              photoUri: draftPhotoUri || null,
              lon: draftCoord[0],
              lat: draftCoord[1],
            }
          : m
      );
    } else {
      const nouveau = {
        id: `mk_${Date.now()}`,
        type: draftType,
        speciesId: needsSpecies ? draftSpeciesId : null,
        indice: draftType === 'observation' ? draftIndice : null,
        orientation: draftType === 'camera' ? draftOrientation : null,
        titre: cleanTitre,
        note: draftNote.trim(),
        photoUri: draftPhotoUri || null,
        lon: draftCoord[0],
        lat: draftCoord[1],
        createdAt: new Date().toISOString(),
      };
      nextMarkers = [nouveau, ...markers];
    }

    setMarkers(nextMarkers);
    await saveMarkers(nextMarkers);
    if (!settings.showMarkers) updateSetting('showMarkers', true);
    setDraftPhotoUri(null);
    setMarkerModalVisible(false);
    if (onDataChanged) onDataChanged();
  };

  const supprimerMarqueurActif = async (marker) => {
    if (!window.confirm(`Supprimer le marqueur « ${marker.titre} » ?`)) return;
    if (marker.photoUri) await deleteLocalPhoto(marker.photoUri);
    if (navTarget?.markerId === marker.id) setNavTarget(null);
    const next = markers.filter((m) => m.id !== marker.id);
    setMarkers(next);
    setSelectedMarker(null);
    await saveMarkers(next);
    if (onDataChanged) onDataChanged();
  };

  // ==================== TRACÉS GPS SIMPLES ====================
  const demarrerTraceGPS = () => {
    if (!gpsCoords) {
      activerGPS(true);
      window.alert(
        "Active d'abord le GPS : dès que ta position apparaît en bas, relance « Démarrer un tracé GPS »."
      );
      return;
    }
    setActionsModalVisible(false);
    isRecordingRef.current = true;
    isTrackPausedRef.current = false;
    setIsRecordingTrack(true);
    setIsTrackPaused(false);
    setActiveTrackPoints([[gpsCoords.lon, gpsCoords.lat]]);
  };

  const ouvrirSauvegardeTrace = () => {
    if (activeTrackPoints.length < 2) {
      if (
        window.confirm(
          'Moins de 2 points enregistrés. Abandonner ce tracé ?'
        )
      ) {
        abandonnerTraceGPS();
      }
      return;
    }
    const now = new Date();
    setTrackNameInput(
      `Sortie du ${String(now.getDate()).padStart(2, '0')}/${String(
        now.getMonth() + 1
      ).padStart(2, '0')}`
    );
    setSaveTrackModalVisible(true);
  };

  const sauvegarderTraceGPS = async () => {
    const nouveauTrace = {
      id: `tr_${Date.now()}`,
      nom: trackNameInput.trim() || 'Tracé terrain',
      coordinates: activeTrackPoints,
      distanceM: longueurTrace(activeTrackPoints),
      createdAt: new Date().toISOString(),
    };
    const nextTracks = [nouveauTrace, ...savedTracks];
    setSavedTracks(nextTracks);
    await saveTracks(nextTracks);
    abandonnerTraceGPS();
    if (!settings.showMarkers) updateSetting('showMarkers', true);
    if (onDataChanged) onDataChanged();
  };

  const abandonnerTraceGPS = () => {
    isRecordingRef.current = false;
    isTrackPausedRef.current = false;
    setIsRecordingTrack(false);
    setIsTrackPaused(false);
    setActiveTrackPoints([]);
    setSaveTrackModalVisible(false);
  };

  // ==================== TERRITOIRES (CADRE FIXE OU TRACÉ GPS RÉEL) ====================
  const fermerModeTerritoire = () => {
    isZoneTrackRecordingRef.current = false;
    isZoneTrackPausedRef.current = false;
    setIsZoneTrackRecording(false);
    setIsZoneTrackPaused(false);
    setZoneTrackPoints([]);
    setIsPickingZone(false);
  };

  const demarrerTraceTerritoire = () => {
    if (!gpsCoords) {
      activerGPS(true);
    }
    isZoneTrackRecordingRef.current = true;
    isZoneTrackPausedRef.current = false;
    setIsZoneTrackRecording(true);
    setIsZoneTrackPaused(false);
    if (gpsCoords && zoneTrackPoints.length === 0) {
      setZoneTrackPoints([[gpsCoords.lon, gpsCoords.lat]]);
    }
  };

  const ajouterPointManuelTerritoire = () => {
    const pt = gpsCoords ? [gpsCoords.lon, gpsCoords.lat] : viewCenter;
    setZoneTrackPoints((prev) => [...prev, pt]);
  };

  const ouvrirSauvegardeZone = () => {
    let geom = null;
    let polyCoords = null;

    if (zoneCreateMode === 'gps_track') {
      if (zoneTrackPoints.length < 3) {
        window.alert(
          'Il faut au moins 3 points pour fermer le périmètre de ton territoire.'
        );
        return;
      }
      geom = buildTerritoryFromTrack(zoneTrackPoints);
      polyCoords = geom?.polygon;
    } else {
      geom = buildTerritoryGeometry(viewCenter, zoneSizeKm);
      polyCoords = bboxToPolygon(geom.bbox);
    }

    if (!geom) return;

    // Analyse écologique des peuplements forestiers à l'intérieur du territoire
    const propsList = collecterPeuplementsDansZone(
      mapRef.current,
      polyCoords,
      geom.center
    );
    const ecoSummary = analyserTerritoireEcologie(propsList);

    const zecLocale = trouverTerritoire(
      geom.center[0],
      geom.center[1],
      territoiresRef.current
    );

    setPendingZoneGeom(geom);
    setPendingEcoSummary(ecoSummary);
    setZoneNameInput(
      zecLocale
        ? `Secteur ${zecLocale.nom}`
        : `Territoire #${savedTerritories.length + 1}`
    );
    setZoneDescInput('');
    setZoneSaveModalVisible(true);
  };

  const enregistrerTerritoire = async () => {
    if (!pendingZoneGeom) return;
    const nouveau = {
      id: `zone_${Date.now()}`,
      nom: zoneNameInput.trim() || `Territoire #${savedTerritories.length + 1}`,
      description: zoneDescInput.trim(),
      mode: pendingZoneGeom.mode || 'box',
      polygon: pendingZoneGeom.polygon || null,
      center: pendingZoneGeom.center,
      bbox: pendingZoneGeom.bbox,
      sizeKm: pendingZoneGeom.sizeKm || null,
      areaKm2: pendingZoneGeom.areaKm2,
      areaHa: pendingZoneGeom.areaHa,
      ecoSummary: pendingEcoSummary,
      offlineReady: false,
      createdAt: new Date().toISOString(),
    };
    const next = [nouveau, ...savedTerritories];
    setSavedTerritories(next);
    await saveTerritories(next);
    if (!showMyTerritories) updateSetting('showTerritories', true);
    if (onSelectTerritory) onSelectTerritory(nouveau.id);
    if (onDataChanged) onDataChanged();
    setZoneSaveModalVisible(false);
    setPendingZoneGeom(null);
    setPendingEcoSummary(null);
    fermerModeTerritoire();
  };

  // ==================== SENTINEL-2 / EXPORT ====================
  const ouvrirConfigSentinel = () => {
    setLayersModalVisible(false);
    setDraftInstanceId(settings.sentinelInstanceId || '');
    setDraftTrueColorLayer(settings.sentinelTrueColorLayer || 'TRUE_COLOR');
    setDraftNdviLayer(settings.sentinelNdviLayer || 'VEGETATION_INDEX');
    setDraftDaysWindow(Number(settings.sentinelDaysWindow ?? 60));
    setSentinelModalVisible(true);
  };

  const sauvegarderConfigSentinel = () => {
    const cleanId = draftInstanceId.trim();
    updateSettingsBatch({
      sentinelInstanceId: cleanId,
      sentinelTrueColorLayer: draftTrueColorLayer.trim() || 'TRUE_COLOR',
      sentinelNdviLayer: draftNdviLayer.trim() || 'VEGETATION_INDEX',
      sentinelDaysWindow: draftDaysWindow,
      showNdvi: cleanId ? settings.showNdvi : false,
      basemap: cleanId ? 'sentinel' : settings.basemap,
    });
    setSentinelModalVisible(false);
  };

  const basculerNdvi = (val) => {
    if (val && !hasCopernicusId) {
      ouvrirConfigSentinel();
      return;
    }
    updateSetting('showNdvi', val);
  };

  const exporterCarteImage = () => {
    setActionsModalVisible(false);
    try {
      const canvas = mapRef.current?.getCanvas();
      if (!canvas) return;
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `faunemapqc_${Date.now()}.png`;
      a.click();
    } catch {
      window.alert(
        "Le navigateur bloque l'export direct avec ce fond de carte. Tu peux faire une capture d'écran classique."
      );
    }
  };

  const activeTerritoryObj = useMemo(
    () => savedTerritories.find((z) => z.id === activeTerritoryId) || null,
    [savedTerritories, activeTerritoryId]
  );

  const territoireGPS = useMemo(() => {
    if (!gpsCoords || !territoiresRef.current) return null;
    return trouverTerritoire(
      gpsCoords.lon,
      gpsCoords.lat,
      territoiresRef.current
    );
  }, [gpsCoords]);

  const territoireCrosshair = useMemo(() => {
    if (!settings.showCrosshair || !settings.showZec || !territoiresRef.current)
      return null;
    return trouverTerritoire(
      viewCenter[0],
      viewCenter[1],
      territoiresRef.current
    );
  }, [settings.showCrosshair, settings.showZec, viewCenter]);

  const measureDistanceTotal = useMemo(
    () => longueurTrace(measurePoints),
    [measurePoints]
  );
  const activeTrackDistance = useMemo(
    () => longueurTrace(activeTrackPoints),
    [activeTrackPoints]
  );

  const codeComplet = selectedFeature
    ? [
        selectedFeature.gr_ess,
        selectedFeature.cl_dens,
        selectedFeature.cl_haut,
        selectedFeature.cl_age,
        selectedFeature.co_ter,
      ]
        .filter(Boolean)
        .join('') || 'Sans code'
    : '';

  const bottomOffset = settings.showGpsBar ? 42 : 10;
  const hasBottomCard = Boolean(
    selectedFeature || selectedTerritoire || selectedMarker || isPickingZone
  );

  return (
    <div className="app-root">
      <div ref={mapContainerRef} className="map-canvas" />

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={handlePhotoFileSelected}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handlePhotoFileSelected}
      />

      {/* Réticule central */}
      {(settings.showCrosshair || (isPickingZone && zoneCreateMode === 'box')) && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9,
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 34,
              height: 34,
              borderRadius: '50%',
              border: `2px solid ${isPickingZone ? '#81C784' : '#FF7043'}`,
              background: 'rgba(255, 112, 67, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                position: 'absolute',
                width: 44,
                height: 1.5,
                background: isPickingZone ? '#81C784' : '#FF7043',
              }}
            />
            <div
              style={{
                position: 'absolute',
                width: 1.5,
                height: 44,
                background: isPickingZone ? '#81C784' : '#FF7043',
              }}
            />
            <div
              style={{
                width: 5,
                height: 5,
                borderRadius: '50%',
                background: '#FFFFFF',
              }}
            />
          </div>
        </div>
      )}

      {/* Bandeau haut */}
      <div className="top-bar">
        {settings.showForet && !isMeasuring && !isPickingZone && (
          <div className="chips-scroll">
            {LISTE_FILTRES.map((key) => (
              <button
                type="button"
                key={key}
                className={`chip ${activeSpecies === key ? 'active' : ''}`}
                onClick={() => onSelectSpecies && onSelectSpecies(key)}
              >
                {REGLES_IQH[key].nom}
              </button>
            ))}
          </div>
        )}

        {settings.showForet && zoomLevel < 10 && !isMeasuring && !isPickingZone && (
          <div className="zoom-hint">
            🔍 Zoomez sur {activeRegionName} pour afficher les peuplements
            forestiers
          </div>
        )}

        {/* Bannière guidage azimut */}
        {navTarget && !isPickingZone && (
          <div
            style={{
              pointerEvents: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              margin: '7px 10px 0',
              padding: '8px 10px',
              borderRadius: 12,
              background: navMetrics?.aligne
                ? 'rgba(20, 34, 22, 0.95)'
                : 'rgba(26, 22, 16, 0.95)',
              border: `1.5px solid ${
                navMetrics?.aligne ? '#66BB6A' : '#FFA726'
              }`,
            }}
          >
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                cursor: 'pointer',
                minWidth: 0,
              }}
              onClick={() => setCompassModalVisible(true)}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  border: `1.5px solid ${
                    navMetrics?.aligne ? '#66BB6A' : '#FFA726'
                  }`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    transform: `rotate(${navMetrics ? navMetrics.delta : 0}deg)`,
                  }}
                >
                  ▲
                </span>
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 800 }}>
                  {navTarget.icon ? `${navTarget.icon} ` : '🎯 '}
                  {navTarget.titre}
                </div>
                <div
                  style={{
                    color: '#FFCA28',
                    fontSize: 11.5,
                    fontWeight: 700,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {navMetrics
                    ? navMetrics.arrive
                      ? '🎯 Arrivé à moins de 15 m'
                      : `${formatDistance(navMetrics.distM)} • Az. ${formatCap(
                          navMetrics.azimut
                        )} ${degresVersCardinal(
                          navMetrics.azimut
                        )} • ${estimerTempsMarche(navMetrics.distM)}`
                    : "Active le GPS pour calculer l'azimut..."}
                </div>
              </div>
            </div>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '6px 9px' }}
              onClick={() => setCompassModalVisible(true)}
            >
              🧭
            </button>
            <button
              type="button"
              className="btn-danger"
              style={{ padding: '6px 9px' }}
              onClick={() => setNavTarget(null)}
            >
              ✕
            </button>
          </div>
        )}

        {/* Badge territoire actif */}
        {activeTerritoryObj && !isPickingZone && !isMeasuring && !navTarget && (
          <div
            style={{
              pointerEvents: 'auto',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              margin: '7px 0 0 10px',
              padding: '5px 11px',
              borderRadius: 16,
              background: 'rgba(35, 28, 18, 0.92)',
              border: '1px solid #FFA726',
              color: '#FFCA28',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <span>
              {activeTerritoryObj.mode === 'gps_track' ? '🥾 ' : '📐 '}
              {activeTerritoryObj.nom} (
              {activeTerritoryObj.areaKm2 < 1 && activeTerritoryObj.areaHa
                ? `${activeTerritoryObj.areaHa} ha`
                : `${activeTerritoryObj.areaKm2} km²`}
              )
            </span>
            <button
              type="button"
              className="close-btn"
              style={{ color: '#FFCA28', fontSize: 14, padding: 0 }}
              onClick={() => onSelectTerritory && onSelectTerritory(null)}
            >
              ✕
            </button>
          </div>
        )}

        {/* Badge NDVI actif */}
        {settings.showNdvi && hasCopernicusId && !isPickingZone && !isMeasuring && (
          <div
            style={{
              pointerEvents: 'auto',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              margin: '6px 0 0 10px',
              padding: '5px 11px',
              borderRadius: 16,
              background: 'rgba(22, 42, 24, 0.92)',
              border: '1px solid #66BB6A',
              color: '#A5D6A7',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <span>🌿 Calque NDVI actif (Sentinel-2)</span>
            <button
              type="button"
              className="close-btn"
              style={{ color: '#A5D6A7', fontSize: 14, padding: 0 }}
              onClick={() => updateSetting('showNdvi', false)}
            >
              ✕
            </button>
          </div>
        )}

        {/* Bannière Mesure de distance */}
        {isMeasuring && (
          <div
            style={{
              pointerEvents: 'auto',
              margin: '6px 10px 0',
              background: 'rgba(24, 24, 24, 0.94)',
              border: '1px solid #FFEB3B',
              borderRadius: 12,
              padding: 10,
            }}
          >
            <div className="feature-header" style={{ marginBottom: 8 }}>
              <strong style={{ fontSize: 14 }}>
                📏 Mesure : {formatDistance(measureDistanceTotal)}
              </strong>
              <span style={{ color: '#CCCCCC', fontSize: 12 }}>
                {measurePoints.length} pt{measurePoints.length > 1 ? 's' : ''}{' '}
                (clique sur la carte)
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setMeasurePoints((p) => p.slice(0, -1))}
              >
                ↶ Annuler
              </button>
              <button
                type="button"
                className="btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setMeasurePoints([])}
              >
                Effacer
              </button>
              <button
                type="button"
                className="btn-primary"
                style={{ flex: 1, padding: '8px' }}
                onClick={() => {
                  setIsMeasuring(false);
                  setMeasurePoints([]);
                }}
              >
                Terminer
              </button>
            </div>
          </div>
        )}

        {/* Bannière Enregistrement Tracé GPS */}
        {isRecordingTrack && (
          <div
            style={{
              pointerEvents: 'auto',
              margin: '6px 10px 0',
              background: 'rgba(24, 24, 24, 0.94)',
              border: '1px solid #FF5722',
              borderRadius: 12,
              padding: 10,
            }}
          >
            <div className="feature-header" style={{ marginBottom: 8 }}>
              <strong style={{ fontSize: 14 }}>
                {isTrackPaused ? '⏸️ Tracé en pause' : '🔴 Tracé GPS en cours'}
              </strong>
              <span style={{ color: '#CCCCCC', fontSize: 12 }}>
                {formatDistance(activeTrackDistance)} •{' '}
                {activeTrackPoints.length} pts
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ flex: 1 }}
                onClick={() => {
                  const next = !isTrackPaused;
                  isTrackPausedRef.current = next;
                  setIsTrackPaused(next);
                }}
              >
                {isTrackPaused ? '▶ Reprendre' : '⏸ Pause'}
              </button>
              <button
                type="button"
                className="btn-primary"
                style={{ flex: 1, padding: '8px' }}
                onClick={ouvrirSauvegardeTrace}
              >
                💾 Arrêter & Sauver
              </button>
            </div>
          </div>
        )}

        {/* Carte coordonnées du viseur */}
        {settings.showCrosshair && !isMeasuring && !isPickingZone && (
          <div
            style={{
              pointerEvents: 'auto',
              margin: '8px auto 0',
              width: '92%',
              maxWidth: 360,
              background: 'rgba(22, 22, 22, 0.93)',
              border: '1px solid #FF7043',
              borderRadius: 12,
              padding: '9px 12px',
            }}
          >
            <div className="feature-header" style={{ marginBottom: 4 }}>
              <span
                style={{
                  color: '#FFAB91',
                  fontSize: 11.5,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                }}
              >
                🎯 Point visé
              </span>
              <button
                type="button"
                className="close-btn"
                style={{ fontSize: 15, padding: 0 }}
                onClick={() => updateSetting('showCrosshair', false)}
              >
                ✕
              </button>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <span
                style={{
                  fontSize: 13.5,
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {formatDMSPair(viewCenter[1], viewCenter[0])}
              </span>
              <button
                type="button"
                className="btn-secondary"
                style={
                  copiedSource === 'crosshair'
                    ? { background: '#2E7D32', borderColor: '#66BB6A' }
                    : undefined
                }
                onClick={() =>
                  copierCoordonnees(viewCenter[1], viewCenter[0], 'crosshair')
                }
              >
                {copiedSource === 'crosshair' ? '✓ Copié' : 'Copier'}
              </button>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 6,
                marginTop: 7,
              }}
            >
              <span
                style={{
                  flex: 1,
                  color: '#E1BEE7',
                  fontSize: 11.5,
                  fontWeight: 600,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {territoireCrosshair
                  ? territoireCrosshair.nom
                  : 'Cible du réticule'}
              </span>
              <button
                type="button"
                className="btn-secondary"
                style={{
                  background: '#E65100',
                  borderColor: '#FFAB91',
                  padding: '5px 8px',
                }}
                onClick={() =>
                  demarrerNavigation({
                    titre: territoireCrosshair
                      ? `Point (${territoireCrosshair.nom})`
                      : 'Point visé',
                    lon: viewCenter[0],
                    lat: viewCenter[1],
                    icon: '🎯',
                  })
                }
              >
                🧭 Aller
              </button>
              <button
                type="button"
                className="btn-secondary"
                style={{
                  background: '#2E7D32',
                  borderColor: '#66BB6A',
                  padding: '5px 8px',
                }}
                onClick={() =>
                  ouvrirCreationMarqueur(viewCenter, 'observation')
                }
              >
                + Marquer
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Légende bas gauche */}
      {!hasBottomCard && (
        <div
          style={{
            position: 'absolute',
            left: 10,
            bottom: bottomOffset + 8,
            zIndex: 10,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 6,
            maxWidth: '62%',
          }}
        >
          <button
            type="button"
            className="map-btn primary"
            onClick={() => setLegendModalVisible(true)}
          >
            📖 Légende
          </button>

          <div
            className="legend-box"
            style={{ position: 'static', maxWidth: '100%' }}
          >
            <button
              type="button"
              className="legend-toggle"
              onClick={() => setLegendExpanded((v) => !v)}
            >
              <span>Couches ({basemapInfo.label})</span>
              <span>{legendExpanded ? '▾' : '▴'}</span>
            </button>
            {legendExpanded && (
              <div className="legend-body">
                <div
                  style={{ color: '#A5D6A7', fontWeight: 700, marginBottom: 4 }}
                >
                  Fond : {basemapInfo.icon} {basemapInfo.label} (
                  {basemapInfo.sublabel})
                  {settings.showRelief ? ' + Relief' : ''}
                </div>
                {settings.showForet && (
                  <>
                    <div
                      style={{
                        color: '#BDBDBD',
                        fontSize: 10.5,
                        fontWeight: 700,
                        marginBottom: 3,
                      }}
                    >
                      IQH — {regleActive.nom} ({activeRegionName})
                    </div>
                    {regleActive.legende.map((item, idx) => (
                      <div key={idx} className="legend-row">
                        <span
                          className="legend-swatch"
                          style={{ backgroundColor: item.couleur }}
                        />
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </>
                )}
                {settings.showZec && (
                  <div className="legend-row">
                    <span
                      className="legend-swatch"
                      style={{
                        backgroundColor: 'rgba(186,104,200,0.25)',
                        borderColor: '#CE93D8',
                      }}
                    />
                    <span>ZEC / Territoires fauniques</span>
                  </div>
                )}
                {settings.showMarkers && (
                  <div
                    style={{ color: '#80DEEA', marginTop: 5, fontWeight: 600 }}
                  >
                    📍 {markers.length} marqueur{markers.length > 1 ? 's' : ''} •{' '}
                    {savedTracks.length} tracé{savedTracks.length > 1 ? 's' : ''}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Boutons flottants droite */}
      {!isPickingZone && (
        <div className="side-buttons" style={{ bottom: bottomOffset + 8 }}>
          <button
            type="button"
            className={`map-btn ${navTarget ? 'accent-orange' : 'primary'}`}
            onClick={() => setCompassModalVisible(true)}
          >
            {Number.isFinite(heading)
              ? `🧭 ${formatCap(heading)} ${degresVersCardinal(heading)}`
              : '🧭 Boussole'}
          </button>
          <button
            type="button"
            className="map-btn primary"
            onClick={() => setLayersModalVisible(true)}
          >
            🗂️ Calques
          </button>
          <button
            type="button"
            className={`map-btn ${settings.showCrosshair ? 'accent-orange' : ''}`}
            onClick={() =>
              updateSetting('showCrosshair', !settings.showCrosshair)
            }
          >
            🎯 Viseur
          </button>
          <button
            type="button"
            className="map-btn"
            onClick={centrerSurSecteur}
          >
            Forêt
          </button>
          <button
            type="button"
            className={`map-btn ${gpsCoords ? 'active' : ''}`}
            onClick={() => activerGPS(true)}
          >
            GPS
          </button>
          <button
            type="button"
            className="map-btn actions-btn"
            onClick={() => setActionsModalVisible(true)}
          >
            ⚡ Actions
          </button>
        </div>
      )}

      {/* PANNEAU CRÉATION DE TERRITOIRE : CADRE FIXE OU TRACÉ GPS RÉEL */}
      {isPickingZone && (
        <div
          className="feature-card"
          style={{
            bottom: bottomOffset + 4,
            background: '#1A1F1B',
            borderColor: '#66BB6A',
          }}
        >
          <div className="feature-header" style={{ marginBottom: 8 }}>
            <strong style={{ color: '#A5D6A7', fontSize: 15 }}>
              {zoneCreateMode === 'gps_track'
                ? '🥾 Territoire par tracé GPS réel'
                : `📐 Cadre fixe (${draftZonePreview?.areaKm2 || 25} km²)`}
            </strong>
            <button
              type="button"
              className="close-btn"
              onClick={fermerModeTerritoire}
            >
              ✕
            </button>
          </div>

          {/* Sélecteur de mode */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
            <button
              type="button"
              className={`pill-chip ${zoneCreateMode === 'box' ? 'active' : ''}`}
              style={{ flex: 1, borderRadius: 8, padding: '7px 6px', fontSize: 12 }}
              onClick={() => {
                isZoneTrackRecordingRef.current = false;
                setIsZoneTrackRecording(false);
                setZoneCreateMode('box');
              }}
            >
              📐 Cadre fixe
            </button>
            <button
              type="button"
              className={`pill-chip ${
                zoneCreateMode === 'gps_track' ? 'active' : ''
              }`}
              style={{ flex: 1, borderRadius: 8, padding: '7px 6px', fontSize: 12 }}
              onClick={() => setZoneCreateMode('gps_track')}
            >
              🥾 Tracé GPS réel
            </button>
          </div>

          {zoneCreateMode === 'box' ? (
            <>
              <p style={{ color: '#CCCCCC', fontSize: 12, margin: '0 0 10px' }}>
                Déplace la carte pour centrer le cadre vert sur ton secteur,
                puis choisis sa taille :
              </p>
              <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
                {ZONE_PRESETS.map((p) => (
                  <button
                    type="button"
                    key={p.id}
                    className={`pill-chip ${
                      zoneSizeKm === p.sizeKm ? 'active' : ''
                    }`}
                    style={{
                      flex: 1,
                      borderRadius: 8,
                      padding: '8px 4px',
                      fontSize: 11.5,
                    }}
                    onClick={() => setZoneSizeKm(p.sizeKm)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={fermerModeTerritoire}
                >
                  Annuler
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ flex: 1, padding: '10px' }}
                  onClick={ouvrirSauvegardeZone}
                >
                  ✓ Valider & Analyser
                </button>
              </div>
            </>
          ) : (
            <>
              <div
                style={{
                  background: '#131714',
                  border: '1px solid #2A3D2D',
                  borderRadius: 10,
                  padding: '8px 10px',
                  marginBottom: 10,
                  fontSize: 12,
                  color: '#D7ECD9',
                }}
              >
                <div>
                  {isZoneTrackRecording
                    ? isZoneTrackPaused
                      ? '⏸️ Enregistrement en pause'
                      : '🔴 Enregistrement GPS actif — déplace-toi autour de ton secteur'
                    : 'Démarre le tracé puis marche autour de ton territoire (ou ajoute des points).'}
                </div>
                <div
                  style={{
                    color: '#FFCA28',
                    fontWeight: 700,
                    marginTop: 4,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {zoneTrackPoints.length} pt
                  {zoneTrackPoints.length > 1 ? 's' : ''} • Périmètre{' '}
                  {formatDistance(zoneTrackDistanceM)}
                  {zoneTrackPoints.length >= 3
                    ? ` • ~${
                        zoneTrackAreaKm2 < 1
                          ? `${Math.max(1, Math.round(zoneTrackAreaKm2 * 100))} ha`
                          : `${zoneTrackAreaKm2} km²`
                      }`
                    : ''}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                {!isZoneTrackRecording ? (
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ flex: 1, padding: '9px', background: '#D84315' }}
                    onClick={demarrerTraceTerritoire}
                  >
                    ▶ Démarrer le tracé GPS
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ flex: 1 }}
                    onClick={() => {
                      const next = !isZoneTrackPaused;
                      isZoneTrackPausedRef.current = next;
                      setIsZoneTrackPaused(next);
                    }}
                  >
                    {isZoneTrackPaused ? '▶ Reprendre' : '⏸ Pause'}
                  </button>
                )}

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={ajouterPointManuelTerritoire}
                >
                  + Point
                </button>

                {zoneTrackPoints.length > 0 && (
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => setZoneTrackPoints((p) => p.slice(0, -1))}
                  >
                    ↶
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={fermerModeTerritoire}
                >
                  Annuler
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  style={{
                    flex: 1,
                    padding: '10px',
                    opacity: zoneTrackPoints.length < 3 ? 0.45 : 1,
                  }}
                  disabled={zoneTrackPoints.length < 3}
                  onClick={ouvrirSauvegardeZone}
                >
                  ✓ Terminer & Résumé ({zoneTrackPoints.length}/3+ pts)
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* FICHE MARQUEUR */}
      {!isPickingZone && selectedMarker && (
        <div className="feature-card" style={{ bottom: bottomOffset + 4 }}>
          {(() => {
            const visuel = getMarkerVisual(selectedMarker);
            return (
              <>
                <div className="feature-header">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        backgroundColor: visuel.color,
                        border: '1.5px solid #FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 16,
                        flexShrink: 0,
                      }}
                    >
                      {visuel.icon}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 16, fontWeight: 700 }}>
                        {selectedMarker.titre}
                      </div>
                      <div
                        style={{
                          color: '#A5D6A7',
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {visuel.badgeLabel}
                        {selectedMarker.indice
                          ? ` • ${selectedMarker.indice}`
                          : ''}
                        {selectedMarker.orientation
                          ? ` • Orient. ${selectedMarker.orientation}`
                          : ''}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="close-btn"
                    onClick={() => setSelectedMarker(null)}
                  >
                    ✕
                  </button>
                </div>

                {selectedMarker.photoUri && (
                  <div
                    style={{
                      marginTop: 10,
                      borderRadius: 10,
                      overflow: 'hidden',
                      border: '1px solid #363636',
                      cursor: 'pointer',
                    }}
                    onClick={() => setFullPhotoUri(selectedMarker.photoUri)}
                  >
                    <img
                      src={selectedMarker.photoUri}
                      alt={selectedMarker.titre}
                      style={{
                        width: '100%',
                        height: 132,
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                  </div>
                )}

                {selectedMarker.note && (
                  <p style={{ color: '#E0E0E0', fontSize: 13, marginTop: 8 }}>
                    {selectedMarker.note}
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
                  📍 {formatDMSPair(selectedMarker.lat, selectedMarker.lon)} •{' '}
                  {formatDateCourte(selectedMarker.createdAt)}
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{
                      flex: 1,
                      background: '#E65100',
                      borderColor: '#FFAB91',
                      color: '#FFFFFF',
                    }}
                    onClick={() =>
                      demarrerNavigation({
                        markerId: selectedMarker.id,
                        titre: selectedMarker.titre,
                        lon: selectedMarker.lon,
                        lat: selectedMarker.lat,
                        icon: visuel.icon,
                      })
                    }
                  >
                    🧭 Naviguer
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ flex: 1 }}
                    onClick={() => ouvrirEditionMarqueur(selectedMarker)}
                  >
                    ✏️ Modifier
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => supprimerMarqueurActif(selectedMarker)}
                  >
                    🗑️
                  </button>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* FICHE PEUPLEMENT ÉCOFORESTIER (SANS %) */}
      {!isPickingZone && !selectedMarker && selectedFeature && (
        <div className="feature-card" style={{ bottom: bottomOffset + 4 }}>
          <div className="feature-header">
            <span className="feature-title">{codeComplet}</span>
            <button
              type="button"
              className="close-btn"
              onClick={() => {
                setSelectedFeature(null);
                setInspectedSpeciesId(null);
              }}
            >
              ✕
            </button>
          </div>

          {selectedFeature._territoire && (
            <div className="zec-badge">
              {selectedFeature._territoire.type
                ? `${selectedFeature._territoire.type} — ${selectedFeature._territoire.nom}`
                : selectedFeature._territoire.nom}
            </div>
          )}

          <div className="feature-essences">
            {traduireEssences(selectedFeature.gr_ess)}
          </div>

          {activeFeatureScore && (
            <>
              <div
                className="iqh-main-box"
                style={{
                  backgroundColor: activeFeatureScore.niveau.fond,
                  borderColor: activeFeatureScore.niveau.bordure,
                }}
              >
                <div className="iqh-main-header">
                  <span
                    className="iqh-square"
                    style={{
                      backgroundColor: activeFeatureScore.niveau.couleur,
                    }}
                  />
                  <span className="iqh-main-title">
                    {activeFeatureScore.niveau.label} — {activeFeatureScore.nom}
                  </span>
                </div>
                <div className="iqh-role">
                  {activeFeatureScore.role}
                  {activeFeatureScore.raisons.length > 0
                    ? ` • ${activeFeatureScore.raisons.join(' · ')}`
                    : ''}
                </div>
              </div>

              <div className="iqh-strip">
                {selectedFeatureScores.map((item) => {
                  const isSelected =
                    activeFeatureScore.speciesId === item.speciesId;
                  return (
                    <button
                      type="button"
                      key={item.speciesId}
                      className="iqh-mini-chip"
                      style={
                        isSelected
                          ? {
                              borderColor: item.niveau.bordure,
                              backgroundColor: item.niveau.fond,
                            }
                          : undefined
                      }
                      onClick={() => setInspectedSpeciesId(item.speciesId)}
                    >
                      <span>{SPECIES_SYMBOLS[item.speciesId]?.icon || '🐾'}</span>
                      <span
                        className="iqh-mini-square"
                        style={{ backgroundColor: item.niveau.couleur }}
                      />
                    </button>
                  );
                })}
              </div>
            </>
          )}

          <div className="details-grid">
            {selectedFeature.cl_dens && (
              <div>
                <span className="detail-label">
                  Densité ({selectedFeature.cl_dens}) :{' '}
                </span>
                {dictionnaire.densite?.[selectedFeature.cl_dens] ||
                  selectedFeature.cl_dens}
              </div>
            )}
            {selectedFeature.cl_haut && (
              <div>
                <span className="detail-label">
                  Hauteur ({selectedFeature.cl_haut}) :{' '}
                </span>
                {dictionnaire.hauteur?.[selectedFeature.cl_haut] ||
                  selectedFeature.cl_haut}
              </div>
            )}
            {selectedFeature.cl_age && (
              <div>
                <span className="detail-label">
                  Âge ({selectedFeature.cl_age}) :{' '}
                </span>
                {dictionnaire.age?.[selectedFeature.cl_age] ||
                  selectedFeature.cl_age}
              </div>
            )}
            {selectedFeature.origine && (
              <div>
                <span className="detail-label">
                  Origine ({selectedFeature.origine}
                  {selectedFeature.an_origine
                    ? `, ${selectedFeature.an_origine}`
                    : ''}
                  ) :{' '}
                </span>
                {dictionnaire.origine?.[selectedFeature.origine] ||
                  selectedFeature.origine}
              </div>
            )}
            {selectedFeature.co_ter && (
              <div>
                <span className="detail-label">
                  Terrain ({selectedFeature.co_ter}) :{' '}
                </span>
                {dictionnaire.terrain?.[selectedFeature.co_ter] ||
                  selectedFeature.co_ter}
              </div>
            )}
          </div>

          {onSimulatePolygon && selectedFeature.gr_ess && (
            <button
              type="button"
              className="btn-primary"
              style={{
                width: '100%',
                marginTop: 10,
                padding: '10px 12px',
                background: '#1b5e20',
                border: '1px solid #66bb6a',
                color: '#ffffff',
                fontWeight: 700,
              }}
              onClick={() =>
                onSimulatePolygon({
                  code: codeComplet,
                  essences: selectedFeature.gr_ess || '',
                  label: traduireEssences(selectedFeature.gr_ess),
                  age: selectedFeature.cl_age
                    ? dictionnaire.age?.[selectedFeature.cl_age] ||
                      selectedFeature.cl_age
                    : null,
                  densite: selectedFeature.cl_dens || null,
                  hauteur: selectedFeature.cl_haut || null,
                  territoire: selectedFeature._territoire?.nom || null,
                })
              }
            >
              🌲 Simuler une coupe sur ce peuplement
            </button>
          )}
        </div>
      )}

      {/* FICHE TERRITOIRE ZEC SEUL */}
      {!isPickingZone && !selectedMarker && !selectedFeature && selectedTerritoire && (
        <div className="feature-card" style={{ bottom: bottomOffset + 4 }}>
          <div className="feature-header">
            <span className="feature-title" style={{ color: '#CE93D8' }}>
              {selectedTerritoire.nom}
            </span>
            <button
              type="button"
              className="close-btn"
              onClick={() => setSelectedTerritoire(null)}
            >
              ✕
            </button>
          </div>
          {selectedTerritoire.type && (
            <div style={{ marginTop: 6, color: '#CCCCCC', fontSize: 13 }}>
              {selectedTerritoire.type}
            </div>
          )}
        </div>
      )}

      {/* BANDEAU GPS BAS */}
      {settings.showGpsBar && (
        <div
          className="gps-bar"
          onClick={() => {
            if (gpsCoords) copierCoordonnees(gpsCoords.lat, gpsCoords.lon, 'gps');
            else activerGPS(true);
          }}
        >
          {gpsCoords
            ? copiedSource === 'gps'
              ? '✓ Coordonnées GPS copiées !'
              : `📍 ${formatDMSPair(gpsCoords.lat, gpsCoords.lon)}   (±${
                  gpsCoords.accuracy
                } m)${territoireGPS ? `  •  ${territoireGPS.nom}` : ''}`
            : `📍 ${gpsStatus}`}
        </div>
      )}

      {/* MODALE LÉGENDE */}
      <LegendModal
        visible={legendModalVisible}
        onClose={() => setLegendModalVisible(false)}
        activeSpeciesName={activeSpecies !== 'aucun' ? regleActive.nom : null}
      />

      {/* MODALE BOUSSOLE */}
      <CompassModal
        visible={compassModalVisible}
        onClose={() => setCompassModalVisible(false)}
        heading={heading}
        gpsCoords={gpsCoords}
        navTarget={navTarget}
        onStopNavigation={() => setNavTarget(null)}
        needsCompassPermission={needsCompassPermission}
        onRequestCompassPermission={demanderPermissionBoussole}
      />

      {/* TIROIR 1 : CALQUES & FONDS DE CARTE */}
      {layersModalVisible && (
        <div
          className="sheet-backdrop"
          onClick={() => setLayersModalVisible(false)}
        >
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="feature-header" style={{ marginBottom: 8 }}>
              <strong style={{ fontSize: 18 }}>Calques & Fonds de carte</strong>
              <button
                type="button"
                className="close-btn"
                onClick={() => setLayersModalVisible(false)}
              >
                ✕
              </button>
            </div>

            <div className="basemap-grid">
              {Object.values(basemapsMap).map((bm) => (
                <button
                  type="button"
                  key={bm.id}
                  className={`basemap-btn ${
                    settings.basemap === bm.id ? 'active' : ''
                  }`}
                  onClick={() => updateSetting('basemap', bm.id)}
                >
                  <span style={{ fontSize: 20 }}>{bm.icon}</span>
                  <span style={{ fontSize: 12.5 }}>{bm.label}</span>
                  <span style={{ fontSize: 10, color: '#9E9E9E', fontWeight: 500 }}>
                    {bm.sublabel}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="sheet-row"
              style={{
                width: '100%',
                textAlign: 'left',
                background: hasCopernicusId
                  ? 'rgba(46, 125, 50, 0.22)'
                  : '#1C2420',
                borderColor: hasCopernicusId ? '#66BB6A' : '#33523B',
                color: '#A5D6A7',
              }}
              onClick={ouvrirConfigSentinel}
            >
              <span>
                {hasCopernicusId
                  ? '🛰️ Copernicus CDSE connecté (modifier)'
                  : '🛰️ Activer Sentinel-2 récent (Copernicus)'}
              </span>
              <span>›</span>
            </button>

            <label className="sheet-row">
              <span>🌿 Indice végétation NDVI (Sentinel-2)</span>
              <input
                type="checkbox"
                checked={Boolean(settings.showNdvi && hasCopernicusId)}
                onChange={(e) => basculerNdvi(e.target.checked)}
              />
            </label>

            <label className="sheet-row">
              <span>⛰️ Ombrage du relief</span>
              <input
                type="checkbox"
                checked={settings.showRelief}
                onChange={(e) => updateSetting('showRelief', e.target.checked)}
              />
            </label>

            {onOpenRegions && (
              <button
                type="button"
                className="btn-primary"
                style={{
                  marginTop: 10,
                  background: '#1B3A20',
                  border: '1px solid #66BB6A',
                  color: '#E8F5E9',
                  padding: 10,
                }}
                onClick={() => {
                  setLayersModalVisible(false);
                  onOpenRegions();
                }}
              >
                🗺️ Région active : {activeRegionName} (changer)
              </button>
            )}

            {onOpenTerritories && (
              <button
                type="button"
                className="btn-primary"
                style={{
                  marginTop: 8,
                  background: '#FFA726',
                  color: '#181818',
                  padding: 10,
                }}
                onClick={() => {
                  setLayersModalVisible(false);
                  onOpenTerritories();
                }}
              >
                📐 Voir mes territoires ({savedTerritories.length})
              </button>
            )}

            <label className="sheet-row">
              <span>🌲 Zones écoforestières (IQH)</span>
              <input
                type="checkbox"
                checked={settings.showForet}
                onChange={(e) => updateSetting('showForet', e.target.checked)}
              />
            </label>

            <label className="sheet-row">
              <span>🟣 Territoires fauniques (ZEC)</span>
              <input
                type="checkbox"
                checked={settings.showZec}
                onChange={(e) => updateSetting('showZec', e.target.checked)}
              />
            </label>

            <label className="sheet-row">
              <span>📐 Mes territoires enregistrés</span>
              <input
                type="checkbox"
                checked={showMyTerritories}
                onChange={(e) =>
                  updateSetting('showTerritories', e.target.checked)
                }
              />
            </label>

            <label className="sheet-row">
              <span>📍 Mes marqueurs & tracés GPS</span>
              <input
                type="checkbox"
                checked={settings.showMarkers}
                onChange={(e) => updateSetting('showMarkers', e.target.checked)}
              />
            </label>

            <label className="sheet-row">
              <span>🎯 Réticule central</span>
              <input
                type="checkbox"
                checked={settings.showCrosshair}
                onChange={(e) =>
                  updateSetting('showCrosshair', e.target.checked)
                }
              />
            </label>

            <label className="sheet-row">
              <span>🛰️ Bandeau GPS en direct</span>
              <input
                type="checkbox"
                checked={settings.showGpsBar}
                onChange={(e) => updateSetting('showGpsBar', e.target.checked)}
              />
            </label>

            <button
              type="button"
              className="btn-secondary"
              style={{ width: '100%', marginTop: 10, padding: 11 }}
              onClick={() => {
                updateSettingsBatch({ showForet: false, showZec: false });
                setLayersModalVisible(false);
              }}
            >
              👁️ Vue carte pure (masquer forêt & ZEC)
            </button>
          </div>
        </div>
      )}

      {/* TIROIR 2 : ACTIONS TERRAIN */}
      {actionsModalVisible && (
        <div
          className="sheet-backdrop"
          onClick={() => setActionsModalVisible(false)}
        >
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="feature-header" style={{ marginBottom: 8 }}>
              <strong style={{ fontSize: 18 }}>Actions terrain</strong>
              <button
                type="button"
                className="close-btn"
                onClick={() => setActionsModalVisible(false)}
              >
                ✕
              </button>
            </div>

            {[
              {
                icon: '📍',
                title: 'Ajouter un marqueur',
                sub: "Observation, spot d'affût ou caméra",
                onClick: () =>
                  ouvrirCreationMarqueur(
                    settings.showCrosshair
                      ? viewCenter
                      : gpsCoords
                      ? [gpsCoords.lon, gpsCoords.lat]
                      : viewCenter,
                    'observation'
                  ),
              },
              {
                icon: '🎯',
                title: 'Bête récoltée',
                sub: "Enregistrer le lieu exact, l'espèce et l'heure",
                onClick: () =>
                  ouvrirCreationMarqueur(
                    settings.showCrosshair
                      ? viewCenter
                      : gpsCoords
                      ? [gpsCoords.lon, gpsCoords.lat]
                      : viewCenter,
                    'recolte'
                  ),
              },
              {
                icon: '📐',
                title: 'Créer un territoire (cadre ou tracé GPS)',
                sub: 'Cadre fixe ou périmètre en marchant + résumé écologique',
                onClick: () => {
                  setActionsModalVisible(false);
                  setSelectedMarker(null);
                  setSelectedFeature(null);
                  setSelectedTerritoire(null);
                  setIsMeasuring(false);
                  setZoneCreateMode('box');
                  setZoneTrackPoints([]);
                  setIsPickingZone(true);
                },
              },
              {
                icon: '🥾',
                title: isRecordingTrack
                  ? 'Arrêter et sauvegarder le tracé GPS'
                  : 'Démarrer un tracé GPS',
                sub: isRecordingTrack
                  ? `En cours : ${formatDistance(activeTrackDistance)}`
                  : 'Enregistre ton parcours en direct',
                onClick: () => {
                  if (isRecordingTrack) {
                    setActionsModalVisible(false);
                    ouvrirSauvegardeTrace();
                  } else {
                    demarrerTraceGPS();
                  }
                },
              },
              ...(onOpenMarkersList
                ? [
                    {
                      icon: '📋',
                      title: 'Gérer mes marqueurs & tracés',
                      sub: `${markers.length} marqueurs • ${savedTracks.length} tracés`,
                      onClick: () => {
                        setActionsModalVisible(false);
                        onOpenMarkersList();
                      },
                    },
                  ]
                : []),
              {
                icon: '🧭',
                title: 'Boussole & guidage azimut',
                sub: navTarget
                  ? `Guidage actif : ${navTarget.titre}`
                  : 'Cadran magnétique et visée de cap',
                onClick: () => {
                  setActionsModalVisible(false);
                  setCompassModalVisible(true);
                },
              },
              {
                icon: '📏',
                title: 'Mesurer une distance',
                sub: 'Trace une ligne entre plusieurs points sur la carte',
                onClick: () => {
                  setActionsModalVisible(false);
                  setSelectedMarker(null);
                  setSelectedFeature(null);
                  setSelectedTerritoire(null);
                  setIsMeasuring(true);
                  setMeasurePoints([]);
                },
              },
              {
                icon: '🖼️',
                title: 'Exporter la carte en image',
                sub: 'Télécharge une image PNG de la vue actuelle',
                onClick: exporterCarteImage,
              },
            ].map((act) => (
              <button
                type="button"
                key={act.title}
                className="sheet-row"
                style={{ width: '100%', textAlign: 'left', color: '#FFFFFF' }}
                onClick={act.onClick}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 20 }}>{act.icon}</span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{act.title}</div>
                    <div
                      style={{
                        fontSize: 11.5,
                        color: '#9E9E9E',
                        fontWeight: 400,
                      }}
                    >
                      {act.sub}
                    </div>
                  </div>
                </div>
                <span style={{ color: '#777777', fontSize: 20 }}>›</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MODALE 3 : AJOUT / ÉDITION MARQUEUR */}
      {markerModalVisible && (
        <div
          className="sheet-backdrop"
          onClick={() => setMarkerModalVisible(false)}
        >
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="feature-header" style={{ marginBottom: 10 }}>
              <strong style={{ fontSize: 18 }}>
                {editingMarkerId
                  ? 'Modifier le marqueur'
                  : 'Nouveau marqueur terrain'}
              </strong>
              <button
                type="button"
                className="close-btn"
                onClick={() => setMarkerModalVisible(false)}
              >
                ✕
              </button>
            </div>

            <div className="card-dark" style={{ padding: 10 }}>
              <div
                style={{
                  color: '#A5D6A7',
                  fontSize: 13,
                  fontWeight: 700,
                  marginBottom: 7,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                📍 {formatDMSPair(draftCoord[1], draftCoord[0])}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {gpsCoords && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setDraftCoord([gpsCoords.lon, gpsCoords.lat])}
                  >
                    Ma pos. GPS
                  </button>
                )}
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setDraftCoord(viewCenter)}
                >
                  Centre carte
                </button>
              </div>
            </div>

            <label className="field-label">Type de marqueur</label>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 6,
                marginBottom: 10,
              }}
            >
              {Object.values(MARKER_TYPES).map((t) => {
                const actif = draftType === t.id;
                return (
                  <button
                    type="button"
                    key={t.id}
                    className="basemap-btn"
                    style={
                      actif
                        ? {
                            background: `${t.color}33`,
                            borderColor: t.color,
                            color: '#FFFFFF',
                          }
                        : undefined
                    }
                    onClick={() => setDraftType(t.id)}
                  >
                    <span style={{ fontSize: 19 }}>{t.icon}</span>
                    <span style={{ fontSize: 11 }}>{t.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {(draftType === 'observation' || draftType === 'recolte') && (
              <>
                <label className="field-label">Espèce observée</label>
                <div
                  className="h-scroll-row"
                  style={{ paddingTop: 0, marginBottom: 8 }}
                >
                  {especes.map((e) => {
                    const sp = SPECIES_SYMBOLS[e.id] || {
                      icon: '🐾',
                      color: '#2E7D32',
                    };
                    const actif = draftSpeciesId === e.id;
                    return (
                      <button
                        type="button"
                        key={e.id}
                        className="pill-chip"
                        style={
                          actif
                            ? {
                                background: `${sp.color}38`,
                                borderColor: sp.color,
                                color: '#FFFFFF',
                              }
                            : undefined
                        }
                        onClick={() => setDraftSpeciesId(e.id)}
                      >
                        {sp.icon} {e.nom}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {draftType === 'observation' && (
              <>
                <label className="field-label">Type d'indice</label>
                <div className="tag-row" style={{ marginBottom: 10 }}>
                  {INDICES_OBSERVATION.map((ind) => (
                    <button
                      type="button"
                      key={ind}
                      className={`pill-chip ${draftIndice === ind ? 'active' : ''}`}
                      style={{ padding: '6px 10px', fontSize: 12 }}
                      onClick={() => setDraftIndice(ind)}
                    >
                      {ind}
                    </button>
                  ))}
                </div>
              </>
            )}

            {draftType === 'camera' && (
              <>
                <label className="field-label">Orientation de la caméra</label>
                <div className="tag-row" style={{ marginBottom: 10 }}>
                  {ORIENTATIONS_CAMERA.map((dir) => (
                    <button
                      type="button"
                      key={dir}
                      className={`pill-chip ${
                        draftOrientation === dir ? 'active' : ''
                      }`}
                      style={{ padding: '6px 12px', fontSize: 12 }}
                      onClick={() => setDraftOrientation(dir)}
                    >
                      {dir}
                    </button>
                  ))}
                </div>
              </>
            )}

            <label className="field-label">Photo terrain (locale)</label>
            {draftPhotoUri ? (
              <div className="card-dark" style={{ padding: 8 }}>
                <img
                  src={draftPhotoUri}
                  alt="Aperçu"
                  style={{
                    width: '100%',
                    height: 140,
                    objectFit: 'cover',
                    borderRadius: 8,
                    marginBottom: 8,
                    display: 'block',
                  }}
                />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ flex: 1 }}
                    onClick={() => cameraInputRef.current?.click()}
                  >
                    📷 Reprendre
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ flex: 1 }}
                    onClick={() => galleryInputRef.current?.click()}
                  >
                    🖼️ Galerie
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => setDraftPhotoUri(null)}
                  >
                    ✕
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1, padding: 10 }}
                  onClick={() => cameraInputRef.current?.click()}
                >
                  📷 Prendre une photo
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1, padding: 10 }}
                  onClick={() => galleryInputRef.current?.click()}
                >
                  🖼️ Galerie
                </button>
              </div>
            )}

            <label className="field-label">Titre (optionnel)</label>
            <input
              className="text-input"
              placeholder="Laisse vide pour un titre automatique"
              value={draftTitre}
              onChange={(e) => setDraftTitre(e.target.value)}
            />

            <label className="field-label">Notes de terrain</label>
            <textarea
              className="text-input text-area"
              placeholder="Indices, vent dominant, batterie caméra..."
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
            />

            <button
              type="button"
              className="btn-primary"
              onClick={enregistrerMarqueur}
            >
              💾 Enregistrer le marqueur
            </button>
          </div>
        </div>
      )}

      {/* MODALE 4 : SAUVEGARDER LE TRACÉ GPS */}
      {saveTrackModalVisible && (
        <div
          className="center-modal-backdrop"
          onClick={() => setSaveTrackModalVisible(false)}
        >
          <div
            className="center-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-title">Enregistrer le tracé GPS</div>
            <p style={{ color: '#80DEEA', fontSize: 13, marginBottom: 12 }}>
              Distance : {formatDistance(activeTrackDistance)} •{' '}
              {activeTrackPoints.length} points enregistrés
            </p>
            <input
              className="text-input"
              value={trackNameInput}
              onChange={(e) => setTrackNameInput(e.target.value)}
              placeholder="Nom du tracé"
            />
            <button
              type="button"
              className="btn-primary"
              onClick={sauvegarderTraceGPS}
            >
              Sauvegarder
            </button>
            <button
              type="button"
              className="btn-text-muted"
              style={{ color: '#EF9A9A' }}
              onClick={abandonnerTraceGPS}
            >
              Abandonner ce tracé
            </button>
          </div>
        </div>
      )}

      {/* MODALE 5 : RÉSUMÉ ÉCOLOGIQUE & SAUVEGARDE DU TERRITOIRE */}
      {zoneSaveModalVisible && pendingZoneGeom && (
        <div
          className="center-modal-backdrop"
          onClick={() => setZoneSaveModalVisible(false)}
        >
          <div
            className="center-modal-card"
            style={{ maxHeight: '86dvh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-title">
              {pendingZoneGeom.mode === 'gps_track'
                ? '🥾 Résumé de ton territoire'
                : '📐 Résumé du territoire'}
            </div>

            {/* Bloc résumé écologique */}
            <div
              style={{
                background: '#161B17',
                border: '1px solid #2E4A32',
                borderRadius: 10,
                padding: 11,
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  color: '#FFCA28',
                  fontSize: 13.5,
                  fontWeight: 800,
                  marginBottom: 6,
                }}
              >
                📏 Superficie : {pendingZoneGeom.areaKm2} km² (
                {pendingZoneGeom.areaHa} ha)
              </div>

              {pendingEcoSummary?.essencesPrincipales?.length > 0 ? (
                <div style={{ fontSize: 12.5, color: '#D7ECD9', marginBottom: 8 }}>
                  <strong style={{ color: '#81C784' }}>
                    🌲 Essences principales :{' '}
                  </strong>
                  {pendingEcoSummary.essencesPrincipales.join(' • ')}
                </div>
              ) : (
                <div style={{ fontSize: 12, color: '#9E9E9E', marginBottom: 6 }}>
                  Aucun peuplement forestier détecté dans cette zone (vérifie
                  que le calque Forêt est actif et zoomé).
                </div>
              )}

              {pendingEcoSummary?.especesPotentielles?.length > 0 && (
                <div>
                  <div
                    style={{
                      fontSize: 12,
                      color: '#A5D6A7',
                      fontWeight: 700,
                      marginBottom: 5,
                    }}
                  >
                    🦌 Espèces potentielles ({pendingEcoSummary.peuplementsCount}{' '}
                    peuplements analysés) :
                  </div>
                  <div className="tag-row">
                    {pendingEcoSummary.especesPotentielles.map((sp) => (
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

            <label className="field-label">Nom du territoire</label>
            <input
              className="text-input"
              value={zoneNameInput}
              onChange={(e) => setZoneNameInput(e.target.value)}
            />
            <label className="field-label">Notes / accès (optionnel)</label>
            <textarea
              className="text-input text-area"
              value={zoneDescInput}
              onChange={(e) => setZoneDescInput(e.target.value)}
              placeholder="Chemin forestier, coupe récente..."
            />
            <button
              type="button"
              className="btn-primary"
              onClick={enregistrerTerritoire}
            >
              💾 Sauvegarder le territoire
            </button>
            <button
              type="button"
              className="btn-text-muted"
              onClick={() => setZoneSaveModalVisible(false)}
            >
              Retour
            </button>
          </div>
        </div>
      )}

      {/* MODALE 6 : CONFIGURATION SENTINEL-2 (COPERNICUS) */}
      {sentinelModalVisible && (
        <div
          className="sheet-backdrop"
          onClick={() => setSentinelModalVisible(false)}
        >
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="feature-header" style={{ marginBottom: 8 }}>
              <strong style={{ fontSize: 18 }}>
                Sentinel-2 récent (Copernicus)
              </strong>
              <button
                type="button"
                className="close-btn"
                onClick={() => setSentinelModalVisible(false)}
              >
                ✕
              </button>
            </div>
            <p
              style={{
                color: '#CCCCCC',
                fontSize: 13,
                lineHeight: 1.45,
                marginBottom: 12,
              }}
            >
              Colle l'Instance ID de ta configuration gratuite sur{' '}
              <strong style={{ color: '#81C784' }}>
                dataspace.copernicus.eu
              </strong>
              . Laisse vide pour utiliser la mosaïque EOX sans nuages.
            </p>
            <label className="field-label">Copernicus Instance ID</label>
            <input
              className="text-input"
              value={draftInstanceId}
              onChange={(e) => setDraftInstanceId(e.target.value)}
              placeholder="ex. cdab4ba9-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            />
            <label className="field-label">Fenêtre d'images récentes</label>
            <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
              {SENTINEL_WINDOWS.map((w) => (
                <button
                  type="button"
                  key={w.days}
                  className={`pill-chip ${
                    draftDaysWindow === w.days ? 'active' : ''
                  }`}
                  style={{
                    flex: 1,
                    borderRadius: 8,
                    padding: '8px 4px',
                    fontSize: 11.5,
                  }}
                  onClick={() => setDraftDaysWindow(w.days)}
                >
                  {w.label}
                </button>
              ))}
            </div>
            <label className="field-label">Couche True Color (CDSE)</label>
            <input
              className="text-input"
              value={draftTrueColorLayer}
              onChange={(e) => setDraftTrueColorLayer(e.target.value)}
            />
            <label className="field-label">Couche NDVI (CDSE)</label>
            <input
              className="text-input"
              value={draftNdviLayer}
              onChange={(e) => setDraftNdviLayer(e.target.value)}
            />
            <button
              type="button"
              className="btn-primary"
              onClick={sauvegarderConfigSentinel}
            >
              💾 Enregistrer et appliquer
            </button>
          </div>
        </div>
      )}

      {/* VISIONNEUSE PHOTO PLEIN ÉCRAN */}
      {fullPhotoUri && (
        <div
          className="full-photo-backdrop"
          onClick={() => setFullPhotoUri(null)}
        >
          <button
            type="button"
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