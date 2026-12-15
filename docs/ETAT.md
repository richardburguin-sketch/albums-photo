# État d'Ambrea – point d'entrée de chaque session

*Mis à jour à chaque fin d'étape (une ligne par champ, pas de récit). Toute conversation, dans le chat ou dans Claude Code, commence par lire ce fichier, et seulement ensuite les documents dont elle a besoin.*

| Champ | Valeur |
|---|---|
| Mise à jour | 15/12/2026, 9 h 30 |
| Version en ligne | **0.7.8** – https://richardburguin-sketch.github.io/ambrea/ (15/12 : 0.7.6 correctifs TF-J3.5, 0.7.7 A-J4-01 et A-J4-02, 0.7.8 Blurb retiré – D-25) ; contrôlée sur le banc |
| Jalon en cours | **Recettes rattrapées le 14 et le 15/12** sur le banc Linux : J3.5 (19 OK, 1 bloqué, 3 pour la testeuse) et J4 (20/20 avec la 0.7.7, RM-05 OK, RM-04 sur pièces). **Prochain : clôtures, puis cadrage J4.5 – iPhone (0.8)** |
| En attente aussi | Cas de la testeuse (TF-J35-03, 10, 19) le 15/12 au soir ; versions marquées « à recetter » (0.4.2, 0.5.1, 0.7.1 à 0.7.5) : couvertes en bonne partie par les campagnes du 14 et du 15/12, à cocher lors des clôtures |
| J3 | Recetté le 13/12 (24 OK, 1 bloqué, 0 KO) ; correctif 0.5.1 (A-J3-02 à 05) ; clôture après RM-02 |
| Décisions récentes | D-17 smartphone first ; D-18 toucher = sélectionner ; D-19 coups de cœur ; D-20 HEIC (v0.8) ; D-21 copie locale des photos du téléphone ; D-22 pages à la suite sur téléphone ; D-23 captures masquées ; D-25 Blurb reporté au MVP |
| Bibliothèques de référence | Smartphone de la testeuse (D-17) ; `/media/richard/Lab/Photos` (disque externe « Lab », l'ancien `D:\Photos`), 6 994 photos ; téléphone de Richard (Galaxy S20 FE, 360 px) sur le banc |
| Tests automatiques | 197 (134 unitaires et composants, 63 E2E) |
| Harnais | v1.6 – `docs/harnais-de-pratiques.md` (banc de recette Linux, § 3 quinquies : vue en lecture seule et empreinte avant / après, profil Chrome de recette, téléphone de Richard en USB) |
| Source de vérité | Ce dépôt (`docs/`). Drive `Ambrea` et projet Claude = copies de lecture, rafraîchies à chaque clôture de jalon |

## Prochaine action

1. **15/12 au soir, téléphone de la testeuse** (mail envoyé à Richard) : sauvegarde, TF-J35-03 (« Choisir des photos », 30 photos), TF-J35-10 (captures masquées), fiches RM-J2 et RM-02 adaptées (albums « Nos sorties », « Automne 2026 », « Pour papy »). Richard rapporte les résultats dans une conversation de recette ; les ajouter au rapport TF-J3.5.
2. **Clôtures** J2, J3, J4 puis J3.5 (skill `/cloture`) : rétrospective, indicateurs, Trajectoire ; puis copies Drive et projet Claude.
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
| Tests fonctionnels, recette, rapports | `docs/tests/` (campagnes J4 et J3.5, rapports J3 et RM-J2 ; le reste à migrer, EV-20) |
| Profils d'export imprimeur | `docs/export-profils.md` |
| Marque, design system | `docs/design-system.md` |
