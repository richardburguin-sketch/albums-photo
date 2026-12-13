# Campagne TF-J3.5 – Smartphone first (v0.7)

*v1.0 – 14/12/2026 – écrite avant le code. Décisions : D-17 à D-19, D-21 à D-23. Registre : A-RM-05 à 08, EV-22 à EV-25. À fusionner dans `tests-fonctionnels.md` lors de la migration des tests (EV-20).*

Version testée : **0.7.0**. **Smartphone d'abord** (harnais v1.4) : chaque cas `[auto]` tourne en 412 × 915, puis tablette et PC ; les cas `[humain]` se font sur le téléphone Android de la testeuse, puis sur le PC de Richard (`D:\Photos`). **Sauvegarde exportée au début** sur chaque appareil.

| ID | Exécutant | Étapes | Résultat attendu |
|---|---|---|---|
| TF-J35-00 | Claude | **Contrôle de mise en ligne** (PC) | « Version 0.7.0 » ; bibliothèque, albums et favoris (devenus coups de cœur) intacts ; aucune erreur console |
| TF-J35-01 | 👤 Richard | Sur le téléphone : **« Exporter une sauvegarde »** | Fichier téléchargé |
| **Photos du téléphone (D-21, EV-23, EV-24)** | | | |
| TF-J35-02 | Claude `[auto]` | Téléphone : écran d'accueil et bibliothèque | Bouton principal **« Choisir des photos »** ; « Ajouter un dossier » en second ; une seule ligne |
| TF-J35-03 | 👤 Testeuse `[humain]` | **« Choisir des photos »** : en choisir 30 dans la galerie du téléphone | Sélecteur du téléphone ; avant l'analyse : « 30 photos · environ N s » ; progression avec temps restant ; les 30 photos dans la bibliothèque |
| TF-J35-04 | Claude `[auto]` | Recharger la page, ouvrir une photo en grand | Original en pleine qualité (copie locale), pas « Aperçu réduit » ; « Mes dossiers » indique l'espace occupé |
| TF-J35-05 | Claude `[auto]` | Exporter un PDF imprimeur d'un album fait de ces photos, après rechargement | Export complet en 300 dpi, sans demande de photo |
| TF-J35-06 | Claude `[auto]` | « Mes dossiers » › retirer la source « Photos du téléphone » (confirmation) | Copies supprimées, espace libéré ; photos retirées de la bibliothèque ; albums signalent les photos manquantes ; photos du téléphone intactes |
| TF-J35-07 | 👤 Richard | PC : **« Ajouter un dossier »** `D:\Photos` (déjà indexé) | « Tout est à jour » ; estimation affichée avant une nouvelle analyse ; aucun fichier copié pour un dossier du PC |
| **Masquer (D-23, EV-22)** | | | |
| TF-J35-08 | Claude `[auto]` | Bibliothèque avec captures d'écran synthétiques | Captures absentes de la galerie ; « N captures masquées · Afficher » |
| TF-J35-09 | Claude `[auto]` | Sélectionner 2 photos › **« Masquer »** ; filtre **« Photos masquées »** ; **« Réafficher »** une photo | Les 2 photos disparaissent ; on les retrouve dans « Photos masquées » ; la photo réaffichée revient ; rien sur le disque ; état gardé après rechargement et dans la sauvegarde |
| TF-J35-10 | 👤 Testeuse `[humain]` | Sur sa vraie galerie | Ses captures d'écran n'encombrent plus ; aucune vraie photo masquée à tort (sinon : noter laquelle) |
| **Coups de cœur (D-19, EV-25)** | | | |
| TF-J35-11 | Claude `[auto]` | Vue en grand › **♡** ; barre de sélection › **« Coup de cœur »** sur 3 photos ; filtre **« Coups de cœur »** | Plus de cœur sur les vignettes ; les 4 photos dans le filtre ; anciens favoris présents |
| TF-J35-12 | Claude `[auto]` | Créer « Été » › **« Ajouter mes coups de cœur de cette période »** (juillet – août) | Seuls les coups de cœur de la période sont ajoutés |
| TF-J35-13 | Claude `[auto]` | « Mettre en page » › « Placer les photos pour moi » | Les coups de cœur sont en pleine page ; la couverture propose un coup de cœur |
| **Éditeur sur téléphone (D-22, A-RM-05 à 08)** | | | |
| TF-J35-14 | Claude `[auto]` | Téléphone : ouvrir l'éditeur d'un album de 12 photos | Couverture puis pages **les unes sous les autres**, défilement vertical ; numéro sous chaque page ; aucun défilement horizontal |
| TF-J35-15 | Claude `[auto]` | Tablette et PC : même album | Double page avec **pli central** et numéros ; **planche de vignettes** de toutes les pages ; « Pages 4–5 sur 12 » |
| TF-J35-16 | Claude `[auto]` | **Toucher le titre** de la couverture, écrire « Notre été » | Champ du titre ouvert directement (crayon visible) ; titre affiché sur la couverture |
| TF-J35-17 | Claude `[auto]` | Barre d'outils sur téléphone | Une ligne : ↶ ↷, « Imprimer ou partager », menu **« … »** (Ajouter des pages, Replacer automatiquement) |
| TF-J35-18 | Claude `[auto]` | Bouton « Retour » du téléphone depuis le menu « … », une page et l'éditeur | Ferme le menu, puis revient à l'album (A-RM-01 non régressé) |
| **Parcours et contrôles** | | | |
| TF-J35-19 | 👤 Testeuse `[humain]` | **Fiches RM-J2 et RM-02** sur son téléphone, avec ses photos | Missions réussies sans aide ; moyenne ≥ 4 / 5 ; appareil, étapes réussies et temps notés |
| TF-J35-20 | Claude | **EN** sur tous les nouveaux écrans | « Choose photos », « Hide », « Hidden photos », « Favourite » (coup de cœur), « Add my favourites from this period »… ; aucune clé brute |
| TF-J35-21 | Claude | **Contrôle « grands-parents »** : zoom 150 %, clavier seul (masquer, coup de cœur, titre de couverture) | Rien de coupé ; tout faisable au clavier, focus visible |
| TF-J35-22 | Claude `[auto]` | Journal réseau pendant le choix, la copie et l'export | Aucune requête hors de l'application (règle n° 3) |
