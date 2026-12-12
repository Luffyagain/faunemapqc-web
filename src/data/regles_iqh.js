// Helpers pour écrire des filtres MapLibre lisibles et faciles à ajuster
const str = (field) => ['coalesce', ['get', field], ''];
const hasEssence = (code) => ['in', code, str('gr_ess')];
const anyEssence = (codes) => ['any', ...codes.map(hasEssence)];
const inValues = (field, values) => ['in', str(field), ['literal', values]];

const estEauOuHumide = inValues('co_ter', ['EAU', 'DH', 'AL', 'INO']);
const estCoupeOuBrulis = [
  'any',
  inValues('origine', [
    'CT', 'CPR', 'CPRS_U', 'CPRS_BA', 'CPRS_DA', 'CPRS_PA', 'CPRS_T',
    'CPH', 'CPHRS', 'CPT', 'CPPTM_U', 'CPPTM_DIS', 'BR', 'CH', 'CHT'
  ]),
  inValues('cl_age', ['10', '30'])
];
const estVieilleForet = inValues('cl_age', ['70', '90', '110', '120', '130', 'VIN', 'VIR']);
const estDense = inValues('cl_dens', ['A', 'B']);
const estHaut = inValues('cl_haut', ['1', '2', '3']);

// Couleurs : Vert = Optimal, Ambre = Bon / Complémentaire, Bleu = Eau/Humide, Transparent = Faible
export const REGLES_IQH = {
  aucun: {
    nom: 'Vue forestière simple',
    legende: [
      { couleur: 'rgba(46, 125, 50, 0.35)', label: 'Peuplement forestier' },
      { couleur: 'rgba(2, 136, 209, 0.40)', label: 'Eau / Milieu humide' }
    ],
    fillColor: [
      'case',
      estEauOuHumide, 'rgba(2, 136, 209, 0.40)',
      ['!=', str('gr_ess'), ''], 'rgba(46, 125, 50, 0.25)',
      'rgba(158, 158, 158, 0.15)'
    ]
  },

  orignal: {
    nom: 'Orignal (IQHO)',
    legende: [
      { couleur: 'rgba(46, 125, 50, 0.55)', label: 'Abri hivernal (résineux/mixte dense)' },
      { couleur: 'rgba(255, 160, 0, 0.50)', label: 'Nourriture (coupe / feuillus jeunes)' },
      { couleur: 'rgba(2, 136, 209, 0.45)', label: 'Milieu humide / aquatique (été)' }
    ],
    fillColor: [
      'case',
      estEauOuHumide, 'rgba(2, 136, 209, 0.45)',
      ['all', anyEssence(['SB', 'SA', 'EN', 'EB', 'EP', 'SE']), estDense, estHaut], 'rgba(46, 125, 50, 0.55)',
      ['any', estCoupeOuBrulis, anyEssence(['PE', 'PT', 'BP', 'BB', 'BJ', 'FI'])], 'rgba(255, 160, 0, 0.45)',
      'rgba(0, 0, 0, 0)'
    ]
  },

  ours_noir: {
    nom: 'Ours noir',
    legende: [
      { couleur: 'rgba(141, 110, 99, 0.55)', label: 'Petits fruits (coupes / brûlis / jeunes)' },
      { couleur: 'rgba(46, 125, 50, 0.45)', label: 'Forêt feuillue / mixte mature' },
      { couleur: 'rgba(2, 136, 209, 0.40)', label: 'Milieu humide (printemps)' }
    ],
    fillColor: [
      'case',
      estCoupeOuBrulis, 'rgba(141, 110, 99, 0.55)',
      ['all', anyEssence(['ES', 'EO', 'HG', 'CR', 'BJ', 'PE', 'PT', 'BP']), estVieilleForet], 'rgba(46, 125, 50, 0.45)',
      estEauOuHumide, 'rgba(2, 136, 209, 0.40)',
      'rgba(0, 0, 0, 0)'
    ]
  },

  cerf_virginie: {
    nom: 'Cerf de Virginie',
    legende: [
      { couleur: 'rgba(216, 67, 21, 0.55)', label: 'Abri hivernal (cèdre / pruche / sapin dense)' },
      { couleur: 'rgba(255, 179, 0, 0.45)', label: 'Nourriture (érables / feuillus / ouvertures)' }
    ],
    fillColor: [
      'case',
      ['all', anyEssence(['TO', 'TH', 'PU', 'SB', 'SA']), estDense, estHaut], 'rgba(216, 67, 21, 0.55)',
      ['any', anyEssence(['ES', 'EO', 'CR', 'BJ', 'FT']), estCoupeOuBrulis], 'rgba(255, 179, 0, 0.45)',
      'rgba(0, 0, 0, 0)'
    ]
  },

  lynx_canada: {
    nom: 'Lynx du Canada',
    legende: [
      { couleur: 'rgba(249, 168, 37, 0.55)', label: 'Chasse optimale (jeune résineux/mixte dense)' },
      { couleur: 'rgba(46, 125, 50, 0.40)', label: 'Couvert de déplacement / mise bas' }
    ],
    fillColor: [
      'case',
      ['all', inValues('cl_age', ['10', '30', '50']), estDense], 'rgba(249, 168, 37, 0.55)',
      ['all', anyEssence(['EN', 'EP', 'SB', 'SA', 'PG']), estVieilleForet], 'rgba(46, 125, 50, 0.40)',
      'rgba(0, 0, 0, 0)'
    ]
  },

  lievre_amerique: {
    nom: "Lièvre d'Amérique",
    legende: [
      { couleur: 'rgba(141, 110, 99, 0.55)', label: 'Optimal (gaulis / jeune peuplement dense)' },
      { couleur: 'rgba(255, 167, 38, 0.45)', label: 'Bon (résineux / aulnaie / coupe en régénération)' }
    ],
    fillColor: [
      'case',
      ['all', inValues('cl_age', ['10', '30']), estDense], 'rgba(141, 110, 99, 0.55)',
      ['any', estCoupeOuBrulis, inValues('co_ter', ['AL', 'DH']), anyEssence(['SB', 'EN', 'EP'])], 'rgba(255, 167, 38, 0.40)',
      'rgba(0, 0, 0, 0)'
    ]
  },

  renard_roux: {
    nom: 'Renard roux',
    legende: [
      { couleur: 'rgba(239, 108, 0, 0.55)', label: 'Chasse optimale (coupes / friches / ouvert)' },
      { couleur: 'rgba(255, 202, 40, 0.40)', label: 'Lisières et peuplements semi-ouverts (C/D)' }
    ],
    fillColor: [
      'case',
      ['any', estCoupeOuBrulis, inValues('co_ter', ['DS', 'ANT', 'A', 'DEF'])], 'rgba(239, 108, 0, 0.55)',
      inValues('cl_dens', ['C', 'D']), 'rgba(255, 202, 40, 0.40)',
      'rgba(0, 0, 0, 0)'
    ]
  },

  loup_gris: {
    nom: 'Loup gris',
    legende: [
      { couleur: 'rgba(84, 110, 122, 0.50)', label: 'Corridors et zones à castors (eau/humide)' },
      { couleur: 'rgba(46, 125, 50, 0.40)', label: 'Habitats à ongulés (mixte / coupes)' }
    ],
    fillColor: [
      'case',
      estEauOuHumide, 'rgba(84, 110, 122, 0.50)',
      ['any', estCoupeOuBrulis, anyEssence(['PE', 'PT', 'BP', 'SB', 'EN'])], 'rgba(46, 125, 50, 0.35)',
      'rgba(0, 0, 0, 0)'
    ]
  },

  chouette_rayee: {
    nom: 'Chouette rayée',
    legende: [
      { couleur: 'rgba(94, 53, 177, 0.55)', label: 'Optimal (vieille forêt feuillue/mixte haute)' },
      { couleur: 'rgba(2, 136, 209, 0.40)', label: 'Proximité milieux humides / eau' }
    ],
    fillColor: [
      'case',
      ['all', estVieilleForet, inValues('cl_haut', ['1', '2']), anyEssence(['ES', 'EO', 'BJ', 'PE', 'PT', 'BP', 'HG', 'FT'])], 'rgba(94, 53, 177, 0.55)',
      estEauOuHumide, 'rgba(2, 136, 209, 0.40)',
      'rgba(0, 0, 0, 0)'
    ]
  },

  gelinotte_huppee: {
    nom: 'Gélinotte huppée',
    legende: [
      { couleur: 'rgba(124, 179, 66, 0.55)', label: 'Optimal (tremblaie / bétulaie jeune à intermédiaire)' },
      { couleur: 'rgba(255, 179, 0, 0.45)', label: 'Bon (coupe en régénération / feuillus / aulnaie)' }
    ],
    fillColor: [
      'case',
      [
        'all',
        anyEssence(['PT', 'PE', 'PD', 'PA', 'BP', 'BB', 'BG', 'FI']),
        inValues('cl_age', ['10', '30', '50', 'JIN', 'JIR'])
      ], 'rgba(124, 179, 66, 0.55)',
      [
        'any',
        estCoupeOuBrulis,
        inValues('co_ter', ['AL']),
        anyEssence(['PT', 'PE', 'BP', 'BJ', 'FI'])
      ], 'rgba(255, 179, 0, 0.45)',
      'rgba(0, 0, 0, 0)'
    ]
  },

  // Conservé prêt pour quand tu ajouteras la photo et la fiche du tétras plus tard
  tetras_canada: {
    nom: 'Tétras du Canada',
    legende: [
      { couleur: 'rgba(0, 131, 143, 0.55)', label: 'Optimal (épinette noire / pin gris / sapin)' },
      { couleur: 'rgba(38, 166, 154, 0.45)', label: 'Tourbières et dénudés humides (DH)' }
    ],
    fillColor: [
      'case',
      anyEssence(['EN', 'EP', 'PG', 'ML']), 'rgba(0, 131, 143, 0.55)',
      ['any', inValues('co_ter', ['DH']), hasEssence('SB')], 'rgba(38, 166, 154, 0.45)',
      'rgba(0, 0, 0, 0)'
    ]
  }
};