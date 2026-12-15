# État d'Ambrea – point d'entrée de chaque session

*Mis à jour à chaque fin d'étape (une ligne par champ, pas de récit). Toute conversation, dans le chat ou dans Claude Code, commence par lire ce fichier, et seulement ensuite les documents dont elle a besoin.*

| Champ | Valeur |
|---|---|
| Mise à jour | 15/12/2026, 7 h |
| Version en ligne | **0.7.6** – https://richardburguin-sketch.github.io/ambrea/ (15/12 : correctifs de recette A-J35-04 à 07, PR #25) ; **contrôle de mise en ligne à faire** (PC hors ligne au moment du déploiement) |
| Jalon en cours | **J3.5 – Smartphone first** : recette TF faite le 14/12 sur le banc Linux (17 OK, 2 KO corrigés en 0.7.6, 1 bloqué, 3 pour la testeuse) – `docs/tests/rapports/rapport-2026-12-14-TF-J3.5.md` ; restent la re-recette TF-J35-14, 17, 18 sur le S20 et les cas de la testeuse, puis la clôture |
| En attente aussi | **Nouvelle passe RM-J2 et RM-02 le 14 ou le 15/12 sur le téléphone de la testeuse** ; re-recette v0.4.2 (TF-J2-30 à 32) ; RM-04 et RM-05 |
| J3 | Recetté le 13/12 (24 OK, 1 bloqué, 0 KO) ; correctif 0.5.1 (A-J3-02 à 05) ; clôture après RM-02 |
| Décisions récentes | D-17 smartphone first ; D-18 toucher = sélectionner ; D-19 coups de cœur ; D-20 HEIC (v0.8) ; D-21 copie locale des photos du téléphone ; D-22 pages à la suite sur téléphone ; D-23 captures masquées |
| Bibliothèques de référence | Smartphone de la testeuse (D-17) ; `/media/richard/Lab/Photos` (disque externe « Lab », l'ancien `D:\Photos`), 6 994 photos ; téléphone de Richard (Galaxy S20 FE, 360 px) sur le banc |
| Tests automatiques | 193 (131 unitaires et composants, 62 E2E) |
| Harnais | v1.6 – `docs/harnais-de-pratiques.md` (banc de recette Linux, § 3 quinquies : vue en lecture seule et empreinte avant / après, profil Chrome de recette, téléphone de Richard en USB) |
| Source de vérité | Ce dépôt (`docs/`). Drive `Ambrea` et projet Claude = copies de lecture, rafraîchies à chaque clôture de jalon |

## Prochaine action

0. **Banc Linux** (PC reconnecté) : contrôle de mise en ligne de la 0.7.6 ; re-recette TF-J35-14, 17, 18 sur le S20 ; empreinte finale de la bibliothèque ; nettoyage (album d'essai « Recette J3.5 » sur le S20, Chrome de recette et vue en lecture seule) ; refaire la mesure d'indexation au calme (7,7 photos/s mesurées avec des E2E en parallèle).
1. **14 ou 15/12, téléphone de la testeuse** : exporter une sauvegarde (TF-J35-01), puis TF-J35-03 (« Choisir des photos », 30 photos), TF-J35-10 (captures masquées, aucune vraie photo masquée à tort) et les fiches RM-J2 et RM-02 (TF-J35-19) ; noter appareil, étapes réussies et temps. Prévenir la testeuse : sur Android, Chrome affiche **trois** fenêtres d'autorisation à la suite pour un dossier (la troisième se rate facilement).
2. Rapporter ses résultats dans une conversation de recette (skill `ambrea-recette`), à ajouter au rapport TF-J3.5.
3. Recette TF-J4 ; clôtures J2, J3, J4, J3.5 (skill `/cloture`), puis rafraîchir les copies Drive et projet Claude.
4. À arbitrer : A-J35-01 (double-clic bas d'écran sur PC), EV-28 (pages sur téléphone).

## Où trouver quoi

| Besoin | Fichier |
|---|---|
| Façon de travailler | `docs/harnais-de-pratiques.md` |
| Versions, jalons, registre des évolutions | `docs/TRAJECTOIRE.md` |
| Besoin, décisions (D-xx) | `docs/cahier-des-charges.md` |
| Tests automatisés | `docs/plan-de-tests.md` |
| Tests fonctionnels, recette, rapports | `docs/tests/` (campagnes J4 et J3.5, rapports J3 et RM-J2 ; le reste à migrer, EV-20) |
| Profils d'export imprimeur | `docs/export-profils.md` |
| Marque, design system | `docs/design-system.md` |
