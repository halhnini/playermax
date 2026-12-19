# iptvplayplus.com : audit SEO / GEO / AEO et feuille de route

Audit du 19 décembre 2026. Sources :
- Google Search Console : 28 derniers jours (19 novembre au 16 décembre) et inspection de 8 adresses.
- OpenSEO : mots-clés classés aux États-Unis.
- geo-optimizer : audit de lisibilité par les moteurs IA, page d'accueil et test de ping.
- Contrôle des 39 pages anglaises générées.

- **SEO** : être bien classé dans Google et Bing.
- **GEO** : être cité par ChatGPT, Perplexity, Claude et les AI Overviews de Google.
- **AEO** : être la réponse directe (extraits optimisés, questions « Autres questions posées », assistants vocaux).

---

## 1. Où en est le site

| Indicateur | Valeur |
|---|---|
| Pages indexées | Toutes celles testées (8 sur 8), sans erreur d'exploration |
| Clics Google (28 jours) | 16 environ, dont 9 sur l'accueil et `/es` (recherches de la marque « play+ iptv ») |
| Pages avec impressions | Plus de 100, surtout les guides en allemand et en arabe |
| Mots-clés classés (États-Unis) | 18, tous entre la 36e et la 68e place, difficulté 0 à 12 |
| Score GEO du site | 71 / 100 (« bon ») |
| Score de « citabilité » IA | 39 / 100 sur l'accueil, 33 / 100 sur le test de ping (« critique ») |
| Robots IA autorisés | Tous les 27 testés (GPTBot, ClaudeBot, PerplexityBot, Google-Extended…) |
| `llms.txt` | Présent : 38 liens, 1 315 mots |

**Ce qui marche déjà :**
- Les guides en allemand sont en 1re page sur des requêtes à volume. Exemples : « fire tv stick mac adresse finden » (place 9), Hisense (place 4,8), Samsung (place 11).
- Les guides en arabe sont entre la 2e et la 10e place.
- Le contenu est lisible sans JavaScript.
- Les liens hreflang, les adresses canoniques, le fil d'Ariane et la FAQ en données structurées sont en place.
- Le site est rapide : pages de 10 à 26 Ko.

**Le problème principal : des impressions, mais presque pas de clics.**

| Page (allemand) | Impressions | Place | Clics |
|---|---|---|---|
| `/de/guides/mac-address/fire-tv-stick` | 80 | 9,9 | 1 |
| `/de/guides/mac-address/samsung-tv` | 53 | 11,1 | 0 |
| `/de/guides/buffering/apple-tv` | 49 | 8,8 | 0 |
| `/de/guides/buffering/samsung-tv` | 38 | 9,9 | 0 |

Les titres et les descriptions ne donnent pas envie de cliquer, et les pages sont juste sous la 1re page.

---

## 2. Priorité 0 : bloquant, à régler avant tout le reste

### 2.1 Deux versions du site se disputent le domaine
- Depuis le 10 décembre, iptvplayplus.com est servi par le Worker Cloudflare **« playermax »** et non plus par « iptvplayplus ». Il est probablement déployé automatiquement depuis le dépôt GitHub.
- Conséquence : le nouveau numéro (+212 714 910 780) et l'adresse www ne sont pas en ligne. Le site affiche encore +1 701 885 0996, aussi dans les données structurées.
- **Action :** garder un seul Worker. Retirer la route de l'un des deux, ou faire du dépôt GitHub l'unique source. Ensuite, pousser le commit en attente.

### 2.2 www.iptvplayplus.com ne répond pas
- Aucun enregistrement DNS n'existe. Le certificat, lui, couvre déjà `*.iptvplayplus.com`.
- **Action :** déployer la configuration déjà prête dans `wrangler.jsonc`. Mieux : ajouter une règle de redirection 301 de www vers le domaine sans www dans Cloudflare (Règles, puis Redirections).

### 2.3 Les liens vers iptvplayermax.com mettent tout le site en danger
- iptvplayermax.com est de nouveau en ligne avec le titre « Best IPTV Subscription in 4K - 40,000+ Channels ».
- Les boutons de chaque outil, de chaque guide, de l'en-tête et de l'accueil y envoient les visiteurs.
- L'accueil vend lui-même un abonnement : « from $5/month », identifiants envoyés « après paiement », « 99.9% uptime ».
- Il porte aussi des données structurées `Product` « iptvplayplus subscription ». Google les signale en **erreur** dans les fiches marchands, parce que le champ `image` manque.

**Les risques :**
- Google applique des règles anti-piratage : retraits DMCA, baisse de classement des sites liés à des chaînes sans licence, action manuelle possible.
- Les moteurs IA évitent de citer des sources associées au piratage.
- Un seul signalement DMCA peut faire tomber tout le domaine, pas seulement l'accueil.

**Action :**
- Pointer les boutons vers une destination dont tu peux montrer les droits de diffusion, ou vers une page du site.
- Si l'offre de l'accueil n'est pas un service sous licence, la retirer ou la transformer en page « lecteur » sans chaînes.
- Corriger ou supprimer le bloc `Product`.

