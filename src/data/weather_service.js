import { getWeatherCache, saveWeatherCache } from './storage';

export const DEFAULT_LOCATION = {
  id: 'default_latuque',
  label: 'La Tuque (défaut)',
  lat: 47.433,
  lon: -72.783,
};

// Correspondance codes météo WMO -> libellé français + icône
export const decodeWeatherCode = (code) => {
  const c = Number(code);
  if (c === 0) return { label: 'Ciel dégagé', icon: '☀️' };
  if (c === 1) return { label: 'Principalement dégagé', icon: '🌤️' };
  if (c === 2) return { label: 'Partiellement nuageux', icon: '⛅' };
  if (c === 3) return { label: 'Couvert', icon: '☁️' };
  if (c === 45 || c === 48) return { label: 'Brouillard', icon: '🌫️' };
  if ([51, 53, 55].includes(c)) return { label: 'Bruine', icon: '🌦️' };
  if ([56, 57].includes(c)) return { label: 'Bruine verglaçante', icon: '🧊' };
  if ([61, 63, 65].includes(c)) return { label: 'Pluie', icon: '🌧️' };
  if ([66, 67].includes(c)) return { label: 'Pluie verglaçante', icon: '🧊' };
  if ([71, 73, 75, 77].includes(c)) return { label: 'Neige', icon: '❄️' };
  if ([80, 81, 82].includes(c)) return { label: 'Averses de pluie', icon: '🌦️' };
  if ([85, 86].includes(c)) return { label: 'Averses de neige', icon: '🌨️' };
  if ([95, 96, 99].includes(c)) return { label: 'Orage', icon: '⛈️' };
  return { label: 'Conditions variables', icon: '☁️' };
};

// Conversion degrés (0-360) -> point cardinal français
export const degreesToCardinal = (deg) => {
  if (!Number.isFinite(deg)) return '—';
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
};

// Formate l'heure locale depuis une chaîne ISO "YYYY-MM-DDTHH:MM"
export const extractTime = (isoString) => {
  if (!isoString || typeof isoString !== 'string') return '—';
  const parts = isoString.split('T');
  return parts[1] ? parts[1].slice(0, 5) : '—';
};

// Formate une date "YYYY-MM-DD" en libellé court français (ex. "Jeu. 3 déc.")
export const formatForecastDay = (dateStr, index) => {
  if (index === 0) return "Aujourd'hui";
  if (index === 1) return 'Demain';
  if (!dateStr) return '';

  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  const jours = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];
  const mois = [
    'janv.',
    'févr.',
    'mars',
    'avr.',
    'mai',
    'juin',
    'juil.',
    'août',
    'sept.',
    'oct.',
    'nov.',
    'déc.',
  ];
  return `${jours[date.getDay()]} ${d} ${mois[date.getMonth()]}`;
};

// Durée écoulée depuis la dernière mise à jour
export const formatUpdatedAgo = (isoTimestamp) => {
  if (!isoTimestamp) return '';
  const diffMin = Math.max(
    0,
    Math.round((Date.now() - new Date(isoTimestamp).getTime()) / 60000)
  );
  if (diffMin < 1) return "À l'instant";
  if (diffMin < 60) return `Il y a ${diffMin} min`;
  const diffH = Math.round(diffMin / 60);
  if (diffH < 24) return `Il y a ${diffH} h`;
  const diffJ = Math.round(diffH / 24);
  return `Il y a ${diffJ} j`;
};

// Requête Open-Meteo + sauvegarde en cache local par identifiant de lieu
export const fetchWeatherForLocation = async (location) => {
  const lat = Number(location?.lat ?? DEFAULT_LOCATION.lat).toFixed(4);
  const lon = Number(location?.lon ?? DEFAULT_LOCATION.lon).toFixed(4);

  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max` +
    `&timezone=auto&forecast_days=7`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Erreur serveur météo (${response.status})`);
  }

  const raw = await response.json();
  const c = raw.current || {};
  const d = raw.daily || {};

  const days = (d.time || []).map((dateStr, i) => ({
    date: dateStr,
    label: formatForecastDay(dateStr, i),
    weatherCode: d.weather_code?.[i] ?? 0,
    tempMax: Math.round(d.temperature_2m_max?.[i] ?? 0),
    tempMin: Math.round(d.temperature_2m_min?.[i] ?? 0),
    precipSum: Number((d.precipitation_sum?.[i] ?? 0).toFixed(1)),
    precipProb: Math.round(d.precipitation_probability_max?.[i] ?? 0),
    windMax: Math.round(d.wind_speed_10m_max?.[i] ?? 0),
    uvMax: Number((d.uv_index_max?.[i] ?? 0).toFixed(1)),
    sunrise: extractTime(d.sunrise?.[i]),
    sunset: extractTime(d.sunset?.[i]),
  }));

  const payload = {
    locationId: location?.id || DEFAULT_LOCATION.id,
    locationLabel: location?.label || DEFAULT_LOCATION.label,
    lat: Number(lat),
    lon: Number(lon),
    fetchedAt: new Date().toISOString(),
    current: {
      temp: Math.round(c.temperature_2m ?? 0),
      apparentTemp: Math.round(c.apparent_temperature ?? 0),
      humidity: Math.round(c.relative_humidity_2m ?? 0),
      precipitation: Number((c.precipitation ?? 0).toFixed(1)),
      pressure: Math.round(c.surface_pressure ?? 0),
      windSpeed: Math.round(c.wind_speed_10m ?? 0),
      windGusts: Math.round(c.wind_gusts_10m ?? 0),
      windDirection: Math.round(c.wind_direction_10m ?? 0),
      weatherCode: c.weather_code ?? 0,
    },
    days,
  };

  // Stocke le cache indexé par locationId pour garder plusieurs secteurs hors-ligne
  const existingCache = (await getWeatherCache()) || {};
  const nextCache =
    existingCache && typeof existingCache === 'object' && !existingCache.current
      ? { ...existingCache, [payload.locationId]: payload }
      : { [payload.locationId]: payload };

  await saveWeatherCache(nextCache);
  return payload;
};

// Récupère les données en cache pour un lieu (ou le dernier cache disponible)
export const loadCachedWeather = async (locationId) => {
  const cache = await getWeatherCache();
  if (!cache || typeof cache !== 'object') return null;
  if (cache[locationId]) return cache[locationId];
  const values = Object.values(cache).filter((v) => v && v.current);
  return values.length > 0 ? values[0] : null;
};