# État d'Ambrea – point d'entrée de chaque session

*Mis à jour à chaque fin d'étape (une ligne par champ, pas de récit). Toute conversation, dans le chat ou dans Claude Code, commence par lire ce fichier, et seulement ensuite les documents dont elle a besoin.*

| Champ | Valeur |
|---|---|
| Mise à jour | 14/12/2026, 11 h |
| Version en ligne | **0.7.0** puis 0.7.1 et 0.7.2 (A-J35-02 : message « analyse interrompue » sur une ligne, replié, ✕) 0.7.3, 0.7.4 (EV-30 : accueil réaligné, une phrase de confiance) et 0.7.5 (A-J35-03 : repli du haut, grand texte) – https://richardburguin-sketch.github.io/ambrea/ (PR #14 fusionnée le 14/12, déploiement réussi ; contrôle de mise en ligne TF-J35-00 à faire) |
| Jalon en cours | **J3.5 – Smartphone first (v0.7.0)** : développé sur `feat/j3.5-smartphone-first` (4 lots, une seule PR) ; cas `[auto]` de TF-J3.5 automatisés (E2E-J35-01 à 08, PC et téléphone) ; relu hors contexte (0 bloquant), **fusionné** ; reste la recette humaine (TF-J35-00, 01, 03, 07, 10, 19) |
| En attente aussi | **Nouvelle passe RM-J2 et RM-02 le 14 ou le 15/12 sur le téléphone de la testeuse** ; re-recette v0.4.2 (TF-J2-30 à 32) ; RM-04 et RM-05 |
| J3 | Recetté le 13/12 (24 OK, 1 bloqué, 0 KO) ; correctif 0.5.1 (A-J3-02 à 05) ; clôture après RM-02 |
| Décisions récentes | D-17 smartphone first ; D-18 toucher = sélectionner ; D-19 coups de cœur ; D-20 HEIC (v0.8) ; D-21 copie locale des photos du téléphone ; D-22 pages à la suite sur téléphone ; D-23 captures masquées |
| Bibliothèques de référence | Smartphone de la testeuse (D-17) ; `D:\Photos` (disque externe de Richard), 6 992 photos |
| Tests automatiques | 188 (128 unitaires et composants, 60 E2E) |
| Harnais | v1.4 – `docs/harnais-de-pratiques.md` (smartphone first dans « terminé » ; § 10 : mode économe) |
| Source de vérité | Ce dépôt (`docs/`). Drive `Ambrea` et projet Claude = copies de lecture, rafraîchies à chaque clôture de jalon |

## Prochaine action

1. **Richard, avant la passe utilisatrice** : 5 min sur un vrai téléphone avec la 0.6.1 (bouton « Retour », toucher = sélectionner, appui long = agrandir).
2. **14 ou 15/12** : nouvelle passe RM-J2 et RM-02 sur le téléphone de la testeuse ; noter appareil, étapes réussies et temps.
3. **Contrôle de mise en ligne v0.7.0** (TF-J35-00) : « Version 0.7.0 », albums et coups de cœur intacts.
4. **Recette TF-J3.5** : sauvegarde d'abord (TF-J35-01) ; « Choisir des photos » sur le téléphone de la testeuse (TF-J35-03, 10, 19) ; `D:\Photos` sur le PC (TF-J35-07).
5. Recette TF-J4 ; clôtures J2, J3, J4, J3.5.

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
