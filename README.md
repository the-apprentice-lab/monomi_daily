# Monomi Daily 物見

物見 *monomi* : le poste de guet.

Veille tech : tous les articles du jour au même endroit, plus un digest du matin à lire ou à écouter (voix du navigateur).

## Fonctionnement
1. Une GitHub Action lit les flux toutes les heures et commit `data/articles.json`.
2. Vercel redéploie à chaque commit. Site statique, gratuit.
3. Le matin, dans Claude Code : `/digest`. Il écrit `data/digests/AAAA-MM-JJ.json` à partir des articles des dernières 24 h, puis `git push`. Aucun crédit d'API : c'est ton abonnement qui est utilisé.

## Lancer en local
```bash
npm install
npm run ingest   # remplit data/articles.json
npm run dev
```

## Mise en ligne
1. Dépôt `monomi_daily` dans ton organisation GitHub, puis `git init && git add . && git commit -m "Monomi Daily v1" && git remote add origin <url> && git push -u origin main`.
2. Vercel : importer le dépôt, réglages par défaut.
3. Dans GitHub, onglet Actions : lancer une fois "Ingest" à la main pour vérifier que les flux répondent. Les flux en échec apparaissent en rouge sur la page Sources.

## Limites connues
- Le site ne génère pas le digest tout seul : c'est voulu (pas de coût), mais il faut lancer `/digest` chaque matin.
- Anthropic n'a pas de flux officiel : les deux flux "communautaires" peuvent casser. Reddit refuse souvent les robots.
- Pas de flux pour xAI, DeepSeek, Codex, papiers Hugging Face : liens seulement.
- Vidéo du digest (Hyperframes) : phase 2, non faite. Le podcast navigateur couvre le besoin audio.
- Cette version n'a pas été testée sur de vrais flux (réseau bloqué pendant la construction) : le parseur est testé sur des fichiers RSS et Atom d'exemple. Premier passage de l'Action = premier vrai test.
