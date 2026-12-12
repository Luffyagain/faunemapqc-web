import { useCallback, useEffect, useMemo, useState } from 'react';
import { getTerritories } from '../data/storage';
import {
  decodeWeatherCode,
  DEFAULT_LOCATION,
  degreesToCardinal,
  fetchWeatherForLocation,
  formatUpdatedAgo,
  loadCachedWeather,
} from '../data/weather_service';

export default function WeatherScreen({ activeTerritoryId }) {
  const [locations, setLocations] = useState([DEFAULT_LOCATION]);
  const [selectedLocId, setSelectedLocId] = useState(DEFAULT_LOCATION.id);

  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isOfflineFallback, setIsOfflineFallback] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let mounted = true;

    (async () => {
      const list = [];

      // Tente de récupérer la position GPS du navigateur (timeout court)
      if (navigator.geolocation) {
        try {
          const pos = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: false,
              timeout: 4500,
              maximumAge: 300000,
            });
          });
          if (pos?.coords) {
            list.push({
              id: 'gps',
              label: 'Ma position GPS',
              lat: pos.coords.latitude,
              lon: pos.coords.longitude,
            });
          }
        } catch {
          // GPS ignoré si refusé ou indisponible
        }
      }

      const zones = await getTerritories();
      for (const z of zones) {
        if (Array.isArray(z.center) && z.center.length >= 2) {
          list.push({
            id: z.id,
            label: z.nom,
            lat: z.center[1],
            lon: z.center[0],
          });
        }
      }

      list.push(DEFAULT_LOCATION);

      if (!mounted) return;
      setLocations(list);

      if (activeTerritoryId && list.some((l) => l.id === activeTerritoryId)) {
        setSelectedLocId(activeTerritoryId);
      } else {
        setSelectedLocId(list[0].id);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [activeTerritoryId]);

  const activeLocation = useMemo(
    () => locations.find((l) => l.id === selectedLocId) || locations[0],
    [locations, selectedLocId]
  );

  const chargerMeteo = useCallback(
    async (isManualRefresh = false) => {
      if (!activeLocation) return;

      if (isManualRefresh) setRefreshing(true);
      else setLoading(true);
      setErrorMsg('');

      const cached = await loadCachedWeather(activeLocation.id);
      if (cached && cached.locationId === activeLocation.id) {
        setWeather(cached);
      }

      try {
        const fresh = await fetchWeatherForLocation(activeLocation);
        setWeather(fresh);
        setIsOfflineFallback(false);
      } catch {
        if (cached) {
          setWeather(cached);
          setIsOfflineFallback(true);
        } else {
          setWeather(null);
          setErrorMsg(
            "Impossible de joindre le service météo. Connecte-toi une fois avant ton départ pour mettre les prévisions en cache."
          );
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [activeLocation]
  );

  useEffect(() => {
    chargerMeteo(false);
  }, [chargerMeteo]);

  const currentInfo = weather
    ? decodeWeatherCode(weather.current.weatherCode)
    : null;
  const today = weather?.days?.[0] || null;

  return (
    <div className="screen-column">
      <div className="screen-header">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div>
            <div className="screen-title">Météo terrain</div>
            <div className="screen-subtitle" style={{ marginBottom: 0 }}>
              {weather
                ? `${weather.locationLabel} • ${formatUpdatedAgo(
                    weather.fetchedAt
                  )}`
                : activeLocation?.label || 'Chargement...'}
            </div>
          </div>

          <button
            className="edit-btn"
            style={{ padding: '7px 11px' }}
            onClick={() => chargerMeteo(true)}
            disabled={refreshing || loading}
          >
            {refreshing ? '...' : '↻ Actualiser'}
          </button>
        </div>

        <div className="h-scroll-row">
          {locations.map((loc) => (
            <button
              key={loc.id}
              className={`pill-chip ${
                loc.id === selectedLocId ? 'active' : ''
              }`}
              onClick={() => setSelectedLocId(loc.id)}
            >
              {loc.id === 'gps'
                ? '📍 '
                : loc.id === DEFAULT_LOCATION.id
                ? '🌲 '
                : '📐 '}
              {loc.label}
            </button>
          ))}
        </div>
      </div>

      <div className="screen-scroll">
        {isOfflineFallback && (
          <div
            className="card-dark"
            style={{
              backgroundColor: 'rgba(255, 167, 38, 0.14)',
              borderColor: '#FFA726',
              color: '#FFCA28',
              fontSize: 12,
            }}
          >
            📡 Mode hors-ligne — Affichage des dernières prévisions enregistrées
            ({formatUpdatedAgo(weather?.fetchedAt)}).
          </div>
        )}

        {loading && !weather ? (
          <div
            style={{
              padding: '60px 0',
              textAlign: 'center',
              color: '#AAAAAA',
              fontSize: 13.5,
            }}
          >
            Récupération des conditions météo...
          </div>
        ) : errorMsg && !weather ? (
          <div className="card-dark" style={{ textAlign: 'center', padding: 18 }}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>
              Météo indisponible hors réseau
            </div>
            <p
              style={{
                color: '#B0B0B0',
                fontSize: 13,
                lineHeight: 1.45,
                marginBottom: 14,
              }}
            >
              {errorMsg}
            </p>
            <button
              className="btn-primary"
              style={{ width: 'auto', padding: '10px 20px' }}
              onClick={() => chargerMeteo(false)}
            >
              Réessayer
            </button>
          </div>
        ) : weather ? (
          <>
            {/* Carte principale */}
            <div className="hero-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: 44, fontWeight: 800 }}>
                    {weather.current.temp}°C
                  </div>
                  <div
                    style={{
                      color: '#A5D6A7',
                      fontSize: 16,
                      fontWeight: 700,
                      marginTop: 2,
                    }}
                  >
                    {currentInfo.label}
                  </div>
                  <div style={{ color: '#BDBDBD', fontSize: 12.5, marginTop: 4 }}>
                    Ressenti {weather.current.apparentTemp}°C
                    {today
                      ? ` • Min ${today.tempMin}° / Max ${today.tempMax}°`
                      : ''}
                  </div>
                </div>
                <div style={{ fontSize: 54 }}>{currentInfo.icon}</div>
              </div>

              <div className="wind-strip">
                <div>
                  <div style={{ color: '#8EA690', fontSize: 10, fontWeight: 700 }}>
                    VENT
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 3 }}>
                    {weather.current.windSpeed} km/h
                  </div>
                </div>
                <div
                  style={{
                    borderLeft: '1px solid #2E3D30',
                    borderRight: '1px solid #2E3D30',
                  }}
                >
                  <div style={{ color: '#8EA690', fontSize: 10, fontWeight: 700 }}>
                    DIRECTION
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 3 }}>
                    {degreesToCardinal(weather.current.windDirection)} (
                    {weather.current.windDirection}°)
                  </div>
                </div>
                <div>
                  <div style={{ color: '#8EA690', fontSize: 10, fontWeight: 700 }}>
                    RAFALES
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 3 }}>
                    {weather.current.windGusts} km/h
                  </div>
                </div>
              </div>
            </div>

            {/* Indicateurs terrain */}
            <h2 className="section-title">Conditions détaillées</h2>
            <div className="metrics-grid-2">
              <div className="metric-card">
                <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
                  💧 Humidité
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, marginTop: 4 }}>
                  {weather.current.humidity} %
                </div>
              </div>
              <div className="metric-card">
                <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
                  🧭 Pression
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, marginTop: 4 }}>
                  {weather.current.pressure} hPa
                </div>
              </div>
              <div className="metric-card">
                <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
                  🌧️ Précipitations (jour)
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, marginTop: 4 }}>
                  {today
                    ? `${today.precipSum} mm (${today.precipProb}%)`
                    : '0 mm'}
                </div>
              </div>
              <div className="metric-card">
                <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
                  ☀️ Indice UV max
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, marginTop: 4 }}>
                  {today ? today.uvMax : '—'}
                </div>
              </div>
              {today && (
                <>
                  <div className="metric-card">
                    <div
                      className="muted"
                      style={{ fontSize: 12, fontWeight: 600 }}
                    >
                      🌅 Lever du soleil
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 800, marginTop: 4 }}>
                      {today.sunrise}
                    </div>
                  </div>
                  <div className="metric-card">
                    <div
                      className="muted"
                      style={{ fontSize: 12, fontWeight: 600 }}
                    >
                      🌇 Coucher du soleil
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 800, marginTop: 4 }}>
                      {today.sunset}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Prévisions sur 7 jours */}
            <h2 className="section-title">Prévisions sur 7 jours</h2>
            <div className="card-dark" style={{ padding: '4px 12px' }}>
              {weather.days.map((day) => {
                const info = decodeWeatherCode(day.weatherCode);
                return (
                  <div key={day.date} className="forecast-row">
                    <span
                      style={{
                        flex: 1.3,
                        fontSize: 13.5,
                        fontWeight: 600,
                      }}
                    >
                      {day.label}
                    </span>
                    <span
                      style={{
                        width: 64,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <span style={{ fontSize: 18 }}>{info.icon}</span>
                      <span
                        style={{
                          color: '#4FC3F7',
                          fontSize: 11.5,
                          fontWeight: 700,
                        }}
                      >
                        {day.precipProb > 0 ? `${day.precipProb}%` : ''}
                      </span>
                    </span>
                    <span
                      style={{
                        width: 62,
                        color: '#9E9E9E',
                        fontSize: 11.5,
                        textAlign: 'right',
                      }}
                    >
                      {day.windMax} km/h
                    </span>
                    <span
                      style={{
                        width: 72,
                        textAlign: 'right',
                        fontSize: 13.5,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      <span style={{ color: '#90CAF9', fontWeight: 600 }}>
                        {day.tempMin}°
                      </span>
                      {' / '}
                      <strong style={{ color: '#FFFFFF' }}>{day.tempMax}°</strong>
                    </span>
                  </div>
                );
              })}
            </div>

            <div
              className="card-dark"
              style={{
                background: '#181818',
                color: '#8E8E8E',
                fontSize: 11,
                lineHeight: 1.45,
              }}
            >
              Données météorologiques fournies par Open-Meteo (licence CC BY
              4.0). En milieu forestier, les conditions locales peuvent évoluer
              rapidement : vérifie toujours les bulletins officiels avant une
              sortie prolongée.
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}