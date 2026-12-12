// Moteur de calcul IQH (Indice de Qualité d'Habitat) par polygone écoforestier MRNF
// Chaque polygone est noté sur 100 à partir de : gr_ess, cl_dens, cl_haut, cl_age, origine, an_origine, co_ter

export const NIVEAUX_IQH = {
  eleve: {
    id: 'eleve',
    label: 'Élevé',
    couleur: '#4CAF50',
    fond: 'rgba(76, 175, 80, 0.18)',
    bordure: '#66BB6A',
  },
  moyen: {
    id: 'moyen',
    label: 'Moyen',
    couleur: '#FFB300',
    fond: 'rgba(255, 179, 0, 0.18)',
    bordure: '#FFCA28',
  },
  faible: {
    id: 'faible',
    label: 'Faible',
    couleur: '#FB8C00',
    fond: 'rgba(251, 140, 0, 0.18)',
    bordure: '#FFA726',
  },
  tres_faible: {
    id: 'tres_faible',
    label: 'Très faible',
    couleur: '#E53935',
    fond: 'rgba(229, 57, 53, 0.16)',
    bordure: '#EF5350',
  },
};

export function niveauDepuisScore(score) {
  if (score >= 70) return NIVEAUX_IQH.eleve;
  if (score >= 45) return NIVEAUX_IQH.moyen;
  if (score >= 22) return NIVEAUX_IQH.faible;
  return NIVEAUX_IQH.tres_faible;
}

const CODES_COUPES = new Set([
  'CT', 'CPR', 'CPRS_U', 'CPRS_BA', 'CPRS_DA', 'CPRS_PA', 'CPRS_T',
  'CPH', 'CPHRS', 'CPT', 'CPPTM_U', 'CPPTM_DIS',
]);
const CODES_PERTURBATIONS_NAT = new Set(['BR', 'CH', 'CHT']);
const CODES_VIEILLE_FORET = new Set(['70', '90', '110', '120', '130', 'VIN', 'VIR']);
const CODES_JEUNE_FORET = new Set(['10', '30', 'JIN', 'JIR']);
const CODES_RESINEUX = new Set([
  'SB', 'SA', 'EN', 'EB', 'EP', 'SE', 'PG', 'PB', 'PR', 'TO', 'TH', 'PU', 'ML', 'PI', 'RE',
]);
const CODES_FEUILLUS = new Set([
  'PE', 'PT', 'PD', 'PA', 'BP', 'BB', 'BG', 'BJ', 'ES', 'EO', 'ER', 'HG', 'CR', 'CG', 'FI', 'FT', 'FE',
]);

const clamp = (val, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(val)));

function extraireCodesEssences(grEss) {
  const clean = String(grEss || '').trim().toUpperCase().replace(/[^A-Z]/g, '');
  if (!clean) return [];
  const codes = [];
  for (let i = 0; i < clean.length; i += 2) {
    codes.push(clean.slice(i, i + 2));
  }
  return codes;
}

