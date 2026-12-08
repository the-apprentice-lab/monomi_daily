# Monomi Daily

Veille tech personnelle : agrège des flux RSS/Atom, affiche tous les articles de la journée, et propose un digest du matin à lire ou écouter.

## Architecture
- `data/sources.json` : sources. Sans champ `feed`, la source est seulement un lien (pas de flux).
- `scripts/ingest.ts` : lit les flux, déduplique par URL, garde 30 jours, écrit `data/articles.json` et `data/health.json`. Un flux en échec n'arrête pas les autres.
- `.github/workflows/ingest.yml` : exécute l'ingestion toutes les heures et commit les données.
- `data/digests/AAAA-MM-JJ.json` : un digest par jour, écrit par le skill `/digest` dans Claude Code. Pas d'appel d'API : c'est l'abonnement de l'utilisatrice qui sert.
- Le site (Next.js 15, statique) lit ces fichiers au build. Lecture audio : Web Speech API du navigateur.

## Commandes
`npm run ingest` (réseau requis), `npm run lint` (types, test du parseur, validité des digests), `npm run build`.

## Règles
- Le parseur est testé sur `scripts/fixtures/`. Toute modification du parseur se teste là d'abord.
- Les flux marqués "communautaire" ou "peut échouer" dans `sources.json` ne sont pas garantis : ne pas les présenter comme officiels.
- Digests en français, sans tiret cadratin, sans formules creuses. Chaque affirmation vient d'un article listé. Ne jamais inventer un détail absent du titre ou du résumé.
- Ne pas ajouter de dépendance serveur ni de base de données sans raison : le but est un site statique gratuit. Seule route serveur : `/api/youtube`, qui lit le flux d'une chaîne ; elle ne doit jamais accepter une URL libre.