Je ne peux pas t'aider à optimiser le référencement d'une offre de chaînes sans licence. Le reste de cette feuille de route suppose que le site reste un site d'outils et de guides.

---

## 3. SEO technique (semaines 1 et 2)

| # | Action | Pages | Effort |
|---|---|---|---|
| T1 | Ajouter `og:image` et `twitter:card`, avec une image 1200 × 630 par outil générée au build | 39 pages anglaises × 5 langues | 2 h |
| T2 | Ajouter Open Graph aux pages légales | privacy, terms, refund | 15 min |
| T3 | Ajouter `dateModified` dans le JSON-LD et une ligne « Mis à jour le … » visible sur chaque page | Toutes | 1 h |
| T4 | Ajouter `<lastmod>` dans `sitemap.xml` | Sitemap | 30 min |
| T5 | Ajouter `CollectionPage` + `ItemList` en JSON-LD | `/tools`, `/guides` | 30 min |
| T6 | Ajouter `inLanguage` au JSON-LD des pages traduites | Toutes les traductions | 15 min |
| T7 | Corriger le JSON-LD de l'accueil : `sameAs`, `logo`, même nom de marque partout, `SearchAction` si une recherche est ajoutée | Accueil | 30 min |
| T8 | Raccourcir à 60 caractères au plus les titres trop longs | 15 pages, par exemple le football (72), le débit internet (70), l'éditeur M3U (70) | 30 min |
| T9 | Afficher les 15 outils sur l'accueil, au lieu de 6 | Accueil | 30 min |
| T10 | Mettre un cache long sur `tools.js` et `tools.css` (versionnés par empreinte) avec `immutable`, via `_headers` | Ressources statiques | 30 min |
| T11 | Ajouter un en-tête `Content-Security-Policy` (signal de confiance technique) | `_headers` | 30 min |
| T12 | Activer IndexNow (Bing, Yandex) après chaque déploiement, et ajouter le site à Bing Webmaster Tools | Global | 30 min |

T12 compte double : ChatGPT Search s'appuie largement sur l'index de Bing.

---

## 4. SEO de contenu (semaines 2 à 6)

### 4.1 Gagner des clics sur ce qui est déjà en 1re page
Il faut réécrire les titres et les descriptions des guides placés entre la 5e et la 12e place. Ce sont les guides en allemand et en arabe listés plus haut, plus `/fr/tools/football-match-time-converter` (39 impressions, place 7,4).

- **Formule de titre :** « [Appareil] : trouver l'adresse MAC en 3 étapes (2026) ».
- **Description :** la réponse elle-même en une phrase, puis un bénéfice.

**Gain attendu :** un taux de clic de 3 à 8 % au lieu de 0 %, sans changer le classement.

### 4.2 Enrichir les guides
Les guides font environ 330 à 360 mots. Les pages qui occupent les premières places en font 700 à 1 200.

Ce qu'il faut ajouter à chaque guide :
- Les étapes numérotées, menu par menu, pour chaque version du système (par exemple Fire OS 7 et Fire OS 8).
- Un tableau des problèmes et de leurs solutions.
- Une section « Si l'adresse n'apparaît pas ».
- Une FAQ de 4 à 6 questions, tirées des requêtes réelles de Search Console.

### 4.3 Nouvelles pages générées à partir des requêtes réelles
Search Console montre une longue traîne que le site ne couvre pas encore :

| Famille | Exemples de requêtes vues | Pages à créer |
|---|---|---|
| Conversion de vitesse | « 100 mbps a mb », « 600 mbps to mb », « 450 mbps to mb s », « calculadora de megas » | Une page par valeur courante (10, 25, 50, 100, 200, 300, 500, 1000 Mbps) × 5 langues, soit 40 pages, avec le résultat, le temps de téléchargement et le streaming possible |
| Adresse MAC | « chromecast mac address », « apple tv mac address » | Chromecast, Nintendo Switch, Vizio, Sony Bravia, Philips, Roku Express |
| Mise en mémoire tampon | « apple tv ruckelt », « fernseher stockt immer », « fire tv cache leeren » | Guide « vider le cache Fire TV », plus de modèles de TV |
| Taille de TV | « calculadora pulgadas tv », « fernseher größe sitzabstand » | Pages « quelle taille de TV pour X m » (2, 2,5, 3, 3,5 m) |
| M3U | « edit m3u », « crear listas m3u », « check m3u » | Guide « créer une liste M3U » en lien avec l'éditeur |

### 4.4 Maillage interne
- Chaque guide « mise en mémoire tampon » renvoie vers le test de ping, le calculateur de débit et le diagnostic.
- Chaque guide « adresse MAC » renvoie vers le formateur d'adresse MAC.
- Ajouter un bloc « Outils liés » (3 liens) en bas de chaque outil, choisi par thème et non pris au hasard.
- Enrichir le hub `/guides`, qui ne fait que 196 mots : intro, tableau des appareils et liens vers les outils.

