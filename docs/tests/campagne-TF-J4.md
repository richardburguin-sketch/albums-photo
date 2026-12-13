# Campagne TF-J4 – Export (v0.6.0)

*v1.1 – 13/12/2026 – écrite avant le code (v1.0), libellés alignés sur l'interface livrée (v1.1). Décision : D-16. Profils : `docs/export-profils.md`. À fusionner dans `tests-fonctionnels.md` lors de la migration des tests (EV-20).*

Version testée : **0.6.0**. Point de départ : bibliothèque réelle (`D:\Photos`, 6 992 photos) et album **« Test J3 »** gardé de la campagne J3 (couverture « Notre fin d'été 2026 », légende « Plage de Pornic », recadrage à 150 %, photo floue Photo0038, une case vide). **Sauvegarde exportée au début.**

Vérification des fichiers par Claude : l'export est **intercepté dans la page** (pas de téléchargement sur le PC), puis analysé (dimensions, nombre de pages, boîtes PDF, métadonnées). Le contrôle visuel du vrai fichier est fait par Richard (RM-04, RM-05). Cas déjà automatisés : E2E-J4-01 à 03, UT-J4-01 à 08 (`[auto]`).

**Vocabulaire de l'interface** : bouton ambre **« Exporter »** dans l'éditeur ; fenêtre **« Exporter l'album »**, question « Que voulez-vous obtenir ? » : **« PDF pour l'imprimeur »**, **« Images JPG page par page »**, **« PDF à partager »** ; liste **« Imprimeur »** : « Saal Digital », « Blurb », « Autre imprimeur (générique) » ; case **« Ajouter la mention « Made with Ambrea » en bas de la dernière page »** ; pendant l'export « Page x sur N » et **« Arrêter l'export »** ; à la fin « Votre fichier est prêt. » et **« Télécharger la couverture (JPG) »** ; à la création d'un album : **« Format du livre »** (« Carré 30 × 30 cm », « Paysage 28 × 21 cm », « Carré 20 × 20 cm »).

| ID | Exécutant | Étapes | Résultat attendu |
|---|---|---|---|
| TF-J4-00 | Claude | **Contrôle de mise en ligne** | « Version 0.6.0 – démonstration » ; 6 992 photos ; « Test J3 » intact (13 pages, légende, recadrage), affiché « Format : Carré 30 × 30 cm » ; aucune erreur console |
| TF-J4-01 | 👤 Richard | Dans « Mes albums », **« Exporter une sauvegarde »** | Fichier téléchargé |
| TF-J4-02 | Claude `[auto]` | **« Créer un album »** « Test J4 paysage » : choisir « Paysage 28 × 21 cm » ; 12 photos ; « Mettre en page » › « Remplir automatiquement » | 3 formats, 30 × 30 coché par défaut ; « Format : Paysage 28 × 21 cm » dans l'album ; pages au rapport 4:3 [EV-05] |
| TF-J4-03 | Claude | Ouvrir « Test J3 » ; chercher un moyen de changer son format | Format affiché, aucun moyen de le changer (fixé à la création, D-16) |
| TF-J4-04 | Claude | Éditeur de « Test J3 » : **« Exporter »** | 3 types d'export ; « PDF pour l'imprimeur » et « Saal Digital » proposés par défaut ; mention cochée |
| TF-J4-05 | Claude | Lire les avertissements avant l'export ; **« Voir la page concernée »** | « 1 photo risque d'être floue à l'impression. » et « 1 case est vide : elle restera blanche. » ; le bouton ferme la fenêtre et affiche la page concernée |
| TF-J4-06 | Claude `[auto]` | **PDF Saal Digital** de « Test J3 » | `Test J3 - Saal Digital - pages intérieures.pdf` : 12 pages (intérieur seul, nombre pair) de 306 × 306 mm (30 × 30 + 3 mm), TrimBox 300 × 300 mm ; producteur « Ambrea » ; < 200 Mo |
| TF-J4-07 | Claude | **PDF Blurb**, puis **PDF générique** | Blurb : pages de 307,975 × 311,15 mm (12 × 12 po + 0,125 po hors reliure), fond perdu alterné droite / gauche ; générique : 306 × 306 mm |
| TF-J4-08 | Claude | Comparer à l'écran la couverture (JPG), la page légendée et la page recadrée | Titre en Fraunces, légende en Inter, recadrage à 150 % identique à l'éditeur ; rien d'important dans la zone de fond perdu |
| TF-J4-09 | Claude `[auto]` | Dernière page avec puis sans la mention ; recharger | « Made with Ambrea » discret en bas de la dernière page ; absent une fois décoché ; réglage gardé pour l'album après rechargement [D-09] |
| TF-J4-10 | Claude `[auto]` | **« Images JPG page par page »** | `Test J3 - pages JPG.zip` : 13 images (`Test J3 - page 01.jpg`… couverture comprise), 3 543 × 3 543 px (30 cm à 300 dpi) |
| TF-J4-11 | Claude `[auto]` | **« PDF à partager »** | `Test J3 - à partager.pdf` : 13 pages de 300 × 300 mm, sans fond perdu, léger (quelques Mo) |
| TF-J4-12 | Claude `[auto]` | **Métadonnées** des fichiers | Aucune donnée EXIF, aucune position GPS, aucun chemin de fichier ; pas de flux XMP |
| TF-J4-13 | Claude | **Grand album** : recréer un album de 200 photos (remplissage auto), exporter en PDF Saal ; essayer « Arrêter l'export » une fois, puis exporter jusqu'au bout | « Page x sur 88 » ; l'arrêt ramène au choix sans fichier ; export complet sans plantage (durée et taille notées) ; si > 200 Mo, l'avertissement s'affiche (EV-19) |
| TF-J4-14 | Claude `[auto]` | Exporter une sauvegarde et la lire | Champs `format` et (si décochée) `colophon: false` ; une sauvegarde J3 se réimporte en 30 × 30 [UT-J4-05] |
| TF-J4-15 | Claude | Passer en **EN** : création d'album, export, avertissements | « Book format », « Export the album », « PDF for the printer », « JPG images, page by page », « PDF to share », « Other printer (generic) » ; « Made with Ambrea » jamais traduit ; aucune clé brute |
| TF-J4-16 | Claude | **Contrôle « grands-parents »** : fenêtre étroite ; tout l'export **au clavier seul** | Rien de coupé ; fenêtre utilisable au clavier, focus visible, rendu au bouton « Exporter » à la fermeture |
| TF-J4-17 | Claude | **Formats d'écran** (si la fenêtre peut être redimensionnée ; sinon couvert par les E2E) | Tablette et téléphone : export disponible |
| TF-J4-18 | Claude | Journal réseau pendant tous les exports ; CSP | Uniquement l'application et `blob:` ; CSP présente [règle n° 3] |
| TF-J4-19 | Mixte | **Nettoyage** (accord de Richard) : supprimer « Test J3 », « Test J4 paysage » et l'album de 200 photos | Plus aucun album de test ; nettoyage indiqué dans le rapport |

### Recette utilisateur J4 (Richard)

| ID | Scénario | Critère |
|---|---|---|
| RM-04 | Déposer le PDF Saal Digital puis le PDF Blurb (et la couverture JPG) dans l'outil de commande de l'imprimeur, **sans valider la commande** | Fichiers acceptés, aperçu correct |
| RM-05 | Ouvrir le PDF à 100 % sur une page recadrée et sur la photo floue | Netteté et cadrage conformes à l'écran ; la photo floue l'est bien |
