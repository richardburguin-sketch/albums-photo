# Tests fonctionnels – Ambrea (campagnes J0 à J3)

*v1.4 – 15/12/2026 (migré dans le dépôt, EV-20 ; contenu v1.3 du 13/12 inchangé) – application : https://richardburguin-sketch.github.io/ambrea/ – exécution d'origine : Claude dans Chrome (👤 = geste de Richard) – cycle décrit dans `docs/harnais-de-pratiques.md`. Les campagnes suivantes ont chacune leur fichier : `campagne-TF-J3.5.md`, `campagne-TF-J4.md`. Depuis le harnais v1.6, les campagnes se jouent sur le banc Linux (§ 3 quinquies) : `D:\Photos` y devient `/media/richard/Lab/Photos`, en lecture seule.*

Chaque test indique l'exécutant, les étapes et le résultat attendu, avec les libellés exacts de l'interface. La correspondance avec le plan de tests automatisés est donnée entre crochets. Les campagnes J0, J1 et J1.5 ont été exécutées le 12/12/2026 (rapports dans `rapports/` du Drive d'origine) ; leurs libellés correspondent aux versions de l'époque.

## 1. Préparation (Richard, une fois, 10 min)

| Élément | Détail |
|---|---|
| Navigateur | Chrome à jour, extension Claude in Chrome connectée, langue de Chrome : français |
| Dossier de test A | `Images\Test Ambrea` : environ 100 photos **copiées** depuis D:, dont des photos prises **en portrait**, 2 ou 3 **HEIC**, 1 ou 2 images **sans date** (capture d'écran, image WhatsApp) et 1 **PNG** |
| Dossier de test B | `Images\Test Ambrea 2` : environ 20 autres photos (pour l'ajout d'un 2e dossier) |
| Dossier de test C | Un dossier d'environ 1 000 photos sur D: (pour l'interruption et la reprise) |
| Photos repères | 3 photos dont vous connaissez la date : à noter ci-dessous avant la campagne |

| Photo repère | Nom du fichier | Date de prise de vue |
|---|---|---|
| Repère 1 | … | … |
| Repère 2 | … | … |
| Repère 3 (portrait) | … | … |

## 2. Campagne J0 – Socle (Claude seul, environ 10 min)

| ID | Exécutant | Étapes | Résultat attendu |
|---|---|---|---|
| TF-J0-01 | Claude | Ouvrir l'URL dans un nouvel onglet ; lire le titre de l'onglet, le pied de page et la console | Page affichée ; pied de page « Version 0.2.0 – démonstration » ; aucune erreur dans la console |
| TF-J0-02 | Claude | Lire les libellés au premier affichage | Interface en français (langue de Chrome) : « Bienvenue », navigation « Accueil » / « Ma bibliothèque » [CT-02] |
| TF-J0-03 | Claude | Cliquer sur **EN** dans la barre du haut, puis sur **FR** | Tous les libellés changent aussitôt ; aucun rechargement de la page dans le journal réseau [CT-01] |
| TF-J0-04 | Claude | Choisir **EN**, recharger la page | L'interface reste en anglais [CT-01] |
| TF-J0-05 | Claude | Sur chaque écran (Accueil, Ma bibliothèque), en FR puis en EN, relever tout le texte affiché | Aucune clé brute du type `home.title` ; aucun mélange des deux langues [E2E-12] |
| TF-J0-06 | Claude | Appuyer sur Tab de façon répétée depuis le haut de la page ; capture à chaque étape clé | Chaque élément interactif reçoit le focus dans un ordre logique, avec un contour visible [A11Y-02] |
| TF-J0-07 | Claude | Réduire la fenêtre à environ 960 px de large (équivalent d'un zoom à 150 %) | Rien ne se chevauche ni ne sort de l'écran ; textes lisibles |
| TF-J0-08 | Claude | Relire le journal réseau depuis l'ouverture | Toutes les requêtes vont vers `richardburguin-sketch.github.io` ; aucune vers un autre domaine (polices, statistiques…) [E2E-13] |
| TF-J0-09 | Claude | Ouvrir l'onglet **Actions** du dépôt GitHub | Les derniers passages « CI » et « Deploy » de `main` sont verts |

## 3. Campagne J1 – Bibliothèque (mixte, environ 45 min, hors grand test)

Point de départ : application ouverte, **session vierge** (Claude efface les données du site après accord de Richard).

| ID | Exécutant | Étapes | Résultat attendu |
|---|---|---|---|
| TF-J1-01 | Mixte | Claude clique sur **« Choisir mon dossier de photos »**. 👤 Richard choisit le dossier A dans la fenêtre Windows et accepte la demande de Chrome | La demande de Chrome porte uniquement sur l'affichage des fichiers (lecture), jamais sur leur modification ; Claude en fait une capture [UT-06] |
| TF-J1-02 | Claude | Observer le panneau « Analyse des photos » jusqu'à la fin ; essayer d'ouvrir une photo pendant l'analyse | « N photos analysées sur M » progresse ; la galerie est déjà utilisable ; fin : « Terminé : N nouvelles photos ajoutées » ; N = nombre de JPEG, PNG et WebP du dossier [E2E-01] |
| TF-J1-03 | Claude | Lire les intertitres de la galerie ; retrouver les 3 photos repères | Classement par année puis par mois ; chaque repère est sous le bon mois [E2E-01, UT-01] |
| TF-J1-04 | Claude | Capture des photos prises en portrait, dont le repère 3 | Photos dans le bon sens, pas couchées [UT-03] |
| TF-J1-05 | Claude | Repérer les fichiers HEIC ; lire le compteur sous le titre « Ma bibliothèque » | Vignettes « Format non pris en charge » ; « N fichiers dans un format non pris en charge » avec N = nombre de HEIC ; l'analyse est allée au bout [UT-05, E2E-14] |
| TF-J1-06 | Claude | Ouvrir une image sans date (capture d'écran) | Mention « date estimée » [UT-02] |
| TF-J1-07 | Claude | Ouvrir une photo (clic, puis Entrée au clavier) ; flèches → et ← ; Échap | Vue « Photo en grand », position « x sur N » qui change, fermeture par Échap [CT-05] |
| TF-J1-08 | Claude | Mettre 2 photos en favori par l'étoile ☆, une 3e avec la touche **F** ; filtre **« Favoris ★ »** ; retirer un favori | Les 3 étoiles se remplissent ; le filtre montre exactement ces photos ; le retrait est immédiat [CT-04] |
| TF-J1-09 | Claude | Filtre **« Jamais utilisées »**, puis **« Toutes »** | « Jamais utilisées » montre toutes les photos (aucun album encore) ; « Toutes » revient à la galerie complète |
| TF-J1-10 | Claude | Recharger la page ; chronométrer l'affichage de la galerie | Galerie affichée depuis le cache, sans nouvelle analyse, en moins de 3 s ; favoris conservés [E2E-02, PERF-03 indicatif] |
| TF-J1-11 | Mixte | Après le rechargement, ouvrir une photo en grand ; cliquer sur **« Afficher en pleine qualité »**. 👤 Richard accepte la demande de Chrome si elle apparaît | D'abord « Aperçu réduit : le dossier d'origine n'est pas accessible pour le moment », puis l'original en pleine qualité |
| TF-J1-12 | Mixte | Claude clique sur **« Ajouter un dossier de photos »**. 👤 Richard choisit à nouveau le dossier A | « Tout est à jour : aucune nouvelle photo. » ; nombre de photos inchangé, aucun doublon [UT-04] |
| TF-J1-13 | Mixte | Claude clique sur **« Ajouter un dossier de photos »**. 👤 Richard choisit le dossier B | Le compteur augmente du nombre de photos de B ; elles se rangent par date parmi les autres |
| TF-J1-14 | Mixte | 👤 Richard ajoute le dossier C ; vers 30 % de l'analyse, Claude ferme l'onglet, attend 10 s, rouvre l'application | Message « L'analyse du dossier … s'est arrêtée avant la fin (X photos sur Y) » et bouton **« Reprendre »** ; la reprise repart de X, pas de zéro |
| TF-J1-15 | Claude | Galerie au clavier : flèches, Entrée, F | Déplacement de vignette en vignette, ouverture, favori ; le focus reste visible [A11Y-02] |
| TF-J1-16 | Claude | Relire le journal réseau de toute la campagne | Aucune requête vers un domaine autre que l'application ; aucune photo envoyée [E2E-13, A4] |
| TF-J1-17 | Claude | Refaire TF-J0-07 sur la galerie et la vue grand format | Mise en page correcte en fenêtre étroite |
| TF-J1-18 | Richard | Dans l'Explorateur Windows, ouvrir le dossier A | Aucun fichier créé, déplacé ou supprimé ; dates de modification inchangées [règle n° 1, A4] |
| TF-J1-19 | Mixte | **Grand test (= RM-01)** : 👤 Richard ajoute le disque D: entier ; Claude relève la progression toutes les 5 min, puis fait défiler toute la galerie | Analyse terminée (durée notée dans le rapport) ; défilement sans saut visible ; reprise possible si l'onglet est fermé [RM-01, PERF-02 indicatif] |

## 4. Campagne J1.5 – Design system Ambrea (Claude seul, après la PR d'intégration)

| ID | Exécutant | Étapes | Résultat attendu |
|---|---|---|---|
| TF-DS-01 | Claude | Lire le titre de l'onglet, le favicon et la barre d'application | « Ambrea » dans l'onglet ; favicon ambre ; logotype « ambrea » terminé par la goutte dans la barre |
| TF-DS-02 | Claude | Afficher la devise en FR puis en EN | « Every moment, forever. » identique dans les deux langues [UT-DS-03] |
| TF-DS-03 | Claude | Lire les couleurs calculées du fond, de la barre latérale, du texte et du bouton principal | Fond `#FDFDFC`, barre latérale `#F4F3F1`, texte `#2B2420`, bouton `#E8A33D` avec texte `#2B2420` ; aucun texte en ambre [D-07] |
| TF-DS-04 | Claude | Écran d'accueil et bibliothèque vide (session vierge) | Symbole de la goutte, titre en Fraunces, un seul bouton principal ; « Votre premier album vous attend. » / « Your first album is waiting. » [D-08] |
| TF-DS-05 | Claude | Journal réseau : origine des polices | Fraunces et Inter servies par l'application elle-même, aucune requête vers Google Fonts [règle n° 3] |
| TF-DS-06 | Claude | Tab sur l'accueil et la galerie | Contour de focus brun (Resin) de 3 px bien visible [A11Y-03] |

## 5. Campagne J2 – Albums multiples (mixte, environ 40 min)

Version testée : **0.4.0**. Point de départ : la bibliothèque réelle de Richard (`D:\Photos`), sans session vierge. Libellés exacts de l'interface en FR (l'EN est vérifié en TF-J2-17).

| ID | Exécutant | Étapes | Résultat attendu |
|---|---|---|---|
| TF-J2-00 | Claude | **Contrôle de mise en ligne** : ouvrir l'application, lire le pied de page, le résumé de la bibliothèque, la langue | « Version 0.4.0 – démonstration » ; même nombre de photos qu'avant (6 585) ; interface en français ; aucune erreur dans la console |
| TF-J2-01 | 👤 Richard | **Protection des données** : dans « Mes albums », cliquer sur **« Exporter une sauvegarde »** et garder le fichier | Un fichier `ambrea-sauvegarde-AAAA-MM-JJ.json` est téléchargé ; il contient les albums et les favoris, aucune photo [EV-08] |
| TF-J2-02 | Claude | Lire la barre latérale ; cliquer sur chaque entrée | Entrées « Accueil », « Ma bibliothèque », « Mes albums » ; l'entrée active a un fond blanc, un trait ambre à gauche et un texte en gras [EV-02, design system § 5] |
| TF-J2-03 | Claude | Ouvrir **« Mes albums »** sans album | Goutte Ambrea, « Aucun album pour l'instant », une phrase d'aide et un seul bouton ambre **« Créer un album »** |
| TF-J2-04 | Claude | **« Créer un album »** ; saisir « Test Noël » ; **Entrée** | Fenêtre « Nouvel album » (champ « Nom de l'album ») ; l'album apparaît dans « Mes albums » et dans la barre latérale ; notification « Enregistré, pour toujours. » [CT-J2-01] |
| TF-J2-05 | Claude | Rouvrir la fenêtre ; appuyer sur **Échap** ; puis créer « Test Vacances » avec le bouton **« Créer »** | Échap ferme sans rien créer ; « Test Vacances » est créé ; un nom vide est refusé (bouton « Créer » inactif) |
| TF-J2-06 | Claude | Dans « Ma bibliothèque », cliquer sur **« Sélectionner »** ; cocher 5 photos (souris), puis 1 au clavier (Espace) | Chaque photo choisie a un anneau ambre et une coche ; le lecteur d'écran annonce « Sélectionnée » ; barre « 6 photos sélectionnées » [design system § 5] |
| TF-J2-07 | Claude | **« Ajouter à un album… »** → « Test Noël » | Notification « Enregistré, pour toujours. » ; la sélection se vide ; « Test Noël » affiche 6 photos et sa couverture est la première [E2E-J2-01] |
| TF-J2-08 | Claude | Ouvrir « Test Vacances » ; **« Ajouter des photos »** ; choisir 3 photos dont 1 déjà dans « Test Noël » ; **« Ajouter 3 photos »** | Bandeau « Choisissez les photos à ajouter à « Test Vacances » » pendant le choix ; retour à l'album avec 3 photos |
| TF-J2-09 | Claude | Revenir à la bibliothèque ; regarder la photo commune ; filtre **« Jamais utilisées »** | Badge « dans 2 albums » sur la photo commune, « dans 1 album » sur les autres ; « Jamais utilisées » exclut les 8 photos utilisées [UT-J2-03, règle n° 5] |
| TF-J2-10 | Claude | Ajouter à nouveau une photo de « Test Noël » dans « Test Noël » | Aucun doublon ; message « Ces photos sont déjà dans l'album. » |
| TF-J2-11 | Claude | Dans « Test Noël », **« Retirer de l'album »** sur une photo | La photo disparaît de l'album, reste dans la bibliothèque ; son badge diminue [règle n° 5] |
| TF-J2-12 | Claude | **« Renommer »** « Test Noël » en « Test Noël 2026 » | Nouveau nom partout (titre en Fraunces, carte, barre latérale) ; notification |
| TF-J2-13 | Claude | Recharger la page | Albums, contenus, couvertures et badges identiques [E2E-J2-02] |
| TF-J2-14 | Mixte | Mettre 2 photos en favori. 👤 Richard clique sur **« Ajouter un dossier de photos »** et choisit à nouveau `D:\Photos` ; recharger | « Tout est à jour » ; les 2 favoris et le contenu des albums sont conservés [EV-08, UT-J2-04] |
| TF-J2-15 | Claude | **« Supprimer l'album »** sur « Test Vacances » ; **« Annuler »** ; recommencer et **« Supprimer »** | Fenêtre « Supprimer l'album « Test Vacances » ? » indiquant que les photos ne sont pas touchées ; Annuler ne change rien ; après suppression, l'album disparaît, la photo commune repasse à « dans 1 album » ; nombre de photos de la bibliothèque inchangé |
| TF-J2-16 | Claude | Galerie de l'album et vue grand format | La photo s'ouvre en grand depuis l'album ; position « x sur N » limitée aux photos de l'album |
| TF-J2-17 | Claude | Passer en **EN** et parcourir tous les nouveaux écrans | Libellés anglais (« My albums », « Create an album », « Saved, forever. »…), aucune clé brute, aucun mélange [E2E-12] |
| TF-J2-18 | Claude | **Contrôle « grands-parents »** : fenêtre réduite (équivalent zoom 150 %) ; créer un album, ajouter une photo et supprimer l'album **au clavier seul** | Rien de coupé ni de superposé ; tout le parcours est faisable au clavier, focus toujours visible [A11Y-01, A11Y-02] |
| TF-J2-19 | Claude | **Formats d'écran simulés** : fenêtre en 1024 × 768, puis environ 412 × 915 (Chrome n'ouvre pas le sélecteur de fichiers sous 400 px) | La barre latérale devient une barre de navigation en haut ; aucun défilement horizontal ; boutons utilisables [EV-10] |
| TF-J2-20 | Claude | Journal réseau de la campagne ; présence de la politique de sécurité (CSP) | Aucune requête vers un autre domaine ; balise CSP présente dans la page [EV-09, règle n° 3] |
| TF-J2-21 | Mixte | **Nettoyage** : supprimer « Test Noël 2026 » et retirer les 2 favoris de test (accord de Richard) ; 👤 Richard rajoute le dossier « Images » s'il le souhaite [EV-03] | Bibliothèque revenue à son état d'avant la campagne (sauf ajouts voulus par Richard) ; nettoyage indiqué dans le rapport |

### 5 bis. Re-recette du correctif v0.4.1 (mixte, environ 15 min)

Version testée : **0.4.1**. Point de départ : bibliothèque réelle de Richard, nettoyée après la campagne J2. **Sauvegarde exportée au début** (harnais v1.2).

| ID | Exécutant | Étapes | Résultat attendu |
|---|---|---|---|
| TF-J2-22 | Claude | **Contrôle de mise en ligne** | « Version 0.4.1 – démonstration » ; 6 585 photos ; aucune erreur dans la console |
| TF-J2-23 | 👤 Richard | Dans « Mes albums », **« Exporter une sauvegarde »** | Fichier téléchargé (sauvegarde de début de campagne) |
| TF-J2-24 | Claude | Lire l'accueil et l'en-tête de « Ma bibliothèque » | Case **« Dédoublonnage automatique »** cochée, avec son explication à l'accueil ; boutons « Gérer mes dossiers » et « Ajouter un dossier de photos » sur une ligne [EV-14] |
| TF-J2-25 | Mixte | 👤 Richard clique sur « Ajouter un dossier de photos », ouvre `D:`, clique **une fois** sur « Photos », puis « Sélectionner le dossier ». Puis 👤 Richard refait le geste en choisissant **la racine `D:`** (« Ce PC » › « D: » › « Sélectionner le dossier ») | 1er geste : « Tout est à jour ». 2e geste : avertissement « Des photos sont déjà dans votre bibliothèque… » avec le choix **Annuler / Continuer** ; Claude clique sur **Annuler** et rien n'est ajouté [EV-14] |
| TF-J2-26 | Mixte | 👤 Richard refait le geste sur la racine `D:` et cette fois clique sur **Continuer** ; après quelques secondes, Claude clique sur **« Arrêter l'analyse »** | Bouton « Arrêt en cours… », puis arrêt en quelques secondes ; soit le message « Analyse arrêtée avant la fin de la recherche… », soit le bandeau « Reprendre » [EV-13] |
| TF-J2-27 | Claude | **« Gérer mes dossiers »** : retirer la source « Racine d'un disque » (Annuler une fois, puis Retirer) | Liste des dossiers avec le nombre de photos ; confirmation « Les photos restent sur votre disque… » ; dossier retiré, notification ; focus revenu sur « Gérer mes dossiers » ; bibliothèque revenue à 6 585 photos [EV-13] |
| TF-J2-28 | Claude | Mode « Sélectionner », choisir 2 photos, faire défiler la page | La barre « 2 photos sélectionnées » reste visible en haut [A-J2-02] |
| TF-J2-29 | Claude | Décocher puis recocher « Dédoublonnage automatique » ; recharger | Le choix est mémorisé après rechargement ; aucun changement de nombre de photos (pas de copie dans `D:\Photos`) |

### 5 ter. Re-recette du correctif v0.4.2 (mixte, environ 10 min)

Version testée : **0.4.2**. Remplace TF-J2-24, TF-J2-25, TF-J2-26 et TF-J2-29 de la v0.4.1. **Non jouée à la clôture de J2 (15/12/2026)** : à rejouer sur le banc à la recette J4.5 (A-v041-03 au registre). Sur le banc, la « racine » devient le point de montage de la vue en lecture seule (dossier parent de `Photos`).

| ID | Exécutant | Étapes | Résultat attendu |
|---|---|---|---|
| TF-J2-30 | Claude | **Contrôle de mise en ligne** ; lire l'accueil et l'en-tête de « Ma bibliothèque » | Version en ligne ; **plus aucune case** « Dédoublonnage automatique » ; le résumé indique le nombre de copies masquées s'il y en a [D-13] |
| TF-J2-31 | Mixte | Claude ouvre la console. 👤 Richard : « Ajouter un dossier de photos » › « Ce PC » › clic **une fois** sur « D: » (sans l'ouvrir) › « Sélectionner le dossier » | Avertissement « Des photos sont déjà dans votre bibliothèque… » avec **Annuler / Continuer** ; Claude clique sur Annuler, rien n'est ajouté. Si l'avertissement n'apparaît pas : Claude relève le message « Ambrea: folder comparison failed » dans la console [A-v041-03] |
| TF-J2-32 | Mixte | Si l'avertissement est apparu : 👤 Richard refait le geste, Claude clique sur **Continuer**, puis sur **« Arrêter l'analyse »** au bout de quelques secondes ; enfin Claude retire la source « Racine d'un disque » avec « Gérer mes dossiers » | Arrêt en quelques secondes ; la source est retirée ; nombre de photos d'avant ; les copies déjà présentes ne s'affichent qu'une fois pendant l'analyse [EV-13, D-13] |

## 5 quater. Campagne J3 – Éditeur de pages (mixte, environ 50 min)

Version testée : **0.5.0**. Décisions du jalon : **D-14** (6 modèles, remplissage automatique, vue en double page) et D-09 (format 30 × 30 cm). Point de départ : la bibliothèque réelle de Richard ; **sauvegarde exportée au début**. Claude crée pour la campagne un album « Test J3 » de 24 photos variées (paysage, portrait, carrées si possible, dont 2 très petites images s'il en existe).

**Vocabulaire de l'interface en 0.5.0 (à vérifier tel quel)** : bouton **« Mettre en page »** dans un album ; dans l'éditeur, **« Remplir automatiquement »**, **« Ajouter une double page »**, **« Changer de modèle »**, **« Annuler »** / **« Rétablir »**, **« Terminé »** ; sur une case photo : **« Changer la photo »**, **« Recadrer »** (puis **« Valider le recadrage »**), **« Vider la case »** ; noms des modèles : « Une photo pleine page », « Une photo et sa légende », « Deux photos côte à côte », « Une grande et une petite », « Quatre photos », « Couverture ». Plusieurs libellés ont changé en 0.6.1 (A-RM-04) et 0.5.1 (A-J3-05).

| ID | Exécutant | Étapes | Résultat attendu |
|---|---|---|---|
| TF-J3-00 | Claude | **Contrôle de mise en ligne** | « Version 0.5.0 – démonstration » ; 6 585 photos ; albums et favoris d'avant intacts ; aucune erreur dans la console |
| TF-J3-01 | 👤 Richard | Dans « Mes albums », **« Exporter une sauvegarde »** | Fichier téléchargé (sauvegarde de début de campagne) |
| TF-J3-02 | Claude | Créer « Test J3 » avec 24 photos ; ouvrir l'album ; cliquer sur **« Mettre en page »** | L'éditeur s'ouvre sur un écran neutre (pas de décor de marque) ; album sans page : message d'accueil avec deux choix, **« Remplir automatiquement »** (bouton principal) et « Commencer avec une page vide » |
| TF-J3-03 | Claude | **« Remplir automatiquement »** | Une couverture puis des pages intérieures ; les 24 photos placées **une seule fois**, dans l'ordre chronologique ; plusieurs modèles différents utilisés ; nombre de pages intérieures **pair** ; notification « Enregistré, pour toujours. » [D-14, UT-J3-05] |
| TF-J3-04 | Claude | Lire la vue d'édition | **Double page** comme un livre ouvert : couverture seule, puis pages 2-3, 4-5… ; bandeau des miniatures de doubles pages en bas ; page carrée (rapport 1:1) [D-14, D-09] |
| TF-J3-05 | Claude | Naviguer d'une double page à l'autre : clic sur une miniature, puis touches **flèches gauche / droite** | La double page affichée change ; l'indication « Pages 4-5 sur 14 » se met à jour |
| TF-J3-06 | Claude | Sur une page « Quatre photos », **« Changer de modèle »** › « Deux photos côte à côte » | Liste des 5 modèles de page intérieure (la couverture garde le sien) ; les 2 premières photos sont gardées ; les 2 autres **ne sont pas perdues** : elles restent dans l'album et redeviennent « non placées » (compteur « 2 photos non placées ») |
| TF-J3-07 | Claude | **Glisser** une photo non placée depuis le panneau des photos de l'album vers une case vide ; puis faire la même chose **au clavier** (choisir la case, « Changer la photo », choisir la photo) | La photo s'affiche dans la case, recadrée pour la remplir ; le compteur diminue [UT-J3-06, E2E-J3-01, CT-J3-03] |
| TF-J3-08 | Claude | Sur une case, **« Recadrer »** : zoom à 150 % avec le curseur, déplacer l'image à la souris puis aux flèches ; **« Valider le recadrage »** | L'image ne laisse jamais de vide dans la case ; le réglage est gardé après rechargement ; **le fichier d'origine n'est pas modifié** (même empreinte, même date de modification) [règle n° 1, UT-J3-03] |
| TF-J3-09 | Claude | Écrire une légende « Plage de Pornic » sur une page « Une photo et sa légende » | Texte affiché en Inter, au moins 17 px à l'écran ; enregistré ; dans un autre album contenant la même photo, **pas de légende** [règle n° 5] |
| TF-J3-10 | Claude | Modifier le titre de la couverture | Titre en Fraunces ; par défaut le nom de l'album ; changer le titre ne renomme pas l'album |
| TF-J3-11 | Claude | **Annuler** (bouton puis **Ctrl+Z**) trois fois ; **Rétablir** (bouton puis **Ctrl+Y**) | Les trois dernières actions (légende, recadrage, changement de modèle) sont défaites puis refaites dans l'ordre ; boutons grisés quand il n'y a rien à annuler ou rétablir [UT-J3-08] |
| TF-J3-12 | Claude | **« Ajouter une double page »** ; puis réordonner une double page par **glisser** dans le bandeau, puis avec les boutons « Déplacer vers la gauche / droite » | Les pages s'ajoutent **par deux** (le livre garde un nombre pair) ; l'ordre change ; la couverture reste toujours en premier [UT-J3-07] |
| TF-J3-13 | Claude | Supprimer une double page ; **Annuler** ; supprimer à nouveau | Fenêtre simple « Supprimer ces 2 pages ? Les photos restent dans l'album. » ; Annuler ne change rien ; après suppression, les photos de ces pages repassent « non placées » |
| TF-J3-14 | Claude | Placer une très petite image dans « Une photo pleine page » | **Alerte de qualité** discrète sur la case : « Cette photo risque d'être floue à l'impression » (en dessous de 150 points par pouce à 30 × 30 cm) ; aucune alerte pour une photo de 12 mégapixels en pleine page [UT-J3-04] |
| TF-J3-15 | Claude | Retirer une photo de l'**album** (vue album) alors qu'elle est placée sur une page | Fenêtre d'avertissement : « Cette photo est utilisée dans la mise en page » ; si on confirme, sa case devient vide ; aucune page cassée |
| TF-J3-16 | Claude | Recharger la page ; rouvrir l'éditeur | Pages, modèles, photos, recadrages, légendes et titre identiques [E2E-J3-02] |
| TF-J3-17 | Claude | **Exporter une sauvegarde** puis vérifier son contenu | Le fichier contient les pages (modèles, empreintes, recadrages, légendes) et `schemaVersion: 2` ; une sauvegarde v1 (J2) se réimporte toujours sans erreur [UT-J3-09] |
| TF-J3-18 | Claude | Passer en **EN** et parcourir l'éditeur | « Lay out », « Auto-fill », « Add a page », « Change layout », « Undo » / « Redo »… ; aucune clé brute [E2E-12] |
| TF-J3-19 | Claude | **Contrôle « grands-parents »** : zoom 150 % ; faire au **clavier seul** : remplir, changer un modèle, placer une photo, recadrer, écrire une légende, annuler | Rien de coupé ni de superposé ; tout le parcours est faisable au clavier ; focus toujours visible ; les cases photo ont un nom lisible par un lecteur d'écran (« Case 2 sur 4, photo du 14 juillet 2025 ») [A11Y-01, A11Y-02] |
| TF-J3-20 | Claude | **Formats d'écran simulés** : 1024 × 768 puis 412 × 915 | Tablette : double page lisible, panneau des photos repliable. Téléphone : les deux pages **l'une sous l'autre** (la double page ne tient pas en largeur), message « Pour mettre en page confortablement, préférez un ordinateur ou une tablette » ; aucun défilement horizontal [EV-10] |
| TF-J3-21 | Claude | **Performance** : album de 200 photos, remplissage automatique, puis navigation | Remplissage en moins de 2 s ; passage d'une double page à l'autre sans attente visible [PERF-J3-01] |
| TF-J3-22 | Claude | Journal réseau de la campagne ; CSP | Aucune requête vers un autre domaine ; balise CSP présente [règle n° 3] |
| TF-J3-24 | 👤 Richard | **Vrai smartphone** (correctif A-J3-01) : ouvrir l'application dans Chrome sur le téléphone, aller dans « Ma bibliothèque », faire défiler les photos vers le bas puis remonter | La galerie commence dans la moitié haute de l'écran ; en descendant, la barre Ambrea, le menu et l'en-tête se replient et les photos occupent tout l'écran ; en remontant un peu, ils reviennent ; rien ne mord le bas de l'écran [RESP-03] |
| TF-J3-23 | Mixte | **Nettoyage** : supprimer « Test J3 » et l'album de 200 photos (accord de Richard) | Bibliothèque et albums revenus à l'état d'avant la campagne ; nettoyage indiqué dans le rapport |

## 6. Campagnes suivantes

Une campagne par fichier dans `docs/tests/` (`campagne-TF-<jalon>.md`), écrite au début du jalon, avant le code. Chaque campagne commence par le **contrôle de mise en ligne** et la sauvegarde, et se termine par le **nettoyage** (harnais § 3).