---

## 5. GEO : être cité par les moteurs IA (semaines 2 à 8)

D'après l'audit, le test de ping obtient 33 sur 100 en citabilité. Les manques principaux :
- Aucun chiffre sourcé.
- Aucune citation.
- Aucun paragraphe « citable ».
- Une densité de mots-clés trop forte : « ping » à 4,5 %, « jitter » à 3,9 %.

| # | Action | Pourquoi |
|---|---|---|
| G1 | **Capsule de réponse** : sous le H1 et sous chaque H2 en forme de question, une réponse autonome de 40 à 60 mots (« Un bon ping pour le streaming est inférieur à 60 ms… ») | C'est le format que les moteurs IA reprennent tel quel |
| G2 | **Chiffres sourcés** avec un lien vers l'autorité : ITU-T G.114 (latence), débits recommandés publiés par Netflix et YouTube, SMPTE et THX (taille de TV), IEEE 802 (adresse MAC) | Les sources fiables et les statistiques augmentent nettement les chances d'être cité |
| G3 | **Section « Sources »** en bas de chaque outil et guide | Attribution claire |
| G4 | **Tableau comparatif** sur chaque page (débit par résolution, ping par usage, distance par taille) | Les tableaux sont souvent repris dans les réponses IA |
| G5 | **Varier le vocabulaire** pour réduire la densité de mots-clés (latence, délai, temps de réponse…) | Une pénalité a été détectée |
| G6 | **Page « À propos »** avec qui édite le site, la méthode de calcul des outils et les sources, plus un auteur ou une équipe affichés (`author` en JSON-LD) | Google et les moteurs IA vérifient qui a créé le contenu |
| G7 | **Données propres au site** : publier des moyennes anonymes mesurées par le test de ping (« ping médian de nos visiteurs : X ms ») | Une donnée originale, que personne d'autre ne peut fournir |
| G8 | Fichier **`llms-full.txt`** et version Markdown de chaque page (`/tools/ping-test.md`) | Les assistants lisent le contenu plus facilement |
| G9 | **Cohérence de l'entité** : même nom (iptvplayplus) dans le titre, le H1, `og:site_name` et `Organization`, plus des `sameAs` vers les profils officiels | Aide les moteurs à reconnaître la marque |

---

## 6. AEO : devenir « la » réponse (semaines 3 à 8)

| # | Action |
|---|---|
| A1 | Formuler les H2 comme les questions des encadrés « Autres questions posées » (à relever dans les résultats Google), avec la réponse en 1 à 2 phrases juste dessous |
| A2 | Mettre les étapes en `<ol>` (Google en tire des extraits en liste), et chaque définition en une phrase « X est … » |
| A3 | Garder la FAQ en JSON-LD alignée mot pour mot sur la FAQ visible (déjà fait, à conserver dans les nouvelles pages) |
| A4 | Pour la recherche vocale : des réponses courtes, des chiffres arrondis, des unités en toutes lettres |
| A5 | Être présent là où les IA puisent leurs sources : réponses utiles sur Reddit (r/fireTV, r/AndroidTV, r/IPTV pour le côté technique seulement), une vidéo YouTube courte par outil, une fiche AlternativeTo et Product Hunt pour l'éditeur M3U et le test de ping |

---

## 7. Calendrier

| Période | Contenu |
|---|---|
| **Cette semaine** | P0 : un seul Worker, www, destination des liens, JSON-LD `Product`. Puis T8 (titres) et 4.1 (réécriture des titres et descriptions des pages en 1re page) |
| **Semaines 1 et 2** | T1 à T7, T9 à T12, G9, page « À propos » (G6) |
| **Semaines 2 à 4** | G1 à G5 sur les 15 outils, puis sur les 17 guides × 5 langues. Hub `/guides` enrichi |
| **Semaines 3 à 6** | Pages de conversion Mbps (40 pages), nouveaux appareils MAC et mise en mémoire tampon, pages taille de TV |
| **Mois 2 et 3** | G7 (données propres), G8, A5 (Reddit, YouTube, annuaires), suivi de la visibilité dans les moteurs IA avec OpenSEO sur 20 questions types |

## 8. Indicateurs à suivre (Search Console, chaque semaine)

| Indicateur | Aujourd'hui | Objectif à 90 jours |
|---|---|---|
| Clics par mois | ~16 | 500+ |
| Taux de clic des pages en 1re page | ~0 à 4 % | 5 %+ |
| Mots-clés classés dans le top 10 (États-Unis) | 0 | 30+ |
| Score de citabilité (geo-optimizer) | 33 à 39 | 60+ |
| Citations dans les réponses IA (AI Overviews, ChatGPT, Perplexity) | non mesuré | suivies sur 20 questions types |

---

*Search Console (`sc-domain:iptvplayplus.com`) est maintenant relié au projet OpenSEO : les rapports suivants peuvent partir des vraies données.*
