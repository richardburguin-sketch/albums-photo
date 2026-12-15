# État d'Ambrea – point d'entrée de chaque session

*Mis à jour à chaque fin d'étape (une ligne par champ, pas de récit). Toute conversation, dans le chat ou dans Claude Code, commence par lire ce fichier, et seulement ensuite les documents dont elle a besoin.*

| Champ | Valeur |
|---|---|
| Mise à jour | 15/12/2026, 8 h 30 |
| Version en ligne | **0.7.7** – https://richardburguin-sketch.github.io/ambrea/ (15/12 : A-J4-01 rechargement de l'éditeur, A-J4-02 résolution des JPG, PR #27) ; contrôlée sur le banc |
| Jalon en cours | **J3.5 – Smartphone first** : recette TF faite le 14/12 sur le banc Linux (19 OK après la re-recette 0.7.6 du 15/12, 1 bloqué, 3 pour la testeuse) – `docs/tests/rapports/rapport-2026-12-14-TF-J3.5.md` ; restent les cas de la testeuse, puis la clôture |
| En attente aussi | **Nouvelle passe RM-J2 et RM-02 le 14 ou le 15/12 sur le téléphone de la testeuse** ; re-recette v0.4.2 (TF-J2-30 à 32) ; RM-04 et RM-05 |
| J3 | Recetté le 13/12 (24 OK, 1 bloqué, 0 KO) ; correctif 0.5.1 (A-J3-02 à 05) ; clôture après RM-02 |
| Décisions récentes | D-17 smartphone first ; D-18 toucher = sélectionner ; D-19 coups de cœur ; D-20 HEIC (v0.8) ; D-21 copie locale des photos du téléphone ; D-22 pages à la suite sur téléphone ; D-23 captures masquées ; D-25 Blurb reporté au MVP |
| Bibliothèques de référence | Smartphone de la testeuse (D-17) ; `/media/richard/Lab/Photos` (disque externe « Lab », l'ancien `D:\Photos`), 6 994 photos ; téléphone de Richard (Galaxy S20 FE, 360 px) sur le banc |
| Tests automatiques | 196 (133 unitaires et composants, 63 E2E) |
| Harnais | v1.6 – `docs/harnais-de-pratiques.md` (banc de recette Linux, § 3 quinquies : vue en lecture seule et empreinte avant / après, profil Chrome de recette, téléphone de Richard en USB) |
| Source de vérité | Ce dépôt (`docs/`). Drive `Ambrea` et projet Claude = copies de lecture, rafraîchies à chaque clôture de jalon |

## Prochaine action

0. **Banc Linux** : refaire la mesure d'indexation au calme (7,7 photos/s mesurées avec des E2E en parallèle, cible ≥ 8). Richard : retirer l'onglet Ambrea du groupe créé par erreur sur son S20.
1. **14 ou 15/12, téléphone de la testeuse** : exporter une sauvegarde (TF-J35-01), puis TF-J35-03 (« Choisir des photos », 30 photos), TF-J35-10 (captures masquées, aucune vraie photo masquée à tort) et les fiches RM-J2 et RM-02 (TF-J35-19) ; noter appareil, étapes réussies et temps. Prévenir la testeuse : sur Android, Chrome affiche **trois** fenêtres d'autorisation à la suite pour un dossier (la troisième se rate facilement).
2. Rapporter ses résultats dans une conversation de recette (skill `ambrea-recette`), à ajouter au rapport TF-J3.5.
3. **J4 recetté le 15/12** sur le banc (20/20 après la 0.7.7, `docs/tests/rapports/rapport-2026-12-15-TF-J4.md`) ; RM-05 OK ; RM-04 bloqué (compte imprimeur), contrôlé sur pièces : Saal Digital conforme, Blurb non conforme : **retiré du POC, reporté au MVP (D-25, 0.7.8)**. Puis clôtures J2, J3, J4, J3.5 (skill `/cloture`) et copies Drive et projet Claude.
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
