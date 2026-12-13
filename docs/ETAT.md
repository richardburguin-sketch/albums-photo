# État d'Ambrea – point d'entrée de chaque session

*Mis à jour à chaque fin d'étape (une ligne par champ, pas de récit). Toute conversation, dans le chat ou dans Claude Code, commence par lire ce fichier, et seulement ensuite les documents dont elle a besoin.*

| Champ | Valeur |
|---|---|
| Mise à jour | 13/12/2026 |
| Version en ligne | **0.5.0** – https://richardburguin-sketch.github.io/ambrea/ (0.5.1 et 0.6.0 en attente de fusion : PR #11 puis PR J4) |
| Jalon en cours | **J4 – Export** (v0.6.0, D-16) : développé, **relecture hors contexte puis fusion, puis recette TF-J4** (`docs/tests/campagne-TF-J4.md`) |
| En attente aussi | Re-recette v0.4.2 (TF-J2-30 à 32) ; fiches utilisatrices RM-J2 et RM-02/RM-03 (consignes envoyées à Richard le 13/12) ; RM-04 et RM-05 |
| J3 | Recetté le 13/12 (24 OK, 1 bloqué, 0 KO) ; correctif 0.5.1 (A-J3-02 à 05) ; clôture après RM-02 |
| Décisions récentes | D-14 J3 ; D-15 harnais v1.3 « mode économe » ; D-16 J4 (3 profils, JPG, PDF de partage, EV-05) |
| Bibliothèque de référence | `D:\Photos`, **6 992 photos** ; album « Test J3 » gardé comme jeu de test jusqu'au nettoyage de TF-J4 |
| Tests automatiques | 148 (107 unitaires, 41 E2E) |
| Harnais | v1.3 – `docs/harnais-de-pratiques.md` (§ 10 : mode économe) |
| Source de vérité | Ce dépôt (`docs/`). Drive `Ambrea` et projet Claude = copies de lecture, rafraîchies à chaque clôture de jalon |

## Prochaine action

1. **Fusionner PR #11 (0.5.1) puis la PR J4 (0.6.0)** après relecture hors contexte ; contrôle de mise en ligne de 2 min.
2. **Ce soir avec Richard** : re-recette 0.4.2, fiches RM-J2 et RM-02/RM-03, puis campagne TF-J4 (`/campagne-tf J4`) et RM-04 / RM-05.
3. **Clôtures J2, J3 puis J4** (`/cloture`). Installer le PC local (`docs/SETUP-PC-LOCAL.md`) et finir la migration des tests (EV-20).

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
