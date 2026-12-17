# État d'Ambrea – point d'entrée de chaque session

*Mis à jour à chaque fin d'étape (une ligne par champ, pas de récit). Toute conversation, dans le chat ou dans Claude Code, commence par lire ce fichier, et seulement ensuite les documents dont elle a besoin.*

| Champ | Valeur |
|---|---|
| Mise à jour | 17/12/2026 : analyse concurrentielle reportée (D-40 à D-44, EV-55 à EV-71 ; TRAJECTOIRE v2.1, cahier des charges § 9, § 10 et § 12, backlog des idées). Avant : 16/12/2026, 0 h (correctif 0.7.9 vérifié et proposé en PR ; D-26 à D-37 reportés) |
| Version en ligne | **0.7.8** – https://richardburguin-sketch.github.io/ambrea/ (15/12 : 0.7.6 correctifs TF-J3.5, 0.7.7 A-J4-01 et A-J4-02, 0.7.8 Blurb retiré – D-25) ; contrôlée sur le S20 du banc |
| Correctif en cours | **0.7.9** (fiche J3.5-soir passée par Richard sur son S25 FE : 3,7/5, M1 4,0, M2 3,3) : A-J3.5-RM-01 (valider le recadrage), RM-02 (Retour Android pendant un recadrage), RM-03 avec D-34 (pages ajoutées et supprimées par deux), D-33 (légende sur tous les modèles, règle RM-08), D-35 (textes longs, règle RM-04). `npm run verify` vert en local. Reportés en 0.7.10 : RM-05 (durée d'export), RM-06 (« Enregistré »), RM-07 (liseré du PDF) |
| Jalon en cours | **J3.5, non clôturable en l'état** (D-26) : re-recette de la 0.7.9 sur le banc, puis mini-fiche M2 par la testeuse (note ≥ 4) |
| En attente aussi | Réserve RM-02 (J3) ; cas TF-J3 bloqué à identifier ; 0.7.1 à 0.7.5 (A-J35-02, EV-30, A-J35-03) à cocher sur le banc ; 0.4.2 : TF-J2-30 à 32 à rejouer à la recette J4.5 (A-v041-03). Depuis le harnais v1.7, tout correctif est re-recetté dans la foulée |
| Clôtures | J2 et J3 clos le 15/12 avec réserves (fiches RM-J2 3,3/5 et RM-02 interrompue : reprises par J3.5) ; J4 clos le 15/12. Rapports : `docs/tests/rapports/` |
| Décisions récentes | D-17 smartphone first ; D-18 toucher = sélectionner ; D-19 coups de cœur ; D-20 HEIC (v0.8) ; D-21 copie locale des photos du téléphone ; D-22 pages à la suite sur téléphone ; D-23 captures masquées ; D-25 Blurb reporté au MVP ; **D-26** recette utilisatrice d'abord ; **D-27** testeur iPhone facultatif ; **D-28** 0.9 recentrée simplicité ; **D-29** pas de livre imprimé au POC ; **D-30** format = réglage de l'album ; **D-31** coups de cœur dans « Ajouter des photos » ; **D-32** mention visible sur le PDF de partage ; **D-33** légende sur tous les modèles ; **D-34** pages ajoutées et supprimées par deux ; **D-35** textes longs réduits puis limités ; **D-36** S20 FE dédié au banc ; **D-37** boîte de recette `ambrea.recette@gmail.com` ; **D-40 à D-44** (17/12, analyse concurrentielle) : relecture avant export en 0.9, pérennité des albums au MVP, IDEA-01 avancée en V1, principes produit, modèle gratuit sans abonnement |
| Bibliothèques de référence | Smartphone de la testeuse (D-17) ; `/media/richard/Lab/Photos` (disque externe « Lab », l'ancien `D:\Photos`), 6 994 photos ; S25 FE de Richard pour la RM |
| Téléphone du banc (D-36) | SM-G781B (Galaxy S20 FE 5G), Android 13 ; **largeur CSS 360 px** ; Chrome **159.0.8154.81** (mis à jour le 15/12 ; 111 d'usine) ; compte Google de test `ambrea.recette@gmail.com` (D-37), compte personnel de Richard retiré ; écran toujours allumé sur USB ; corpus de **11 photos** JPEG (30 Mo) dans `~/ambrea-lab/corpus-s20/`, empreintes `~/ambrea-lab/corpus-s20.sha256`. Contrôle 0.7.8 du 15/12 OK (ouverture, version, navigation, aucun débordement à 360 px, Retour) ; grand texte à refaire avec le réglage de Chrome |
| Recette utilisatrice (EV-49, D-37) | Fiche cliquable : artefact « Fiche de test Ambrea » (https://claude.ai/artifact/5voATTXVXzQ6v76mVeqE4o), données de campagne dans le bloc `CAMP` ; réponses par mail à **`ambrea.recette@gmail.com`** (format « ambrea-fiche v1 ») ; tâche planifiée « Relève des retours de recette Ambrea » chaque matin à 7 h 51 (seule expéditrice lue : la testeuse ; aucun envoi) ; propositions dans `claude/tests/retours/` du projet claude.ai ; libellés « Ambrea/Recette », « …/Traité » et « Ambrea/Archives ». Connecteur Gmail de Claude relié à ambrea.recette. Mails à la testeuse : depuis ambrea.recette, chacun montré à Richard et envoyé seulement après son accord |
| Tests automatiques | 220 (137 unitaires et composants, 83 E2E) |
| Harnais | v1.8 – `docs/harnais-de-pratiques.md` (v1.8 : recette d'abord D-26, fiche cliquable EV-49, S20 dédié D-36, boîte de recette D-37 ; v1.7 : re-recette d'un correctif dans la foulée ; v1.6 : banc de recette Linux, § 3 quinquies) |
| Source de vérité | Ce dépôt (`docs/`). Drive `Ambrea` et projet Claude = copies de lecture, rafraîchies à chaque clôture de jalon |

## Prochaine action

1. **0.7.9** : fusion de la PR après CI verte, contrôle de mise en ligne, **re-recette sur le S20** (recadrage et Retour au geste Android, boutons de pages, légende avec le clavier ouvert, lisibilité des légendes, grand texte 130 et 150 %, PDF de partage avec et sans légende) ; cocher aussi 0.7.1 à 0.7.5 et identifier le cas TF-J3 bloqué. À observer : deux touchers rapides sur deux photos du sélecteur « Ajouter des photos » ouvrent la vue en grand.
2. **Mini-fiche M2 par la testeuse** (D-26) : bloc `CAMP` de la fiche ; mail depuis ambrea.recette après accord de Richard. Puis **clôture J3.5** (`/cloture`) et copies à rafraîchir (projet Claude, deck Trajectoire).
3. **0.7.10** : RM-05, RM-06, RM-07 ; légende ancienne de 120 à 300 caractères dans le PDF ; vérifier qu'un éditeur ouvert pendant une analyse n'écrase pas les pages ajoutées.
4. **PR #23** (D-24, mode sombre) : à fermer sans la refaire (D-28). D-24 n'est pas encore écrit au journal du cahier des charges.
5. **Cadrage** des EV issues de D-30 à D-32, puis **J4.5 – iPhone (0.8)** : HEIC (D-20, EV-04, EV-29), 360 px dans les E2E (EV-32).
6. Après la clôture de J3.5, en même temps que le cadrage de la 0.9 : intégrer EV-55 (contrôles avant export, D-40) au périmètre de la 0.9 ; rien d'autre de l'analyse du 17/12 ne touche le POC (EV-56 à EV-71 : MVP, V1, V2).
7. Banc : refaire la mesure d'indexation au calme (7,7 photos/s, cible ≥ 8). Lancement : `docs/SETUP-PC-LOCAL.md` § 6.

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
