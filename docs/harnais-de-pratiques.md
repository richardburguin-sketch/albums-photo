# Harnais de pratiques Ambrea

*v1.2 – 13/12/2026 – Richard Burguin et Claude*

Ce document décrit notre façon de travailler à chaque évolution d'Ambrea. Il s'applique à **tout jalon et à tout correctif**. Claude le relit avant de lancer un jalon. Le résumé figure dans le `CLAUDE.md` du dépôt et dans la mémoire du projet.

## 1. Le cycle d'un jalon (8 étapes)

| # | Étape | Qui | Livrable |
|---|---|---|---|
| 1 | **Cadrer** : relire la Trajectoire et le cahier des charges ; poser à Richard les 2 ou 3 décisions qui conditionnent le jalon, avec une recommandation | Claude, puis Richard décide | Décisions notées dans le journal (D-xx) |
| 2 | **Écrire la campagne de tests** fonctionnels du jalon (TF-Jx) **avant** de coder | Claude | `04 Tests/tests-fonctionnels.md` mis à jour |
| 3 | **Développer** sur une branche dédiée, chaque fonctionnalité avec ses tests automatiques (identifiants du plan de tests) | Claude (Claude Code) | Branche `feat/…`, `npm run verify` vert en local |
| 4 | **Intégrer** : PR en français (contenu, écarts au prompt, ce que Richard doit vérifier, captures avant/après si l'interface change), CI verte, **relecture hors contexte** (§ 3 bis), fusion, déploiement GitHub Pages vérifié, **contrôle de mise en ligne de 2 minutes** (§ 3) | Claude | PR fusionnée, nouvelle version en ligne |
| 5 | **Recetter ensemble** dans le Chrome de Richard, sur sa vraie bibliothèque. Claude déroule les cas TF, y compris le **contrôle « grands-parents »** (zoom 150 %, clavier, lisibilité) et les formats tablette et smartphone simulés ; Richard fait les gestes que Claude ne peut pas faire (sélecteur de dossier, choix sur le disque). Pour un jalon visible, Claude remet aussi une **fiche de test utilisatrice** (§ 3 ter) | Claude et Richard (puis sa femme) | Constats TF OK / KO ; retours de la fiche |
| 6 | **Corriger** : toute anomalie reçoit un identifiant (A-xx), un niveau (majeure / mineure), un correctif **avec un test** qui la reproduit, puis une re-recette des cas KO | Claude | Branche `fix/…`, version corrective (x.y.z) |
| 7 | **Rendre compte** : rapport de campagne (modèle fourni), déposé dans le Drive et le projet | Claude | `04 Tests/Rapports/rapport-AAAA-MM-JJ-….md` |
| 8 | **Clore** : contrôle visuel ou d'usage par Richard (RM), retours de sa femme pour un jalon visible, **rétrospective de 5 minutes** (§ 9), indicateurs (§ 7), mise à jour de la Trajectoire (versions et registre), du cahier des charges (§ Avancement) et du README | Richard valide (son « OK » clôt le jalon), Claude met à jour | Jalon marqué « Livré » |

Un jalon n'est **terminé** que lorsque les 8 étapes sont faites. Le jalon suivant démarre ensuite (étape 1), sauf demande contraire de Richard.

## 2. Définition de « terminé »

- `npm run verify` vert (lint, types, tests unitaires, composants, E2E, accessibilité), en local et sur la CI.
- Les règles non négociables du `CLAUDE.md` sont respectées. Elles comprennent : photos d'origine en lecture seule, aucune requête vers un tiers, aucun texte en dur, design system.
- Recette fonctionnelle passée sans anomalie majeure ouverte.
- Documentation à jour aux trois endroits (voir § 5).
- Numéro de version de l'application incrémenté et visible dans le pied de page.
- Relecture hors contexte faite, sans constat bloquant ouvert.
- **Aucun écart sans trace** : tout écart au prompt, reste à faire ou idée née pendant le jalon figure au registre des évolutions de la Trajectoire, avec une version cible.

## 3. Les tests : quatre niveaux

| Niveau | Où | Quand |
|---|---|---|
| Tests automatiques (UT, CT, E2E, A11Y, PERF) | Dépôt, CI GitHub Actions | À chaque commit et à chaque PR |
| Tests fonctionnels (TF) | Chrome de Richard, par Claude | À chaque jalon fusionné et à chaque correctif |
| Recette utilisateur (RM) | Richard et sa femme | En fin de jalon visible, et en fin de POC |
| Rapport de campagne | Drive et projet | Après chaque campagne TF |

Bonnes pratiques de recette :
- On teste sur **la vraie bibliothèque** (`D:\Photos`) en plus des photos synthétiques.
- **Protection des données de Richard** : avant tout test destructif (vider la base, couper une analyse, supprimer un album), on fait une sauvegarde (bouton « Exporter une sauvegarde » dès J2) ou on utilise un profil Chrome de test séparé. Jamais de suppression de ses données sans son accord explicite. Les favoris et les albums doivent survivre à une réanalyse ou au rajout d'un dossier (testé automatiquement).
- On ne laisse **aucune trace** dans la bibliothèque de Richard après un test : on nettoie les sources ou données ajoutées pour l'essai, et on le dit dans le rapport.
- Toute action irréversible ou sensible (suppression, réglage de compte, partage) est **annoncée et confirmée** par Richard avant d'être faite.
- **Gestes demandés à Richard** : toujours le chemin exact **et** la manière de le faire dans la fenêtre Windows (par exemple « ouvrir `D:`, cliquer une fois sur « Photos », puis « Sélectionner le dossier » »). La sauvegarde est demandée **au début** de chaque campagne.
- **Contrôle « grands-parents »** à chaque recette : zoom à 150 %, parcours au clavier, texte lisible, boutons assez grands.
- **Formats d'écran** : les E2E tournent en PC, tablette (1024 × 768 et 768 × 1024) et smartphone (412 × 915) ; en recette, Claude simule ces formats en redimensionnant la fenêtre. Les essais sur vrais appareils (tablette, téléphone) commencent avec la liseuse (V1), avec une fiche dédiée.
- **Contrôle de mise en ligne (2 minutes)**, à chaque déploiement même mineur : l'application s'ouvre, le nombre de photos est le bon, la langue et les favoris sont conservés.

### 3 bis. Relecture hors contexte avant chaque fusion

- **Qui** : un second agent lancé à neuf, sans accès à la conversation ni au raisonnement de développement ; il reçoit la PR (diff), le `CLAUDE.md` et la liste de contrôle ci-dessous.
- **Quand** : une fois la CI verte, avant la fusion.
- **Résultat** : un compte rendu en commentaire de la PR, chaque constat classé *bloquant*, *à corriger* ou *mineur*. Les bloquants sont corrigés avant fusion ; les autres sont corrigés ou portés au registre.
- **Liste de contrôle (POC)** :
  1. Règles non négociables du `CLAUDE.md` (lecture seule des photos, textes traduits, design system, photo référencée et non copiée).
  2. Sécurité : aucun appel d'écriture sur une source de photos ; aucune requête vers un tiers (politique CSP en place) ; pas d'injection possible via un nom de fichier, une légende ou un import JSON ; aucun secret dans le dépôt.
  3. Dépendances : `npm audit` sans vulnérabilité haute ou critique, licences compatibles ; alertes Dependabot et analyse CodeQL de GitHub traitées.
  4. Vie privée : aucune donnée personnelle envoyée ; à l'export (J4), pas de fuite de la position GPS sans que l'utilisateur le sache.
  5. Données : migrations testées, favoris et albums conservés après rechargement et réanalyse.
  6. Accessibilité et simplicité : clavier, contraste, libellés, un seul bouton principal par écran.
- **Au MVP** (comptes Google, Supabase), la liste s'enrichit : droits d'accès aux données (RLS), autorisations Google demandées, stockage des jetons, sécurité de la base.

### 3 ter. Fiche de test utilisatrice (jalons visibles)

Une page, suivie sans Claude, remise à Richard pour sa femme :
1. **La mission** en une phrase (« Créez un album "Noël 2025" avec 10 photos »).
2. **Ce qui compte comme réussi.**
3. **Ce que Richard observe** sans aider : hésitations, clics inutiles, questions posées, temps passé.
4. **Trois questions après**, notées de 1 à 5, et un commentaire libre.

Richard indique clairement quand le test a eu lieu et en rapporte les résultats ; Claude les consigne dans le rapport du jalon. Plus tard, une **communauté de testeurs** (famille, amis, collègues) pourra être mobilisée : ses modalités (recrutement, kit, recueil des retours, rythme, restitution) seront cadrées avant la V1 (registre EV-07).

### 3 quater. Rythme et alerte

On avance au fil des disponibilités de Richard. **Claude alerte et propose de ralentir le développement au profit du test** dès que : une recette prend du retard sur les livraisons, des anomalies majeures reviennent, ou le registre des évolutions grossit plus vite qu'il ne se vide.

## 4. Versions de l'application

- `0.y.0` : un jalon livré (J1 = 0.2, J1.5 = 0.3, J2 = 0.4…) ; `0.y.z` : un correctif de recette.
- `1.0.0` : fin du POC validée (jalon J5).
- La **Trajectoire** (deck dans `00 Pilotage`) fait le lien entre versions, jalons et contenus. Elle est mise à jour à chaque clôture de jalon et dès qu'une évolution est décidée ou ajoutée au backlog.

## 5. Où vivent les documents

| Document | Référence | Copies |
|---|---|---|
| Trajectoire, harnais de pratiques | Drive `00 Pilotage` | Projet Claude `claude/pilotage/` |
| Cahier des charges, backlog | Drive `01 Cadrage` | Projet Claude, dépôt `docs/` |
| Marque, design system | Drive `02 Marque`, `03 Kit Claude Code/design-system` | Projet Claude, dépôt `docs/` et `src/ui/brand/` |
| Kit Claude Code (CLAUDE.md, prompts, plan de tests) | Drive `03 Kit Claude Code` | Projet Claude, dépôt |
| Campagnes et rapports de tests | Drive `04 Tests` | Projet Claude |

Règle : **une modification = Drive et projet Claude mis à jour en même temps** (et le dépôt quand le document y figure). Le Drive ne réécrit pas un fichier : on dépose la nouvelle version et on met l'ancienne à la corbeille (ou en archive pour le cahier des charges).

## 6. Décisions et escalade

Claude demande l'avis de Richard avant de :
- modifier une règle non négociable ;
- élargir le périmètre du POC ;
- changer de bibliothèque structurante ou de token du design system ;
- supprimer un test existant ;
- faire une action irréversible.

Pour le reste, Claude avance avec la recommandation annoncée et signale ses choix dans la PR. Chaque arbitrage est noté dans le journal des décisions du cahier des charges.

## 7. Indicateurs suivis à chaque jalon

| Indicateur | Cible |
|---|---|
| Anomalies trouvées en recette (et non par les tests automatiques), dont majeures | 0 majeure |
| Nombre de tests automatiques | En hausse à chaque jalon |
| Vitesse d'indexation sur la vraie bibliothèque | ≥ 8 photos/s |
| Délai entre la demande de Richard et la mise en ligne | Suivi, sans cible |
| Note moyenne de la fiche utilisatrice | ≥ 4 / 5 |

Les valeurs sont reportées dans chaque rapport de jalon et résumées dans la Trajectoire.

## 8. Communication

- Échanges en français, courts et orientés résultat.
- À chaque étape attendant Richard, Claude dit précisément quel geste faire et où.
- En fin de jalon : ce qui est livré, le lien vers l'application, ce qu'il reste à vérifier, et la suite proposée.

## 9. Rétrospective et journal d'amélioration

À chaque clôture, 5 minutes : ce qui a bien marché, ce qui a coincé, **une** action d'amélioration. L'action est notée ci-dessous et le harnais prend une nouvelle version.

| Date | Jalon | Constat | Action | Version du harnais |
|---|---|---|---|---|
| 12/12/2026 | J1 (recette) | Le test de reprise a vidé la base : dossier « Images » et 2 favoris perdus | Protection des données avant tout test destructif ; favoris rattachés à une identité stable (J2) | v1.1 |
| 12/12/2026 | J1.5 | Relecture du code par son propre auteur uniquement | Relecture hors contexte avec revue de sécurité avant chaque fusion ; Dependabot et CodeQL | v1.1 |
| 12/12/2026 | J1 | Le défaut au zoom 150 % (A-06) trouvé par hasard | Contrôle « grands-parents » et formats d'écran à chaque recette | v1.1 |
| 13/12/2026 | J2 | Richard a choisi `D:\` au lieu de `D:\Photos` : consigne pas assez précise ; sauvegarde demandée en milieu de campagne | Gestes décrits pas à pas dans la fenêtre Windows ; sauvegarde au début de chaque campagne | v1.2 |