function analyserAttributs(props = {}) {
  const codes = extraireCodesEssences(props.gr_ess);
  const dominant = codes[0] || '';
  const dens = String(props.cl_dens || '').trim().toUpperCase();
  const haut = String(props.cl_haut || '').trim().toUpperCase();
  const age = String(props.cl_age || '').trim().toUpperCase();
  const origine = String(props.origine || '').trim().toUpperCase();
  const coTer = String(props.co_ter || '').trim().toUpperCase();
  const anOrigine = parseInt(props.an_origine, 10);
  const anneeCourante = new Date().getFullYear();
  const agePerturbation =
    Number.isFinite(anOrigine) && anOrigine > 1900 && anOrigine <= anneeCourante
      ? anneeCourante - anOrigine
      : null;

  const hasAny = (list) => list.some((c) => codes.includes(c));
  const domIn = (list) => list.includes(dominant);

  const aResineux = codes.some((c) => CODES_RESINEUX.has(c));
  const aFeuillus = codes.some((c) => CODES_FEUILLUS.has(c));
  const estMixte = aResineux && aFeuillus;

  const estEau = coTer === 'EAU';
  const estHumide = ['DH', 'AL', 'INO'].includes(coTer);
  const estEauOuHumide = estEau || estHumide;
  const estOuvertNonForestier = ['DS', 'ANT', 'A', 'DEF'].includes(coTer);

  const estCoupe = CODES_COUPES.has(origine);
  const estBrulisOuChablis = CODES_PERTURBATIONS_NAT.has(origine);
  const estCoupeOuBrulis = estCoupe || estBrulisOuChablis || ['10', '30'].includes(age);
  const estPerturbationRecente =
    (estCoupe || estBrulisOuChablis) && agePerturbation !== null && agePerturbation <= 20;

  return {
    codes,
    dominant,
    dens,
    haut,
    age,
    origine,
    coTer,
    agePerturbation,
    hasAny,
    domIn,
    aResineux,
    aFeuillus,
    estMixte,
    estForestier: codes.length > 0,
    estEau,
    estHumide,
    estEauOuHumide,
    estOuvertNonForestier,
    estCoupe,
    estBrulisOuChablis,
    estCoupeOuBrulis,
    estPerturbationRecente,
    estJeune: CODES_JEUNE_FORET.has(age),
    estVieilleForet: CODES_VIEILLE_FORET.has(age),
    estDense: ['A', 'B'].includes(dens),
    estSemiOuvert: ['C', 'D'].includes(dens),
    estHaut: ['1', '2', '3'].includes(haut),
    estTresHaut: ['1', '2'].includes(haut),
  };
}

function construireResultat(scoreBrut, role, raisons) {
  const score = clamp(scoreBrut);
  const niveau = niveauDepuisScore(score);
  const raisonsUniques = [...new Set(raisons.filter(Boolean))].slice(0, 3);
  return {
    score,
    niveau,
    role: role || 'Habitat secondaire',
    raisons: raisonsUniques,
  };
}

