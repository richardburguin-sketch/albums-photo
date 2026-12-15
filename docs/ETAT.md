# État d'Ambrea – point d'entrée de chaque session

*Mis à jour à chaque fin d'étape (une ligne par champ, pas de récit). Toute conversation, dans le chat ou dans Claude Code, commence par lire ce fichier, et seulement ensuite les documents dont elle a besoin.*

| Champ | Valeur |
|---|---|
| Mise à jour | 15/12/2026, 10 h 30 |
| Version en ligne | **0.7.8** – https://richardburguin-sketch.github.io/ambrea/ (15/12 : 0.7.6 correctifs TF-J3.5, 0.7.7 A-J4-01 et A-J4-02, 0.7.8 Blurb retiré – D-25) ; contrôlée sur le banc |
| Jalon en cours | **Recettes rattrapées le 14 et le 15/12** sur le banc Linux : J3.5 (19 OK, 1 bloqué, 3 pour la testeuse) et J4 (20/20 avec la 0.7.7, RM-05 OK, RM-04 sur pièces). **J2, J3 et J4 clos le 15/12** (J2 et J3 avec réserves). **Prochain : clôture J3.5 après les fiches de ce soir, puis cadrage J4.5 – iPhone (0.8)** |
| En attente aussi | Cas de la testeuse (TF-J35-03, 10, 19) le 15/12 au soir ; 0.4.2 : TF-J2-30 à 32 à rejouer à la recette J4.5 (A-v041-03) ; 0.6.1 et 0.7.1 à 0.7.5 : à cocher à la clôture J3.5. Depuis le harnais v1.7, tout correctif est re-recetté dans la foulée |
| Clôtures | J2 et J3 clos le 15/12 avec réserves (fiches RM-J2 3,3/5 et RM-02 interrompue : reprises par J3.5) ; J4 clos le 15/12. Rapports : `docs/tests/rapports/` (section « Clôture du jalon ») |
| Décisions récentes | D-17 smartphone first ; D-18 toucher = sélectionner ; D-19 coups de cœur ; D-20 HEIC (v0.8) ; D-21 copie locale des photos du téléphone ; D-22 pages à la suite sur téléphone ; D-23 captures masquées ; D-25 Blurb reporté au MVP |
| Bibliothèques de référence | Smartphone de la testeuse (D-17) ; `/media/richard/Lab/Photos` (disque externe « Lab », l'ancien `D:\Photos`), 6 994 photos ; téléphone de Richard (Galaxy S20 FE, 360 px) sur le banc |
| Tests automatiques | 197 (134 unitaires et composants, 63 E2E) |
| Harnais | v1.7 – `docs/harnais-de-pratiques.md` (v1.7 : re-recette d'un correctif dans la foulée ; exigences des tiers vérifiées au cadrage. v1.6 : banc de recette Linux, § 3 quinquies) |
| Source de vérité | Ce dépôt (`docs/`). Drive `Ambrea` et projet Claude = copies de lecture, rafraîchies à chaque clôture de jalon |

## Prochaine action

1. **15/12 au soir, téléphone de la testeuse** (mail envoyé à Richard) : sauvegarde, TF-J35-03 (« Choisir des photos », 30 photos), TF-J35-10 (captures masquées), fiches RM-J2 et RM-02 adaptées (albums « Nos sorties », « Automne 2026 », « Pour papy »). Richard rapporte les résultats dans une conversation de recette ; les ajouter au rapport TF-J3.5.
2. **Clôture J3.5** (skill `/cloture`) après les fiches de ce soir. **Copies à rafraîchir** (clôtures J2 à J4 faites) : projet Claude (ETAT, harnais, Trajectoire, cahier des charges, `docs/tests/`) et deck Trajectoire, dans le chat claude.ai ; le Drive suit par la synchronisation.
3. **PR #23** (D-24, mode sombre en 0.9) : sa branche date d'avant le 14/12 et annulerait les travaux suivants ; la refaire sur l'état actuel (D-24 au journal, tokens sombres dans `design-system.md`, mode sombre = EV-42 déjà au registre), puis fermer l'ancienne PR.
4. **Cadrage J4.5 – iPhone (0.8)** : photos HEIC (D-20, EV-04, EV-29), format 360 px dans les E2E (EV-32).
5. Banc : refaire la mesure d'indexation au calme (7,7 photos/s mesurées avec des E2E en parallèle, cible ≥ 8). Le banc se lance avec `docs/SETUP-PC-LOCAL.md` § 6 (vue en lecture seule, empreinte, profil Chrome de recette ; le disque Lab se monte avec `udisksctl mount -b /dev/sdX1` après un redémarrage).

## Où trouver quoi

| Besoin | Fichier |
|---|---|
| Façon de travailler | `docs/harnais-de-pratiques.md` |
| Versions, jalons, registre des évolutions | `docs/TRAJECTOIRE.md` |
| Besoin, décisions (D-xx) | `docs/cahier-des-charges.md` |
| Tests automatisés | `docs/plan-de-tests.md` |
| Tests fonctionnels, recette, rapports | `docs/tests/` (README, campagnes J0 à J3 dans `tests-fonctionnels.md`, puis un fichier par campagne ; `recette-utilisateur.md` ; `rapports/`) |
| Profils d'export imprimeur | `docs/export-profils.md` |
| Marque, design system | `docs/design-system.md` |
