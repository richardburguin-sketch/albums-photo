# Tests – Ambrea : organisation

*v2.0 – 15/12/2026 (migré dans le dépôt, EV-20 ; mis à jour pour le banc Linux, harnais v1.6)*

Application testée : https://richardburguin-sketch.github.io/ambrea/

## Les quatre niveaux de tests

| Niveau | Qui | Où c'est décrit | Quand |
|---|---|---|---|
| **Tests automatisés** (UT, CT, E2E, A11Y, PERF) | CI GitHub Actions, à chaque PR | `docs/plan-de-tests.md` | À chaque modification du code |
| **Tests fonctionnels** (TF) | Claude, sur le banc Linux (harnais § 3 quinquies) ; Richard pour les actions sensibles | `tests-fonctionnels.md` (J0 à J3), puis `campagne-TF-<jalon>.md` | Après chaque jalon fusionné, sur l'application en ligne |
| **Recette utilisateur** (RM) | Richard et sa femme | `recette-utilisateur.md` | Après les tests fonctionnels, sur les jalons qui le prévoient |
| **Rapports** | Claude rédige, Richard valide | `rapports/` (un fichier par campagne, `rapports/modele-rapport.md`) | À la fin de chaque campagne ; la clôture du jalon y ajoute rétrospective et indicateurs |

## Identifiants et statuts

- `TF-J1-07` : test fonctionnel n° 7 du jalon J1. `TF-DS-02` : design system (J1.5). `TF-J35-03` : jalon J3.5.
- `RM-02` : recette utilisateur n° 2 (numérotation du plan de tests).
- Statuts : **OK**, **KO** (écart, avec preuve), **Bloqué** (impossible à exécuter, avec la raison), **Non exécuté**.
- Cas marqués `[auto]` (couverts par un E2E) ou `[humain]` (ressenti, fiche, RM).

## Règles

- La vraie bibliothèque n'est lue que par la vue en lecture seule du banc ; empreinte avant / après à chaque campagne (règle n° 1).
- Sauvegarde exportée au début de chaque campagne ; nettoyage des albums de test à la fin, avec l'accord de Richard.
- Aucune photo n'est envoyée nulle part ; aucune vraie photo dans le dépôt.
