# État d'Ambrea – point d'entrée de chaque session

*Mis à jour à chaque fin d'étape (une ligne par champ, pas de récit). Toute conversation, dans le chat ou dans Claude Code, commence par lire ce fichier, et seulement ensuite les documents dont elle a besoin.*

| Champ | Valeur |
|---|---|
| Mise à jour | 13/12/2026, 23 h 45 |
| Version en ligne | **0.6.0** – https://richardburguin-sketch.github.io/ambrea/ (0.6.1 en PR #13, CI verte : correctifs RM-J2 / RM-02) |
| Jalon en cours | **Correctif 0.6.1** (retour arrière, repères, gestes D-18) issu des fiches RM-J2 / RM-02 faites sur smartphone ; puis recette TF-J4 |
| En attente aussi | **Nouvelle passe RM-J2 et RM-02 le 14 ou le 15/12 sur le téléphone de la testeuse** ; re-recette v0.4.2 (TF-J2-30 à 32) ; RM-04 et RM-05 |
| J3 | Recetté le 13/12 (24 OK, 1 bloqué, 0 KO) ; correctif 0.5.1 (A-J3-02 à 05) ; clôture après RM-02 |
| Décisions récentes | D-17 smartphone first ; D-18 toucher = sélectionner ; D-19 coups de cœur ; D-20 HEIC dans le POC (v0.8) |
| Bibliothèques de référence | Smartphone de la testeuse (D-17) ; `D:\Photos` (disque externe de Richard), 6 992 photos |
| Tests automatiques | 158 (110 unitaires et composants, 48 E2E) |
| Harnais | v1.4 – `docs/harnais-de-pratiques.md` (smartphone first dans « terminé » ; § 10 : mode économe) |
| Source de vérité | Ce dépôt (`docs/`). Drive `Ambrea` et projet Claude = copies de lecture, rafraîchies à chaque clôture de jalon |

## Prochaine action

1. **Fusionner la PR #13 (0.6.1)** après relecture hors contexte (touche la navigation, pas la lecture des photos ni la persistance) ; contrôle de mise en ligne de 2 min, puis 5 min sur un vrai téléphone (bouton « Retour », sélection, appui long).
2. **14 ou 15/12** : nouvelle passe des fiches RM-J2 et RM-02 sur le téléphone de la testeuse ; noter appareil, étapes réussies et temps. Rapport : `docs/tests/rapports/rapport-2026-12-13-RM-J2-RM-02.md`.
3. Recette TF-J4, puis clôtures J2, J3, J4 ; cadrage de J3.5 (v0.7, smartphone first).

## Où trouver quoi

| Besoin | Fichier |
|---|---|
| Façon de travailler | `docs/harnais-de-pratiques.md` |
| Versions, jalons, registre des évolutions | `docs/TRAJECTOIRE.md` |
| Besoin, décisions (D-xx) | `docs/cahier-des-charges.md` |
| Tests automatisés | `docs/plan-de-tests.md` |
| Tests fonctionnels, recette, rapports | `docs/tests/` (campagne J4 et rapport J3 ; le reste à migrer, EV-20) |
| Profils d'export imprimeur | `docs/export-profils.md` |
| Marque, design system | `docs/design-system.md` |
