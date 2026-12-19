# Campagne TF-J4.5 – Photos iPhone, HEIC (v0.8.0)

*v1.0 – 19/12/2026 – écrite avant le code (harnais, étape 2), pendant l'expérimentation « autonomie » (D-47). Décisions : D-20 (HEIC avancé au POC), D-27 (testeur iPhone facultatif), D-48 et D-49 (provisoires). Évolutions : EV-04, EV-29.*

Version testée : **0.8.0**. Photos : trois HEIC synthétiques (`tests/fixtures/heic/`, générés par `scripts/generate-heic-fixtures.py`) ; sur le banc, de vrais HEIC d'iPhone s'il en existe dans la bibliothèque (sinon reporté à la recette de Richard, D-27). Les cas `[auto]` sont joués par les E2E ; les autres sur le S20 et dans le Chrome du PC.

**Vocabulaire** : inchangé ; un HEIC s'affiche comme une photo ordinaire. Plus de vignette « Format non pris en charge » pour `.heic` / `.heif`.

| ID | Exécutant | Étapes | Résultat attendu |
|---|---|---|---|
| TF-J45-00 | Claude | Contrôle de mise en ligne (`s20-conditions-reelles.mjs 0.8.0`) | « tout OK » |
| TF-J45-01 | Claude `[auto]` | « Ajouter un dossier » contenant des HEIC, des JPG et un HEIC renommé `.jpg` | Les HEIC apparaissent avec leur vignette, à leur date de prise de vue (EXIF) ; le HEIC renommé est reconnu à son contenu |
| TF-J45-02 | Claude `[auto]` | Orientation : un HEIC portrait | Vignette et vue en grand en portrait, jamais couchés ni tournés deux fois |
| TF-J45-03 | Claude `[auto]` | Appui long (téléphone) ou double clic (PC) sur un HEIC | Vue en grand nette (pleine définition) |
| TF-J45-04 | Claude `[auto]` | « Choisir des photos » sur le téléphone avec des HEIC [EV-29] | Les HEIC sont copiés (D-21) et affichés ; plus de message « laissés de côté » pour eux ; après rechargement, toujours là |
| TF-J45-05 | Claude `[auto]` | Album avec un HEIC : « Placer les photos pour moi », recadrer, exporter en PDF imprimeur et en PDF à partager | Le HEIC est dans les pages, en pleine définition, sans avertissement « floue » abusif |
| TF-J45-06 | Claude `[auto]` | Le décodeur HEIC ne se charge que si un HEIC est rencontré | Aucune requête vers le décodeur sur une bibliothèque sans HEIC ; aucune requête vers un autre site (CSP) |
| TF-J45-07 | Claude | HEIC abîmé (fichier tronqué) | Vignette « Impossible de lire cette photo », le reste de l'analyse continue |
| TF-J45-08 | Claude | Vitesse : 20 HEIC sur le S20 | Analyse terminée ; temps noté (indicateur, EV-45) |
| TF-J45-09 | Claude | Grand texte 150 %, 360 px, EN | Rien de neuf dans l'interface : contrôles transverses OK |
| TF-J45-10 | 👤 Richard | Si un iPhone est disponible (D-27) : photos de l'iPhone dans Ambrea | Affichées, à la bonne date, dans le bon sens |
