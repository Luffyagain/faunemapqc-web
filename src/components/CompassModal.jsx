import { useMemo } from 'react';
import {
  distanceMetres,
  formatDistance,
  formatDMSPair,
} from '../data/markers_config';
import {
  angleRelatif,
  calculerAzimut,
  consigneDirection,
  degresVersCardinal,
  estimerTempsMarche,
  formatCap,
} from '../data/navigation_utils';

const TICKS = Array.from({ length: 36 }, (_, i) => i * 10);
const DIAL_SIZE = 248;

export default function CompassModal({
  visible,
  onClose,
  heading,
  gpsCoords,
  navTarget,
  onStopNavigation,
  needsCompassPermission,
  onRequestCompassPermission,
}) {
  const capValide = Number.isFinite(heading);
  const capAffiche = capValide ? heading : 0;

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
    const delta = capValide ? angleRelatif(azimut, capAffiche) : 0;
    const aligne = capValide && Math.abs(delta) <= 15;
    const arrive = distM <= 15;
    return { distM, azimut, delta, aligne, arrive };
  }, [navTarget, gpsCoords, capValide, capAffiche]);

  if (!visible) return null;

  const guideColor = navMetrics?.aligne ? '#66BB6A' : '#FFA726';

  return (
    <div className="full-modal" style={{ zIndex: 65 }}>
      <div
        className="screen-scroll"
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          paddingTop: 'calc(18px + env(safe-area-inset-top))',
          paddingBottom: 'calc(20px + env(safe-area-inset-bottom))',
          gap: 14,
        }}
      >
        <div className="feature-header">
          <div>
            <div style={{ color: '#FFFFFF', fontSize: 20, fontWeight: 800 }}>
              🧭 Boussole terrain
            </div>
            <div
              style={{
                color: '#81C784',
                fontSize: 12.5,
                fontWeight: 600,
                marginTop: 2,
              }}
            >
              {navTarget
                ? `Guidage : ${navTarget.titre}`
                : 'Orientation magnétique / Nord vrai'}
            </div>
          </div>
          <button
            type="button"
            className="close-btn"
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              background: '#1E1E1E',
              border: '1px solid #383838',
              fontSize: 16,
            }}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {needsCompassPermission && !capValide && (
          <button
            type="button"
            className="btn-primary"
            style={{ background: '#E65100' }}
            onClick={onRequestCompassPermission}
          >
            🧭 Activer le capteur boussole (Safari iOS)
          </button>
        )}

        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              fontSize: 42,
              fontWeight: 800,
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: 1,
            }}
          >
            {capValide ? formatCap(capAffiche) : '---°'}
          </div>
          <div style={{ color: '#A5D6A7', fontSize: 16, fontWeight: 700 }}>
            {capValide
              ? degresVersCardinal(capAffiche)
              : 'Capteur indisponible sur cet appareil'}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: 0,
              height: 0,
              borderLeft: '9px solid transparent',
              borderRight: '9px solid transparent',
              borderBottom: '14px solid #FF7043',
              marginBottom: 4,
            }}
          />

          <div
            style={{
              position: 'relative',
              width: DIAL_SIZE,
              height: DIAL_SIZE,
              borderRadius: '50%',
              background: '#1A1E1B',
              border: '2.5px solid #2E4A32',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                transform: `rotate(${-capAffiche}deg)`,
                transition: 'transform 80ms linear',
              }}
            >
              {TICKS.map((deg) => {
                const isMajor = deg % 90 === 0;
                const isMid = deg % 30 === 0 && !isMajor;
                return (
                  <div
                    key={deg}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: DIAL_SIZE / 2 - 1,
                      width: 2,
                      height: DIAL_SIZE,
                      transform: `rotate(${deg}deg)`,
                      display: 'flex',
                      justifyContent: 'center',
                    }}
                  >
                    <div
                      style={{
                        marginTop: 5,
                        width: deg === 0 ? 3.5 : isMajor ? 2.5 : isMid ? 2 : 1.5,
                        height: deg === 0 ? 16 : isMajor ? 14 : isMid ? 11 : 7,
                        background:
                          deg === 0
                            ? '#EF5350'
                            : isMajor
                            ? '#E0E0E0'
                            : isMid
                            ? '#8E8E8E'
                            : '#555555',
                      }}
                    />
                  </div>
                );
              })}

              <div
                style={{
                  position: 'absolute',
                  top: 22,
                  left: DIAL_SIZE / 2 - 14,
                  width: 28,
                  height: 28,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span
                  style={{
                    color: '#EF5350',
                    fontSize: 20,
                    fontWeight: 800,
                    transform: `rotate(${capAffiche}deg)`,
                    display: 'inline-block',
                  }}
                >
                  N
                </span>
              </div>

              <div
                style={{
                  position: 'absolute',
                  right: 22,
                  top: DIAL_SIZE / 2 - 14,
                  width: 28,
                  height: 28,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span
                  style={{
                    color: '#E0E0E0',
                    fontSize: 18,
                    fontWeight: 800,
                    transform: `rotate(${capAffiche}deg)`,
                    display: 'inline-block',
                  }}
                >
                  E
                </span>
              </div>

              <div
                style={{
                  position: 'absolute',
                  bottom: 22,
                  left: DIAL_SIZE / 2 - 14,
                  width: 28,
                  height: 28,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span
                  style={{
                    color: '#E0E0E0',
                    fontSize: 18,
                    fontWeight: 800,
                    transform: `rotate(${capAffiche}deg)`,
                    display: 'inline-block',
                  }}
                >
                  S
                </span>
              </div>

              <div
                style={{
                  position: 'absolute',
                  left: 22,
                  top: DIAL_SIZE / 2 - 14,
                  width: 28,
                  height: 28,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span
                  style={{
                    color: '#E0E0E0',
                    fontSize: 18,
                    fontWeight: 800,
                    transform: `rotate(${capAffiche}deg)`,
                    display: 'inline-block',
                  }}
                >
                  O
                </span>
              </div>

              {navMetrics && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: DIAL_SIZE / 2 - 7,
                    width: 14,
                    height: DIAL_SIZE,
                    transform: `rotate(${navMetrics.azimut}deg)`,
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  <div
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      background: guideColor,
                      border: '2px solid #FFFFFF',
                      marginTop: -6,
                    }}
                  />
                </div>
              )}
            </div>

            {navMetrics ? (
              <div
                style={{
                  position: 'relative',
                  width: 100,
                  height: 100,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `rotate(${navMetrics.delta}deg)`,
                }}
              >
                <div
                  style={{
                    width: 0,
                    height: 0,
                    borderLeft: '12px solid transparent',
                    borderRight: '12px solid transparent',
                    borderBottom: `22px solid ${guideColor}`,
                    marginBottom: -2,
                  }}
                />
                <div
                  style={{
                    width: 6,
                    height: 40,
                    background: guideColor,
                    borderBottomLeftRadius: 3,
                    borderBottomRightRadius: 3,
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background: '#FFFFFF',
                    border: '2.5px solid #121212',
                  }}
                />
              </div>
            ) : (
              <div
                style={{
                  position: 'relative',
                  width: 36,
                  height: 36,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    width: 32,
                    height: 1.5,
                    background: '#4CAF50',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    width: 1.5,
                    height: 32,
                    background: '#4CAF50',
                  }}
                />
                <div
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background: '#FFFFFF',
                    border: '2.5px solid #121212',
                    zIndex: 2,
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {navTarget ? (
          <div
            className="card-dark"
            style={
              navMetrics?.arrive
                ? { borderColor: '#66BB6A', background: '#1A261C' }
                : undefined
            }
          >
            <div className="feature-header" style={{ marginBottom: 10 }}>
              <span style={{ fontSize: 15.5, fontWeight: 700 }}>
                {navTarget.icon ? `${navTarget.icon} ` : '🎯 '}
                {navTarget.titre}
              </span>
              {navMetrics?.arrive && (
                <span
                  style={{
                    background: '#2E7D32',
                    color: '#FFFFFF',
                    fontSize: 11,
                    fontWeight: 800,
                    padding: '3px 8px',
                    borderRadius: 8,
                  }}
                >
                  ARRIVÉ
                </span>
              )}
            </div>

            {navMetrics ? (
              <>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: 8,
                    marginBottom: 10,
                  }}
                >
                  <div
                    style={{
                      background: '#141414',
                      borderRadius: 10,
                      padding: '8px 6px',
                      textAlign: 'center',
                      border: '1px solid #2A2A2A',
                    }}
                  >
                    <div className="muted" style={{ fontSize: 11 }}>
                      Distance
                    </div>
                    <div
                      style={{
                        fontSize: 13.5,
                        fontWeight: 800,
                        marginTop: 2,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {formatDistance(navMetrics.distM)}
                    </div>
                  </div>

                  <div
                    style={{
                      background: '#141414',
                      borderRadius: 10,
                      padding: '8px 6px',
                      textAlign: 'center',
                      border: '1px solid #2A2A2A',
                    }}
                  >
                    <div className="muted" style={{ fontSize: 11 }}>
                      Azimut
                    </div>
                    <div
                      style={{
                        fontSize: 13.5,
                        fontWeight: 800,
                        marginTop: 2,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {formatCap(navMetrics.azimut)}{' '}
                      {degresVersCardinal(navMetrics.azimut)}
                    </div>
                  </div>

                  <div
                    style={{
                      background: '#141414',
                      borderRadius: 10,
                      padding: '8px 6px',
                      textAlign: 'center',
                      border: '1px solid #2A2A2A',
                    }}
                  >
                    <div className="muted" style={{ fontSize: 11 }}>
                      Marche
                    </div>
                    <div
                      style={{
                        fontSize: 13.5,
                        fontWeight: 800,
                        marginTop: 2,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {estimerTempsMarche(navMetrics.distM)}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    textAlign: 'center',
                    color: navMetrics.aligne ? '#81C784' : '#FFCA28',
                    fontSize: 13.5,
                    fontWeight: 700,
                    marginBottom: 10,
                  }}
                >
                  {navMetrics.arrive
                    ? '🎯 Tu es à moins de 15 m de ta cible.'
                    : `Direction : ${consigneDirection(navMetrics.delta)}`}
                </div>
              </>
            ) : (
              <div
                style={{
                  color: '#9E9E9E',
                  fontSize: 13,
                  textAlign: 'center',
                  marginBottom: 10,
                }}
              >
                Active le GPS sur la carte pour calculer l'azimut en direct.
              </div>
            )}

            {onStopNavigation && (
              <button
                type="button"
                className="btn-danger"
                style={{ width: '100%', padding: 10 }}
                onClick={() => {
                  onStopNavigation();
                  onClose();
                }}
              >
                Arrêter le guidage
              </button>
            )}
          </div>
        ) : (
          <div
            style={{
              background: '#1B1F1C',
              borderRadius: 12,
              padding: 14,
              border: '1px solid #2E4A32',
            }}
          >
            <div
              style={{
                color: '#81C784',
                fontSize: 14,
                fontWeight: 700,
                marginBottom: 4,
              }}
            >
              Astuce guidage azimut
            </div>
            <div style={{ color: '#CCCCCC', fontSize: 13, lineHeight: 1.45 }}>
              Touche n'importe quel marqueur sur la carte (ou le viseur central)
              puis choisis « 🧭 Naviguer » pour activer la flèche de direction
              et la distance en direct.
            </div>
          </div>
        )}

        <div
          style={{
            textAlign: 'center',
            color: '#BDBDBD',
            fontSize: 12,
            fontWeight: 600,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {gpsCoords
            ? `📍 ${formatDMSPair(gpsCoords.lat, gpsCoords.lon)} (±${
                gpsCoords.accuracy
              } m)`
            : '📍 Position GPS en attente'}
        </div>
      </div>
    </div>
  );
}