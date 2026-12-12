const toRad = (deg) => (deg * Math.PI) / 180;
const toDeg = (rad) => (rad * 180) / Math.PI;

const CARDINAUX_16 = [
  'N', 'NNE', 'NE', 'ENE',
  'E', 'ESE', 'SE', 'SSE',
  'S', 'SSO', 'SO', 'OSO',
  'O', 'ONO', 'NO', 'NNO',
];

/**
 * Calcule l'azimut initial (0° à 359°, Nord = 0°) entre deux points GPS.
 */
export function calculerAzimut(lat1, lon1, lat2, lon2) {
  if (
    !Number.isFinite(lat1) ||
    !Number.isFinite(lon1) ||
    !Number.isFinite(lat2) ||
    !Number.isFinite(lon2)
  ) {
    return 0;
  }
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const dLon = toRad(lon2 - lon1);

  const y = Math.sin(dLon) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLon);

  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

/**
 * Convertit un angle en degrés vers un point cardinal (16 directions).
 */
export function degresVersCardinal(deg) {
  if (!Number.isFinite(deg)) return '--';
  const norm = ((deg % 360) + 360) % 360;
  const idx = Math.round(norm / 22.5) % 16;
  return CARDINAUX_16[idx];
}

/**
 * Formate un cap sur 3 chiffres (ex: 42 -> "042°").
 */
export function formatCap(deg) {
  if (!Number.isFinite(deg)) return '---°';
  const norm = Math.round(((deg % 360) + 360) % 360) % 360;
  return `${String(norm).padStart(3, '0')}°`;
}

/**
 * Retourne l'angle signé (-180° à +180°) pour tourner du cap actuel vers l'azimut cible.
 * Positif = tourner à droite, Négatif = tourner à gauche.
 */
export function angleRelatif(azimutCible, capActuel) {
  if (!Number.isFinite(azimutCible) || !Number.isFinite(capActuel)) return 0;
  const normTarget = ((azimutCible % 360) + 360) % 360;
  const normCap = ((capActuel % 360) + 360) % 360;
  return ((normTarget - normCap + 540) % 360) - 180;
}

/**
 * Lissage circulaire du cap pour éviter que l'aiguille tremble en forêt
 * (gère proprement le passage 359° <-> 0°).
 */
export function lisserCap(prevDeg, nextDeg, alpha = 0.25) {
  if (!Number.isFinite(prevDeg)) return ((nextDeg % 360) + 360) % 360;
  if (!Number.isFinite(nextDeg)) return prevDeg;
  const normPrev = ((prevDeg % 360) + 360) % 360;
  const normNext = ((nextDeg % 360) + 360) % 360;
  const diff = ((normNext - normPrev + 540) % 360) - 180;
  return (normPrev + diff * alpha + 360) % 360;
}

/**
 * Estime le temps de marche en terrain forestier (~3,5 km/h par défaut).
 */
export function estimerTempsMarche(distanceM, vitesseKmh = 3.5) {
  if (!Number.isFinite(distanceM) || distanceM < 15) return 'Sur place';
  const minutes = Math.max(1, Math.round((distanceM / 1000 / vitesseKmh) * 60));
  if (minutes < 60) return `~${minutes} min`;
  const heures = Math.floor(minutes / 60);
  const resteMin = minutes % 60;
  return resteMin > 0 ? `~${heures} h ${String(resteMin).padStart(2, '0')}` : `~${heures} h`;
}

/**
 * Indique une consigne de direction simple par rapport à l'axe du téléphone.
 */
export function consigneDirection(deltaDeg) {
  const abs = Math.abs(deltaDeg);
  if (abs <= 12) return 'Tout droit';
  if (abs <= 45) return deltaDeg > 0 ? 'Légèrement à droite' : 'Légèrement à gauche';
  if (abs <= 135) return deltaDeg > 0 ? 'À droite' : 'À gauche';
  return 'Demi-tour';
}