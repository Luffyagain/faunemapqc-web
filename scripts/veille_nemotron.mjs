import fs from 'node:fs';
import path from 'node:path';
import Parser from 'rss-parser';

const parser = new Parser({
  timeout: 15000,
  headers: {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
  },
});

const FLUX_RSS = [
  {
    nom: 'Radio-Canada — Environnement',
    url: 'https://ici.radio-canada.ca/rss/4159',
  },
  {
    nom: 'Google Actualités — Faune, chasse et pêche Québec',
    url: 'https://news.google.com/rss/search?q=faune+OR+chasse+OR+p%C3%AAche+OR+ZEC+Qu%C3%A9bec&hl=fr-CA&gl=CA&ceid=CA:fr',
  },
  {
    nom: 'Google Actualités — Foresterie & MRNF Québec',
    url: 'https://news.google.com/rss/search?q=foresterie+OR+MRNF+OR+for%C3%AAt+bor%C3%A9ale+Qu%C3%A9bec&hl=fr-CA&gl=CA&ceid=CA:fr',
  },
];

const ARTICLES_PATH = path.resolve('src/data/articles.json');
const API_KEY = process.env.NVIDIA_API_KEY;
const MODEL = 'nvidia/nemotron-3-ultra-550b-a55b';

if (!API_KEY) {
  console.error('❌ Variable NVIDIA_API_KEY manquante.');
  process.exit(1);
}

async function recupererNouvelles() {
  const ilYa7Jours = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const items = [];

  for (const flux of FLUX_RSS) {
    try {
      const feed = await parser.parseURL(flux.url);
      for (const entry of feed.items || []) {
        const dateMs = entry.pubDate ? Date.parse(entry.pubDate) : Date.now();
        if (dateMs >= ilYa7Jours) {
          items.push({
            source: flux.nom,
            titre: entry.title || '',
            resume: (entry.contentSnippet || entry.content || '').slice(0, 350),
            lien: entry.link || '',
          });
        }
      }
    } catch (err) {
      console.warn(`⚠️ Flux ignoré (${flux.nom}) :`, err.message);
    }
  }

  return items.slice(0, 25);
}

async function genererBulletinNemotron(nouvelles) {
  const dateFr = new Date().toLocaleDateString('fr-CA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const prompt = `Tu es un biologiste forestier et rédacteur pour l'application québécoise FauneMapQC.
Voici les actualités récentes (foresterie, faune, chasse, pêche, réglementation) :

${JSON.stringify(nouvelles, null, 2)}

Produis un bulletin hebdomadaire en français simple et clair, structuré EXACTEMENT en JSON valide (aucun texte avant ou après le JSON) selon ce format :
{
  "id": "veille-${new Date().toISOString().slice(0, 10)}",
  "categorie": "Veille hebdo",
  "tempsLecture": "3 min",
  "titre": "Bulletin faune & forêt — ${dateFr}",
  "resume": "Les 5 points clés scientifiques et réglementaires de la semaine au Québec.",
  "sections": [
    { "sousTitre": "1. [Titre court du point 1]", "texte": "[Résumé clair en 2-3 phrases]" },
    { "sousTitre": "2. [Titre court du point 2]", "texte": "[Résumé clair en 2-3 phrases]" },
    { "sousTitre": "3. [Titre court du point 3]", "texte": "[Résumé clair en 2-3 phrases]" },
    { "sousTitre": "4. [Titre court du point 4]", "texte": "[Résumé clair en 2-3 phrases]" },
    { "sousTitre": "5. [Titre court du point 5]", "texte": "[Résumé clair en 2-3 phrases]" }
  ],
  "indicesTerrain": [
    "Action ou vigilance concrète n°1 pour le terrain",
    "Action ou vigilance concrète n°2 pour le terrain"
  ],
  "source": "Veille automatisée FauneMapQC (Flux publics & Nemotron)"
}`;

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
        temperature: 0.3,
        max_tokens: 4096,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(
      `Erreur API NVIDIA (${response.status}): ${await response.text()}`
    );
  }

  const data = await response.json();
  const rawText = data.choices?.[0]?.message?.content || '';
  const jsonMatch = rawText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Nemotron n’a pas renvoyé un JSON valide.');
  }
  return JSON.parse(jsonMatch[0]);
}

async function main() {
  console.log('🔎 Lecture des flux RSS...');
  const nouvelles = await recupererNouvelles();
  if (nouvelles.length === 0) {
    console.log('ℹ️ Aucune nouvelle récente trouvée cette semaine.');
    process.exit(0);
  }

  console.log(`🤖 Synthèse de ${nouvelles.length} articles avec Nemotron...`);
  const bulletin = await genererBulletinNemotron(nouvelles);

  const existants = JSON.parse(fs.readFileSync(ARTICLES_PATH, 'utf-8'));
  const filtres = existants.filter((a) => a.id !== bulletin.id);
  const misAJour = [bulletin, ...filtres];

  fs.writeFileSync(ARTICLES_PATH, JSON.stringify(misAJour, null, 2), 'utf-8');
  console.log(`✅ Bulletin ajouté dans ${ARTICLES_PATH} : "${bulletin.titre}"`);
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Échec de la veille :', err);
  process.exit(1);
});