const EVALUATEURS = {
  orignal(a) {
    if (a.estEauOuHumide) {
      return construireResultat(
        a.estHumide ? 78 : 72,
        'Milieu aquatique / estival',
        [a.estHumide ? 'Milieu humide (alimentation estivale)' : 'Plan d’eau / plantes aquatiques']
      );
    }

    const resineuxAbri = ['SB', 'SA', 'EN', 'EB', 'EP', 'SE'];
    const feuillusBrout = ['PE', 'PT', 'BP', 'BB', 'BJ', 'FI', 'ER', 'EO', 'ES'];

    let scoreAbri = 10;
    const raisonsAbri = [];
    if (a.hasAny(resineuxAbri)) {
      scoreAbri += a.domIn(resineuxAbri) ? 35 : 24;
      raisonsAbri.push('Conifères d’abri (sapin/épinette)');
    }
    if (a.estDense) {
      scoreAbri += 25;
      raisonsAbri.push(`Couvert dense (${a.dens})`);
    } else if (a.dens === 'C') {
      scoreAbri += 10;
    }
    if (a.estHaut) {
      scoreAbri += 18;
      raisonsAbri.push(`Peuplement haut (cl. ${a.haut})`);
    }
    if (a.estMixte) {
      scoreAbri += 10;
      raisonsAbri.push('Peuplement mélangé (abri + brout)');
    }

    let scoreBrout = 10;
    const raisonsBrout = [];
    if (a.estCoupeOuBrulis) {
      scoreBrout += a.estPerturbationRecente ? 45 : 35;
      raisonsBrout.push(
        a.agePerturbation !== null
          ? `Régénération (${a.agePerturbation} ans)`
          : 'Coupe, brûlis ou jeune peuplement'
      );
    }
    if (a.hasAny(feuillusBrout)) {
      scoreBrout += a.domIn(feuillusBrout) ? 30 : 20;
      raisonsBrout.push('Feuillus de brout (bouleau/peuplier)');
    }
    if (a.estMixte) {
      scoreBrout += 12;
      raisonsBrout.push('Mixte (abri à proximité)');
    }
    if (a.estSemiOuvert) {
      scoreBrout += 8;
      raisonsBrout.push(`Strate arbustive favorisée (${a.dens})`);
    }

    if (scoreAbri >= scoreBrout) {
      return construireResultat(
        scoreAbri,
        scoreAbri >= 70 ? 'Abri hivernal optimal' : 'Couvert d’abri modéré',
        raisonsAbri.length ? raisonsAbri : ['Peu de conifères denses ou de brout']
      );
    }
    return construireResultat(
      scoreBrout,
      scoreBrout >= 70 ? 'Zone de brout / nourriture' : 'Alimentation complémentaire',
      raisonsBrout.length ? raisonsBrout : ['Couvert peu productif en brout']
    );
  },

  ours_noir(a) {
    if (a.estEau) {
      return construireResultat(10, 'Plan d’eau', ['Non propice hors berges']);
    }
    if (a.estHumide) {
      return construireResultat(66, 'Alimentation printanière', [
        'Milieu humide (herbacées de printemps)',
      ]);
    }

    const feuillusNourriture = ['ES', 'EO', 'HG', 'CR', 'BJ', 'PE', 'PT', 'BP'];
    let score = 15;
    const raisons = [];
    let role = 'Habitat secondaire';

    if (a.estCoupeOuBrulis) {
      score += a.estPerturbationRecente ? 58 : 48;
      role = 'Petits fruits (coupes / brûlis)';
      raisons.push(
        a.agePerturbation !== null
          ? `Ouverture récente (${a.agePerturbation} ans : bleuets/framboises)`
          : 'Coupe, brûlis ou jeune régénération'
      );
      if (a.estSemiOuvert) {
        score += 12;
        raisons.push('Bon ensoleillement au sol');
      }
      if (a.estMixte || a.aFeuillus) score += 8;
      return construireResultat(score, role, raisons);
    }

    if (a.hasAny(feuillusNourriture)) {
      score += 32;
      raisons.push('Feuillus / mixte (faînes, bourgeons)');
    } else if (a.aResineux) {
      score += 14;
      raisons.push('Couvert de déplacement résineux');
    }

    if (a.estVieilleForet) {
      score += 28;
      role = 'Forêt mature (abri & alimentation)';
      raisons.push(`Peuplement mature (âge ${a.age})`);
    } else if (a.age === '50') {
      score += 14;
    }

    if (a.estDense) {
      score += 10;
      raisons.push(`Bon couvert de sécurité (${a.dens})`);
    }

    return construireResultat(score, role, raisons.length ? raisons : ['Peu de ressources alimentaires']);
  },

  cerf_virginie(a) {
    if (a.estEauOuHumide) {
      return construireResultat(a.estHumide ? 26 : 8, 'Milieu peu propice', [
        a.estEau ? 'Plan d’eau' : 'Milieu humide (peu utilisé en hiver)',
      ]);
    }

    const abriCerf = ['TO', 'TH', 'PU', 'SB', 'SA'];
    const broutCerf = ['ES', 'EO', 'CR', 'BJ', 'FT', 'ER'];

    let scoreAbri = 8;
    const raisonsAbri = [];
    if (a.hasAny(abriCerf)) {
      scoreAbri += a.hasAny(['TO', 'TH', 'PU']) ? 44 : 34;
      raisonsAbri.push('Cèdre, pruche ou sapin (interception neige)');
    }
    if (a.estDense) {
      scoreAbri += 26;
      raisonsAbri.push(`Couvert fermé (${a.dens})`);
    }
    if (a.estHaut) {
      scoreAbri += 18;
      raisonsAbri.push(`Arbres hauts (cl. ${a.haut})`);
    }

    let scoreBrout = 10;
    const raisonsBrout = [];
    if (a.hasAny(broutCerf)) {
      scoreBrout += 36;
      raisonsBrout.push('Érables / feuillus tolérants');
    }
    if (a.estCoupeOuBrulis) {
      scoreBrout += a.estPerturbationRecente ? 34 : 26;
      raisonsBrout.push('Ouverture / régénération accessible');
    }
    if (a.estSemiOuvert) {
      scoreBrout += 12;
      raisonsBrout.push(`Densité ouverte (${a.dens})`);
    }
    if (a.estMixte) {
      scoreBrout += 8;
    }

    if (scoreAbri >= scoreBrout) {
      return construireResultat(
        scoreAbri,
        scoreAbri >= 70 ? 'Abri hivernal (ravage)' : 'Couvert résineux modéré',
        raisonsAbri.length ? raisonsAbri : ['Peuplement boréal peu favorable au cerf']
      );
    }
    return construireResultat(
      scoreBrout,
      scoreBrout >= 70 ? 'Alimentation feuillue / lisière' : 'Brout complémentaire',
      raisonsBrout.length ? raisonsBrout : ['Peu de feuillus appétants']
    );
  },

  lynx_canada(a) {
    if (a.estEau || a.estOuvertNonForestier) {
      return construireResultat(10, 'Milieu ouvert / eau', ['Absence de couvert de chasse']);
    }

    let score = 12;
    const raisons = [];
    let role = 'Habitat secondaire';

    if (['10', '30', '50'].includes(a.age) && a.estDense) {
      score = 76;
      role = 'Chasse optimale (lièvre)';
      raisons.push(`Jeune peuplement dense (âge ${a.age}, dens. ${a.dens})`);
      if (a.aResineux || a.estMixte) {
        score += 14;
        raisons.push('Présence résineuse (couvert hivernal)');
      }
      if (a.age === '30') score += 5;
      return construireResultat(score, role, raisons);
    }

    if (a.hasAny(['EN', 'EP', 'SB', 'SA', 'PG']) && a.estVieilleForet) {
      score = 60;
      role = 'Déplacement / mise bas';
      raisons.push('Vieille forêt résineuse (tanières & déplacement)');
      if (a.estDense) score += 12;
      if (a.origine === 'CH' || a.origine === 'CHT') {
        score += 10;
        raisons.push('Chablis propice aux tanières');
      }
      return construireResultat(score, role, raisons);
    }

    if (a.aResineux) {
      score += 24;
      raisons.push('Couvert résineux présent');
    }
    if (a.estDense) {
      score += 16;
      raisons.push(`Densité ${a.dens}`);
    }
    if (a.estCoupeOuBrulis) {
      score += 14;
      raisons.push('Régénération en cours');
    }

    return construireResultat(score, role, raisons.length ? raisons : ['Sous-bois trop dégagé']);
  },

  lievre_amerique(a) {
    if (a.estEau) {
      return construireResultat(5, 'Plan d’eau', ['Non propice']);
    }

    let score = 12;
    const raisons = [];
    let role = 'Habitat secondaire';

    if (['10', '30'].includes(a.age) && a.estDense) {
      score = 80;
      role = 'Gaulis dense optimal';
      raisons.push(`Jeune peuplement très fermé (âge ${a.age}, dens. ${a.dens})`);
      if (a.aResineux || a.estMixte) {
        score += 14;
        raisons.push('Couvert latéral résineux');
      }
      return construireResultat(score, role, raisons);
    }

    if (['AL', 'DH'].includes(a.coTer)) {
      score += 48;
      role = 'Aulnaie / dénudé humide';
      raisons.push('Couvert arbustif bas très apprécié');
      return construireResultat(score, role, raisons);
    }

    if (a.estCoupeOuBrulis) {
      score += 36;
      role = 'Coupe en régénération';
      raisons.push('Repousse basse (nourriture + abri)');
    }
    if (a.hasAny(['SB', 'EN', 'EP'])) {
      score += 24;
      raisons.push('Branches basses résineuses (sapin/épinette)');
    }
    if (a.estDense) {
      score += 16;
      raisons.push(`Forte densité (${a.dens})`);
    } else if (a.dens === 'C') {
      score += 8;
    }

    return construireResultat(score, role, raisons.length ? raisons : ['Sous-étage trop clairsemé']);
  },

  renard_roux(a) {
    if (a.estEau) {
      return construireResultat(8, 'Plan d’eau', ['Non propice hors rives']);
    }

    let score = 18;
    const raisons = [];
    let role = 'Passage occasionnel';

    if (a.estCoupeOuBrulis || a.estOuvertNonForestier) {
      score = 74;
      role = 'Chasse optimale (milieu ouvert)';
      raisons.push(
        a.estOuvertNonForestier
          ? `Milieu ouvert / friche (${a.coTer})`
          : 'Coupe ou brûlis (micromammifères)'
      );
      if (a.estSemiOuvert || a.estPerturbationRecente) {
        score += 14;
        raisons.push('Forte abondance de petits rongeurs');
      }
      return construireResultat(score, role, raisons);
    }

    if (a.estSemiOuvert) {
      score = 56;
      role = 'Lisière / peuplement semi-ouvert';
      raisons.push(`Couvert semi-ouvert (${a.dens})`);
      if (a.aFeuillus || a.estMixte) score += 10;
      return construireResultat(score, role, raisons);
    }

    if (a.estHumide) {
      score = 46;
      role = 'Bordure de milieu humide';
      raisons.push('Corridor de chasse en lisière');
    } else if (a.estDense) {
      score = 24;
      raisons.push('Forêt fermée (moins favorable à la chasse)');
    }

    return construireResultat(score, role, raisons);
  },

  loup_gris(a) {
    if (a.estEauOuHumide) {
      return construireResultat(76, 'Corridor / zone à castors', [
        a.estEau ? 'Voie de déplacement riveraine' : 'Milieu humide (castors & proies)',
      ]);
    }

    let score = 28;
    const raisons = [];
    let role = 'Domaine de déplacement';

    if (a.estCoupeOuBrulis) {
      score += 36;
      role = 'Secteur de chasse (ongulés)';
      raisons.push('Coupe / régénération fréquentée par l’orignal');
    }
    if (a.hasAny(['PE', 'PT', 'BP', 'SB', 'EN'])) {
      score += 22;
      if (role === 'Domaine de déplacement') role = 'Habitat à ongulés';
      raisons.push('Peuplement boréal/mixte à proies');
    }
    if (a.estMixte) {
      score += 8;
      raisons.push('Mosaïque forestière favorable');
    }

    return construireResultat(score, role, raisons.length ? raisons : ['Couvert de transit standard']);
  },

  chouette_rayee(a) {
    if (a.estEau) {
      return construireResultat(12, 'Plan d’eau', ['Chasse possible sur berges boisées uniquement']);
    }
    if (a.estHumide) {
      return construireResultat(55, 'Proximité milieu humide', [
        'Zone de chasse aux amphibiens/rongeurs',
      ]);
    }
    if (a.estCoupeOuBrulis || a.estOuvertNonForestier) {
      return construireResultat(12, 'Milieu trop ouvert', [
        'Absence de gros arbres à cavités',
      ]);
    }

    const feuillusCavites = ['ES', 'EO', 'BJ', 'PE', 'PT', 'BP', 'HG', 'FT'];
    let score = 12;
    const raisons = [];
    let role = 'Habitat secondaire';

    if (a.estVieilleForet) {
      score += 36;
      raisons.push(`Vieille forêt (âge ${a.age})`);
    } else if (a.age === '50') {
      score += 14;
    }

    if (a.estTresHaut) {
      score += 24;
      raisons.push(`Arbres très hauts (cl. ${a.haut})`);
    } else if (a.haut === '3') {
      score += 12;
    }

    if (a.hasAny(feuillusCavites)) {
      score += 24;
      raisons.push('Feuillus/mixte à cavités de nidification');
    } else if (a.aResineux) {
      score += 8;
    }

    if (a.estDense) {
      score += 8;
      raisons.push(`Couvert fermé (${a.dens})`);
    }

    if (score >= 70) role = 'Vieille forêt optimale (nidification)';
    else if (score >= 45) role = 'Forêt mature acceptable';

    return construireResultat(score, role, raisons.length ? raisons : ['Peuplement trop jeune ou trop bas']);
  },

  gelinotte_huppee(a) {
    if (a.estEau) {
      return construireResultat(5, 'Plan d’eau', ['Non propice']);
    }

    const essencesOptimales = ['PT', 'PE', 'PD', 'PA', 'BP', 'BB', 'BG', 'FI'];
    let score = 10;
    const raisons = [];
    let role = 'Habitat secondaire';

    if (a.hasAny(essencesOptimales)) {
      score += a.domIn(essencesOptimales) ? 44 : 32;
      raisons.push('Tremble / bouleau (bourgeons & chatons)');
    } else if (a.hasAny(['BJ', 'ER', 'ES', 'EO'])) {
      score += 20;
      raisons.push('Feuillus complémentaires');
    }

    if (['10', '30', '50', 'JIN', 'JIR'].includes(a.age)) {
      score += 28;
      raisons.push(`Âge jeune à intermédiaire (${a.age})`);
    } else if (a.estVieilleForet) {
      score += 10;
    }

    if (a.estCoupeOuBrulis) {
      score += 16;
      raisons.push('Coupe / régénération riche en tiges');
    }
    if (a.coTer === 'AL') {
      score += 42;
      raisons.push('Aulnaie (couvert d’été/automne)');
    }
    if (a.estMixte) {
      score += 10;
      raisons.push('Mixte (abri résineux contre rapaces)');
    }
    if (a.dens === 'B' || a.dens === 'C') {
      score += 6;
    }

    if (score >= 70) role = 'Tremblaie / bétulaie optimale';
    else if (score >= 45) role = 'Habitat favorable (régénération / feuillus)';

    return construireResultat(score, role, raisons.length ? raisons : ['Peu de feuillus intolérants']);
  },

  tetras_canada(a) {
    if (a.estEau) {
      return construireResultat(5, 'Plan d’eau', ['Non propice']);
    }

    let score = 10;
    const raisons = [];
    let role = 'Habitat secondaire';

    if (a.hasAny(['EN', 'EP', 'PG', 'ML'])) {
      score += a.domIn(['EN', 'EP', 'PG', 'ML']) ? 58 : 44;
      role = 'Pessière / pinède optimale';
      raisons.push('Épinette noire, pin gris ou mélèze');
      if (a.dens === 'B' || a.dens === 'C') {
        score += 16;
        raisons.push(`Densité idéale (${a.dens})`);
      } else if (a.estDense) {
        score += 10;
      }
      if (a.age === '50' || a.estVieilleForet) score += 10;
      return construireResultat(score, role, raisons);
    }

    if (a.coTer === 'DH') {
      return construireResultat(66, 'Tourbière / dénudé humide', [
        'Dénudé humide à éricacées et épinettes',
      ]);
    }
    if (a.hasAny(['SB', 'SA'])) {
      score += 44;
      role = 'Sapinière complémentaire';
      raisons.push('Couvert de sapin baumier');
      if (a.estDense) score += 12;
    }

    return construireResultat(score, role, raisons.length ? raisons : ['Peuplement trop feuillu']);
  },
};

export function evaluerPolygonePourEspece(props, speciesId) {
  const fn = EVALUATEURS[speciesId];
  if (!fn) return null;
  const attrs = analyserAttributs(props);
  return {
    speciesId,
    ...fn(attrs),
  };
}

export function evaluerPolygoneToutesEspeces(props, speciesList = []) {
  const attrs = analyserAttributs(props);
  return speciesList
    .filter((e) => Boolean(EVALUATEURS[e.id]))
    .map((e) => ({
      speciesId: e.id,
      nom: e.nom,
      ...EVALUATEURS[e.id](attrs),
    }));
}