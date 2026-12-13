# État d'Ambrea – point d'entrée de chaque session

*Mis à jour à chaque fin d'étape (une ligne par champ, pas de récit). Toute conversation, dans le chat ou dans Claude Code, commence par lire ce fichier, et seulement ensuite les documents dont elle a besoin.*

| Champ | Valeur |
|---|---|
| Mise à jour | 13/12/2026 |
| Version en ligne | **0.5.0** – https://richardburguin-sketch.github.io/ambrea/ |
| Jalon en cours | **J3 – Éditeur de pages** : livré, **recette à faire** (campagne TF-J3, 24 cas) |
| En attente aussi | Re-recette v0.4.2 (TF-J2-30 à 32) ; fiche utilisatrice RM-J2 ; vrai smartphone TF-J3-24 |
| Prochain jalon | J4 – Export PDF / JPG (v0.6) : **pas de démarrage avant la clôture de J2 et J3** |
| Décisions récentes | D-13 dédoublonnage natif ; D-14 J3 (6 modèles, remplissage auto, double page) ; D-15 harnais v1.3 « mode économe » |
| Bibliothèque de référence | `D:\Photos`, 6 585 photos |
| Tests automatiques | 134 (97 unitaires, 37 E2E) |
| Harnais | v1.3 – `docs/harnais-de-pratiques.md` (§ 10 : mode économe) |
| Source de vérité | Ce dépôt (`docs/`). Drive `Ambrea` = copie de lecture, rafraîchie à chaque clôture de jalon |

## Prochaine action

1. **Installer le PC local** : suivre `docs/SETUP-PC-LOCAL.md` (environ 45 min).
2. **Premier travail dans Claude Code** (étape de migration, sans coût de contexte) : copier dans `docs/tests/` les fichiers du dossier Drive synchronisé `Ambrea/04 Tests/` (`tests-fonctionnels.md`, `recette-utilisateur.md`, `README-tests.md`, `Rapports/`), committer, puis retirer ces fichiers du projet Claude.
3. **Recettes J2 v0.4.2 et J3**, en commençant par automatiser en E2E les cas TF-J3 qui peuvent l'être (commande `/campagne-tf J3`).

## Où trouver quoi

| Besoin | Fichier |
|---|---|
| Façon de travailler | `docs/harnais-de-pratiques.md` |
| Versions, jalons, registre des évolutions | `docs/TRAJECTOIRE.md` |
| Besoin, décisions (D-xx) | `docs/cahier-des-charges.md` |
| Tests automatisés | `docs/plan-de-tests.md` |
| Tests fonctionnels, recette, rapports | `docs/tests/` (après migration ; d'ici là Drive `04 Tests`) |
| Marque, design system | `docs/design-system.md` |
