import fs from 'node:fs';
import path from 'node:path';

const API_KEY = process.env.NVIDIA_API_KEY;
const MODEL = 'nvidia/nemotron-3-ultra-550b-a55b';
const OUTPUT_PATH = path.resolve('src/data/simulations_sylvicoles.json');

if (!API_KEY) {
  console.error('❌ Variable NVIDIA_API_KEY manquante.');
  process.exit(1);
}

const CONTEXTE_SYLVICOLE = `
RÉFÉRENCES SYLVICOLES QUÉBEC (FORÊT BORÉALE ET MIXTE — MAURICIE) :
- CPRS (Coupe totale) : Ouvre la canopée. Favorise bouleau blanc, peuplier faux-tremble, arbustes et brout à 5-15 ans. Effondrement du couvert pour la martre pendant 30-50 ans.
- Éclaircie commerciale (EC) : Prélève 30-35 % de la surface terrière. Accélère la croissance en diamètre, maintient un couvert continu (> 50 %), préserve l'habitat de la martre.
- Coupe progressive irrégulière (CPI) : Prélèvement partiel (30-40 %) maintenant une structure irrégulière, des chicots et du bois mort. Bon compromis abri/nourriture.
- Témoin (sans coupe) : Vieillissement naturel, bois mort, chicots, trouées naturelles (TBE, chablis). Excellent pour la martre, moins de brout pour l'orignal à moyen terme.

BESOINS FAUNIQUES CLÉS :
- Orignal : Abri résineux mature (hiver) + ouvertures riches en brout feuillu/arbustif (5-20 ans après coupe).
- Martre d'Amérique : Vieilles forêts résineuses/mixtes (> 50 ans), couvert fermé (> 50 %), débris ligneux au sol.
- Gélinotte huppée : Jeunes peuplements feuillus/mixtes denses (10-25 ans, trembles/bouleaux) + quelques résineux.
- Lièvre d'Amérique : Régénération dense en tiges et arbustes (1 à 3 m) offrant couvert latéral et nourriture (pic 10-25 ans).
`;

const PEUPLEMENTS = [
  { id: 'sapiniere-bouleau-blanc', nom: 'Sapinière à bouleau blanc (SAB)' },
  { id: 'pessiere-noire-mousses', nom: 'Pessière noire à mousses (PEN)' },
  { id: 'betulaie-blanche', nom: 'Bétulaie blanche / Tremblaie (BOP/PET)' },
  { id: 'erabliere-bouleau-jaune', nom: 'Érablière à bouleau jaune (ERS/BOJ)' },
];

const TRAITEMENTS = [
  { id: 'cprs', nom: 'Coupe totale (CPRS)' },
  { id: 'eclaircie', nom: 'Éclaircie commerciale' },
  { id: 'progressive', nom: 'Coupe progressive irrégulière' },
  { id: 'temoin', nom: 'Sans coupe (évolution naturelle)' },
];

async function genererTraitement(peuplement, traitement, essai = 1) {
  const prompt = `Tu es un ingénieur forestier et biologiste de la faune au Québec.
Contexte sylvicole :
${CONTEXTE_SYLVICOLE}

Simule l'évolution du peuplement "${peuplement.nom}" suite au traitement "${traitement.nom}".
Réponds UNIQUEMENT avec un objet JSON valide (aucun texte avant/après, pas de guillemets doubles non échappés dans les textes) selon ce format exact :
{
  "nom": "${traitement.nom}",
  "horizons": {
    "10": {
      "structure": "Description courte de la forêt à 10 ans (2 phrases).",
      "couvert": "Ex: 20-30 % (ouvert)",
      "hauteur": "Ex: 2 à 4 m",
      "faune": [
        { "espece": "Orignal", "statut": "gagnant", "raison": "1 phrase concrète." },
        { "espece": "Martre d'Amérique", "statut": "perdant", "raison": "1 phrase concrète." },
        { "espece": "Gélinotte huppée", "statut": "neutre", "raison": "1 phrase concrète." },
        { "espece": "Lièvre d'Amérique", "statut": "gagnant", "raison": "1 phrase concrète." }
      ]
    },
    "30": { "...": "Même format pour 30 ans" },
    "50": { "...": "Même format pour 50 ans" }
  }
}
Règles : "statut" doit être uniquement "gagnant", "neutre" ou "perdant".`;

  const response = await fetch(
    'https://integrate.api.nvidia.com/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2,
        max_tokens: 2500,
        response_format: { type: 'json_object' },
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Erreur API (${response.status}): ${await response.text()}`);
  }

  const data = await response.json();
  const raw = data.choices?.[0]?.message?.content || '';
  const match = raw.match(/\{[\s\S]*\}/);

  try {
    if (!match) throw new Error('Aucun JSON trouvé');
    return JSON.parse(match[0]);
  } catch (err) {
    if (essai < 3) {
      console.warn(`  ⚠️ JSON malformé, nouvel essai (${essai}/2)...`);
      return genererTraitement(peuplement, traitement, essai + 1);
    }
    throw err;
  }
}

async function main() {
  const resultats = [];

  for (const p of PEUPLEMENTS) {
    console.log(`🌲 ${p.nom}`);
    const traitementsData = {};

    for (const t of TRAITEMENTS) {
      console.log(`   ↳ ${t.nom}...`);
      traitementsData[t.id] = await genererTraitement(p, t);
    }

    resultats.push({
      id: p.id,
      nom: p.nom,
      traitements: traitementsData,
    });
  }

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(resultats, null, 2), 'utf-8');
  console.log(`✅ Base générée avec succès dans ${OUTPUT_PATH}`);
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Erreur :', err);
  process.exit(1);
});