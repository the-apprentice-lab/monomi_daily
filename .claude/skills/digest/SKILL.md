---
name: digest
description: Écrire le digest du matin de Monomi Daily à partir des articles des dernières 24 h (data/articles.json) et le sauvegarder dans data/digests. À utiliser chaque matin, ou quand elle demande le résumé du jour.
---

# Digest du matin

1. Date du jour au format AAAA-MM-JJ. Lire `data/articles.json` et ne garder que les articles des dernières 24 h (champ `date`). Si le fichier est vide ou ancien, le dire et suggérer `npm run ingest` ou d'attendre l'action GitHub.
2. Choisir 8 à 12 articles. Priorité : sorties de modèles et d'outils (Claude Code, MCP, API), techniques utiles à un développeur fullstack orienté IA, infra et front. Écarter les doublons (même sujet vu par plusieurs sources : n'en garder qu'un, mentionner l'autre en une phrase).
3. Pour un article dont le titre et le résumé ne suffisent pas, ouvrir la page avec WebFetch avant d'en parler. Ne jamais déduire le contenu d'un titre.
4. Écrire `data/digests/AAAA-MM-JJ.json`, pensé comme un article :
   - `date`, `intro` (une phrase), `themes` (3 à 5 libellés courts).
   - `sections` : 5 à 7 sujets, le plus important d'abord. Chacune : `title` (titre d'article, pas un nom de produit seul), `theme`, `text` (2 à 3 paragraphes séparés par une ligne vide, lus aussi à voix haute : phrases courtes, pas de liste ni d'URL), `url` (source principale), `points` (3 formules de moins de 45 caractères, pour la vidéo), `say` (1 ou 2 phrases de narration pour la vidéo).
   - `schema` facultatif dans une section : `{ title, mermaid }` (flowchart TD ou sequenceDiagram), 8 nœuds au plus, libellés courts, seulement s'il aide à comprendre ce texte. 1 à 3 schémas par digest.
   - `items` : `{ title, url, why }` pour tous les articles retenus ; `why` dit en une phrase ce que ça change pour elle.
   - Inclure au moins 2 articles French Tech (tag `french`) quand il y en a dans les dernières 24 h.
5. Style : français naturel, sans tiret cadratin, sans annonce de plan ("trois choses à retenir"), sans adjectifs d'enthousiasme.
6. `npm run lint` doit passer. Annoncer le fichier créé en une ligne.
