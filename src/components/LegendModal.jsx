function LegendRow({ color, label, sub, shape = 'square', borderColor }) {
  const isLine = shape === 'line';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div
        style={{
          width: 20,
          height: isLine ? 4 : 20,
          borderRadius: shape === 'circle' ? 10 : isLine ? 2 : 5,
          backgroundColor: color,
          border: borderColor ? `2px solid ${borderColor}` : 'none',
          flexShrink: 0,
        }}
      />
      <div style={{ flex: 1 }}>
        <div style={{ color: '#FFFFFF', fontSize: 13.5, fontWeight: 700 }}>
          {label}
        </div>
        {sub ? (
          <div style={{ color: '#9E9E9E', fontSize: 12, marginTop: 1 }}>
            {sub}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function LegendModal({ visible, onClose, activeSpeciesName }) {
  if (!visible) return null;

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className="sheet-panel"
        style={{
          background: '#121212',
          borderTopColor: '#2E4A32',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="feature-header" style={{ marginBottom: 14 }}>
          <div>
            <div style={{ color: '#FFFFFF', fontSize: 19, fontWeight: 800 }}>
              Légende de la carte
            </div>
            <div
              style={{
                color: '#81C784',
                fontSize: 12.5,
                marginTop: 2,
                fontWeight: 600,
              }}
            >
              {activeSpeciesName
                ? `Filtre IQH actif : ${activeSpeciesName}`
                : 'Couches écoforestières & repères terrain'}
            </div>
          </div>
          <button
            className="close-btn"
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: '#1E1E1E',
              border: '1px solid #333333',
              fontSize: 15,
            }}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="section-title">Potentiel d'habitat (IQH)</div>
        <div className="card-dark" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <LegendRow
            color="#2E7D32"
            label="Excellent / Très favorable"
            sub="Habitat prioritaire (alimentation + couvert)"
          />
          <LegendRow
            color="#8BC34A"
            label="Bon / Favorable"
            sub="Secteur secondaire ou transition intéressante"
          />
          <LegendRow
            color="#FFB300"
            label="Moyen / Marginal"
            sub="Fréquentation occasionnelle ou couloir de passage"
          />
          <LegendRow
            color="#546E7A"
            label="Faible / Peu propice"
            sub="Peuplement peu adapté à l'espèce ciblée"
          />
        </div>

        <div className="section-title">Types de couverts (MRNF)</div>
        <div className="card-dark" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <LegendRow
            color="#1B5E20"
            label="Résineux (R)"
            sub="> 75 % résineux (sapin, épinette, pin, cèdre)"
          />
          <LegendRow
            color="#558B2F"
            label="Mélangé (M)"
            sub="25 % à 75 % de résineux et feuillus"
          />
          <LegendRow
            color="#9CCC65"
            label="Feuillu (F)"
            sub="> 75 % feuillus (bouleau, peuplier, érable)"
          />
          <LegendRow
            color="#D84315"
            label="Perturbation / Coupe récente"
            sub="CT, CPR, brûlis, chablis — forte repousse"
          />
        </div>

        <div className="section-title">Marqueurs & tracés terrain</div>
        <div className="card-dark" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <LegendRow
            color="#81C784"
            shape="circle"
            label="Observation faunique"
            sub="Pistes, broutement, observation directe"
          />
          <LegendRow
            color="#FFCA28"
            shape="circle"
            label="Caméra de chasse"
            sub="Poste photo / vidéo sur sentier ou saline"
          />
          <LegendRow
            color="#4FC3F7"
            shape="circle"
            label="Spot / Point d'intérêt"
            sub="Affût, accès, campement, stationnement"
          />
          <LegendRow
            color="#FF7043"
            shape="line"
            label="Tracé GPS enregistré"
            sub="Parcours de prospection ou sentier relevé"
          />
        </div>

        <div className="section-title">Territoires & limites</div>
        <div className="card-dark">
          <LegendRow
            color="rgba(206, 147, 216, 0.25)"
            borderColor="#CE93D8"
            label="Limites ZEC / Réserves / Territoires"
            sub="Périmètres de gestion faunique et secteurs enregistrés"
          />
        </div>

        <div
          style={{
            background: '#1B1F1C',
            borderRadius: 10,
            padding: 11,
            border: '1px solid #2E4A32',
            color: '#C8E6C9',
            fontSize: 12.5,
            lineHeight: 1.45,
            marginBottom: 12,
          }}
        >
          Astuce : touche un marqueur pour voir ses notes et sa photo, ou touche
          un peuplement forestier pour lire ses codes (essences, âge, hauteur,
          origine).
        </div>

        <button className="btn-primary" onClick={onClose}>
          Fermer la légende
        </button>
      </div>
    </div>
  );
}