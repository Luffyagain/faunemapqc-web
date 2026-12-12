import { useMemo, useState } from 'react';
import dictionnaire from '../data/dictionnaire_essences.json';

const LABELS_CATEGORIES = {
  essences: 'Essences',
  densite: 'Densité',
  cl_dens: 'Densité',
  hauteur: 'Hauteur',
  cl_haut: 'Hauteur',
  age: 'Âge',
  cl_age: 'Âge',
  origine: 'Origine',
  perturb: 'Perturbations',
  perturbations: 'Perturbations',
  co_ter: 'Terrains',
  terrain: 'Terrains',
  terrains: 'Terrains',
  type_couv: 'Couvert',
  couvert: 'Couvert',
};

const normaliser = (texte = '') =>
  String(texte)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const getBadgeStyle = (type = '') => {
  const t = normaliser(type);
  if (t.includes('resineux')) {
    return {
      bg: 'rgba(46, 125, 50, 0.25)',
      text: '#81C784',
      border: '#2E7D32',
    };
  }
  if (t.includes('feuillu')) {
    return {
      bg: 'rgba(255, 160, 0, 0.20)',
      text: '#FFCA28',
      border: '#FFA000',
    };
  }
  if (t.includes('mixte')) {
    return {
      bg: 'rgba(0, 150, 136, 0.22)',
      text: '#4DB6AC',
      border: '#00897B',
    };
  }
  return { bg: '#2A2A2A', text: '#CCCCCC', border: '#444444' };
};

export default function DictionaryScreen() {
  const [recherche, setRecherche] = useState('');
  const [categorieActive, setCategorieActive] = useState('tous');

  const { categories, toutesLesEntrees } = useMemo(() => {
    const cats = [{ id: 'tous', label: 'Tout' }];
    const items = [];

    Object.entries(dictionnaire).forEach(([catKey, contenu]) => {
      if (!contenu || typeof contenu !== 'object') return;
      const catLabel =
        LABELS_CATEGORIES[catKey] ||
        catKey.charAt(0).toUpperCase() + catKey.slice(1).replace(/_/g, ' ');
      cats.push({ id: catKey, label: catLabel });

      Object.entries(contenu).forEach(([code, valeur]) => {
        const estObjet = valeur !== null && typeof valeur === 'object';
        const nom = estObjet
          ? valeur.nom ||
            valeur.label ||
            valeur.titre ||
            valeur.description ||
            code
          : String(valeur);
        const latin = estObjet && valeur.latin ? String(valeur.latin) : '';
        const type = estObjet && valeur.type ? String(valeur.type) : '';
        const description =
          estObjet && valeur.description && valeur.description !== nom
            ? String(valeur.description)
            : '';

        items.push({
          key: `${catKey}-${code}`,
          categorie: catKey,
          categorieLabel: catLabel,
          code: String(code),
          nom,
          latin,
          type,
          description,
          indexRecherche: normaliser(
            `${code} ${nom} ${latin} ${type} ${description} ${catLabel}`
          ),
        });
      });
    });

    return { categories: cats, toutesLesEntrees: items };
  }, []);

  const decodageGroupement = useMemo(() => {
    const propre = recherche.trim().toUpperCase();
    const tableEssences = dictionnaire.essences;
    if (
      !tableEssences ||
      propre.length < 4 ||
      propre.length % 2 !== 0 ||
      /[^A-Z]/.test(propre)
    ) {
      return null;
    }

    const paires = [];
    for (let i = 0; i < propre.length; i += 2) {
      const code = propre.slice(i, i + 2);
      const entree = tableEssences[code];
      if (!entree) return null;
      const nom = typeof entree === 'object' ? entree.nom : String(entree);
      paires.push({ code, nom });
    }

    return paires.length >= 2 ? { codeComplet: propre, paires } : null;
  }, [recherche]);

  const entreesFiltrees = useMemo(() => {
    const terme = normaliser(recherche.trim());
    return toutesLesEntrees.filter((item) => {
      if (categorieActive !== 'tous' && item.categorie !== categorieActive) {
        return false;
      }
      if (!terme) return true;
      return item.indexRecherche.includes(terme);
    });
  }, [toutesLesEntrees, categorieActive, recherche]);

  return (
    <div className="screen-column">
      <div className="screen-header">
        <div className="screen-title">Dictionnaire écoforestier</div>
        <div className="screen-subtitle">
          Codes des cartes MRNF ({entreesFiltrees.length} résultat
          {entreesFiltrees.length > 1 ? 's' : ''})
        </div>

        <div className="search-row">
          <input
            className="search-input"
            placeholder="Chercher un code (SB, A, CPRS, SBBP...) ou un nom"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
          {recherche.length > 0 && (
            <button className="clear-btn" onClick={() => setRecherche('')}>
              ✕
            </button>
          )}
        </div>

        <div className="h-scroll-row">
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`pill-chip ${
                categorieActive === cat.id ? 'active' : ''
              }`}
              onClick={() => setCategorieActive(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="screen-scroll">
        {decodageGroupement && (
          <div
            className="card-dark"
            style={{
              backgroundColor: 'rgba(46, 125, 50, 0.18)',
              borderColor: '#2E7D32',
            }}
          >
            <div
              style={{
                color: '#A5D6A7',
                fontSize: 13,
                fontWeight: 700,
                marginBottom: 6,
              }}
            >
              Décodage du groupement {decodageGroupement.codeComplet}
            </div>
            {decodageGroupement.paires.map((p, idx) => (
              <div
                key={`${p.code}-${idx}`}
                style={{ color: '#EEEEEE', fontSize: 13, marginBottom: 2 }}
              >
                • <strong>{p.code}</strong> : {p.nom}
              </div>
            ))}
          </div>
        )}

        {entreesFiltrees.length === 0 ? (
          <div style={{ padding: '40px 0', textAlign: 'center', color: '#9E9E9E' }}>
            Aucun code trouvé pour « {recherche} ».
          </div>
        ) : (
          entreesFiltrees.map((item) => {
            const badge = item.type ? getBadgeStyle(item.type) : null;
            return (
              <div key={item.key} className="dict-card">
                <div className="dict-code-box">{item.code}</div>

                <div style={{ flex: 1, minWidth: 0 }}>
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
                        color: '#FFFFFF',
                        fontSize: 14,
                        fontWeight: 600,
                      }}
                    >
                      {item.nom}
                    </span>

                    {badge ? (
                      <span
                        style={{
                          backgroundColor: badge.bg,
                          color: badge.text,
                          border: `1px solid ${badge.border}`,
                          padding: '2px 8px',
                          borderRadius: 10,
                          fontSize: 11,
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        {item.type}
                      </span>
                    ) : (
                      <span style={{ fontSize: 11, color: '#9E9E9E' }}>
                        {item.categorieLabel}
                      </span>
                    )}
                  </div>

                  {item.latin && (
                    <div
                      style={{
                        color: '#A0A0A0',
                        fontSize: 12,
                        fontStyle: 'italic',
                        marginTop: 2,
                      }}
                    >
                      {item.latin}
                    </div>
                  )}
                  {item.description && (
                    <div
                      style={{
                        color: '#CCCCCC',
                        fontSize: 12,
                        marginTop: 4,
                        lineHeight: 1.4,
                      }}
                    >
                      {item.description}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}