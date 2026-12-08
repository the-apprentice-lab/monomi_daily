---
name: add-source
description: Ajouter une source de veille (site, blog, chaîne, dépôt) à data/sources.json en trouvant et testant son flux RSS ou Atom. À utiliser quand elle colle un lien à suivre.
---

# Ajouter une source

1. Ouvrir la page avec WebFetch. Chercher le flux : balise `<link rel="alternate" type="application/rss+xml">`, chemins usuels (`/feed`, `/rss`, `/atom.xml`, `/index.xml`). Pour GitHub : `https://github.com/<org>/<repo>/releases.atom`. Pour YouTube : `https://www.youtube.com/feeds/videos.xml?channel_id=<id>`. Pour un podcast : l'URL RSS de l'émission.
2. Vérifier que le flux répond et contient des articles récents. S'il n'existe pas, ajouter la source sans champ `feed` avec une `note` ("pas de flux, ouvrir le site").
3. Ajouter l'entrée dans `data/sources.json` : `id` court, `name`, `site`, `feed`, `tags` parmi ia, dev, front, ux, infra, devops, data, monde, secu, release, video, podcast, fr, `lang`.
4. Si le flux n'est pas officiel (généré par un tiers), le dire dans `note`.
5. `npm run ingest` si le réseau le permet, puis `npm run lint`.
