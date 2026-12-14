# État d'Ambrea – point d'entrée de chaque session

*Mis à jour à chaque fin d'étape (une ligne par champ, pas de récit). Toute conversation, dans le chat ou dans Claude Code, commence par lire ce fichier, et seulement ensuite les documents dont elle a besoin.*

| Champ | Valeur |
|---|---|
| Mise à jour | 14/12/2026, 22 h 30 |
| Version en ligne | **0.7.5** – https://richardburguin-sketch.github.io/ambrea/ (14/12 : 0.7.0 J3.5, puis correctifs A-J35-02, A-J35-03 et accueil EV-30) ; contrôlée sur le téléphone de Richard |
| Jalon en cours | **J3.5 – Smartphone first** : développé, relu hors contexte (0 bloquant), en ligne ; **reste la recette humaine** (TF-J35-01, 03, 07, 10, 19) puis la clôture |
| En attente aussi | **Nouvelle passe RM-J2 et RM-02 le 14 ou le 15/12 sur le téléphone de la testeuse** ; re-recette v0.4.2 (TF-J2-30 à 32) ; RM-04 et RM-05 |
| J3 | Recetté le 13/12 (24 OK, 1 bloqué, 0 KO) ; correctif 0.5.1 (A-J3-02 à 05) ; clôture après RM-02 |
| Décisions récentes | D-17 smartphone first ; D-18 toucher = sélectionner ; D-19 coups de cœur ; D-20 HEIC (v0.8) ; D-21 copie locale des photos du téléphone ; D-22 pages à la suite sur téléphone ; D-23 captures masquées ; D-24 mode sombre (v0.9, interface seule, Auto + bascule) |
| Bibliothèques de référence | Smartphone de la testeuse (D-17) ; `D:\Photos` (disque externe de Richard), 6 992 photos |
| Tests automatiques | 188 (128 unitaires et composants, 60 E2E) |
| Harnais | v1.5 – `docs/harnais-de-pratiques.md` (touchers et grand texte en E2E ; vrai téléphone juste après chaque mise en ligne ; fusion sur « OK » explicite) |
| Source de vérité | Ce dépôt (`docs/`). Drive `Ambrea` et projet Claude = copies de lecture, rafraîchies à chaque clôture de jalon |

## Prochaine action

1. **14 ou 15/12, téléphone de la testeuse** : exporter une sauvegarde (TF-J35-01), puis TF-J35-03 (« Choisir des photos », 30 photos), TF-J35-10 (captures masquées, aucune vraie photo masquée à tort) et les fiches RM-J2 et RM-02 (TF-J35-19) ; noter appareil, étapes réussies et temps.
2. **PC de Richard** : TF-J35-07 (`D:\Photos` : « Tout est à jour », aucune copie).
3. Rapporter les résultats dans une conversation de recette (skill `ambrea-recette`) : rapport TF-J3.5, anomalies au registre.
4. Recette TF-J4 ; clôtures J2, J3, J4, J3.5 (skill `/cloture`), puis rafraîchir les copies Drive et projet Claude.
5. À arbitrer : A-J35-01 (double-clic bas d'écran sur PC), EV-28 (pages sur téléphone).
6. **Rythme (harnais § 3 quater)** : pas de développement au-delà des correctifs J3.5 avant la passe RM-J2 / RM-02 et les clôtures J2, J3, J4 et J3.5 ; la v0.9 « Personnalisation » (dont le mode sombre, D-24) attend.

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
