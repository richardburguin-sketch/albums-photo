# Rapport de campagne – TF-J3.5 (Smartphone first)

*Date : 14 et 15/12/2026 (23 h 20 – 0 h 10, re-recette à 6 h 55) – Version de l'application : 0.7.5 en ligne, correctifs en 0.7.6 (PR #25, fusionnée le 15/12 à 6 h 50) – Exécutant : Claude sur le banc Linux (harnais v1.6, § 3 quinquies), sur le PC et sur le téléphone de Richard (Galaxy S20 FE, Android 13, Chrome 159, 360 px de large en CSS)*
*Nom du fichier : `rapport-2026-12-14-TF-J3.5.md`*

## Synthèse

| OK | KO | Bloqué | Non exécuté | Total |
|---|---|---|---|---|
| 19 | 0 | 1 | 3 | 23 |

Verdict : **validé avec réserves** : restent les cas de la testeuse (TF-J35-03, 10 et 19). Les 2 KO du 14/12 (A-J35-07) sont corrigés en 0.7.6 et repassés OK sur le S20 le 15/12 (voir « Re-recette 0.7.6 »).

Règle n° 1 : empreinte avant / après de `/media/richard/Lab/Photos` (7 001 fichiers) **OK**, contrôlée encore après l'incident du disque (voir Mesures). Empreinte finale le 15/12 après la re-recette : **OK**.

## Résultats détaillés

| ID | Statut | Constat | Preuve |
|---|---|---|---|
| TF-J35-00 | OK | 0.7.5 en ligne sur le PC et le S20 ; 2 albums du S20 intacts | Lecture de la page |
| TF-J35-01 | OK | Sauvegarde du S20 exportée par Claude et rapatriée sur le PC, sans rien écrire sur le téléphone (2 albums) | `/mnt/sauvegarde/ambrea-recette/telephone-S20-ambrea-sauvegarde.json` |
| TF-J35-02 | OK | S20 : « Choisir des photos » et « Ajouter un dossier » sur une ligne, pas de débordement. Observation : quand la bibliothèque n'est pas vide, aucun des deux n'est en bouton principal | Mesure dans la page |
| TF-J35-03 | Non exécuté | Cas de la testeuse | – |
| TF-J35-04 à 06 | OK | `[auto]` couverts par les E2E, CI verte sur 0.7.5 et sur la PR #25 | CI |
| TF-J35-07 | OK | PC (banc Linux) : 6 994 photos indexées ; nouvel ajout du même dossier : « Tout est à jour : aucune nouvelle photo » en 6 s ; 1 seule source, 0 copie, stockage du navigateur vide | Base du navigateur |
| TF-J35-08, 09 | OK | `[auto]`, CI verte | CI |
| TF-J35-10 | Non exécuté | Cas de la testeuse. Indice sur le S20 de Richard : « Screenshots » donne 89 captures masquées, « Camera » 1 092 photos, aucune masquée à tort | Base du navigateur |
| TF-J35-11 à 13, 15, 16 | OK | `[auto]`, CI verte (titre de couverture non refait sur le vrai téléphone : connexion au PC perdue) | CI |
| TF-J35-14 | **KO** → OK en 0.7.6 | S20 : pages bien les unes sous les autres, numérotées, mais la page déborde de 11 px (**A-J35-07**) | Mesure : largeur 371 px pour un écran de 360 |
| TF-J35-17 | **KO** → OK en 0.7.6 | S20 : barre sur une ligne, mais le bouton « … » sort de l'écran (**A-J35-07**). Ouverture du menu par un vrai toucher non vérifiée (mes touchers étaient décalés, corrigé en fin de campagne) | Capture du haut de l'écran |
| TF-J35-18 | OK | Vrai bouton « Retour » du S20 depuis l'éditeur : retour à l'album (A-RM-01 non régressé). Retour depuis le menu « … » : à refaire avec TF-J35-17 | URL après Retour |
| TF-J35-19 | Non exécuté | Fiches RM-J2 et RM-02 de la testeuse | – |
| TF-J35-20 | OK | S20 en anglais : bibliothèque, albums, éditeur traduits, aucune clé brute | Lecture de la page |
| TF-J35-21 | Bloqué | Zoom 150 % du PC non refait. Grand texte du S20 (130 % et 150 %) sans effet tant que Chrome n'est pas redémarré, et je n'ai pas forcé ce redémarrage. Les E2E couvrent 130 % et 150 % | – |
| TF-J35-22 | OK | S20 : aucune requête hors de l'application pendant la navigation (bibliothèque, albums, éditeur, FR et EN) | Journal réseau |

## Anomalies

| N° | Test | Gravité | Description | Étapes pour reproduire | Attendu / obtenu | Suite |
|---|---|---|---|---|---|---|
| A-J35-04 | TF-J35-02 | mineure | Avec seulement des captures masquées, « Toutes » affiche « Toutes vos photos sont déjà dans un album » | Ajouter un dossier qui ne contient que des captures | Message propre au filtre / message de « Jamais utilisées » | Corrigé, PR #25 (CT-J35-04) |
| A-J35-05 | TF-J35-07 | mineure | Un nom de dossier que le navigateur ne sait pas décoder revient vide et renvoie au dossier lui-même : « Recherche des photos » sans fin | Chrome lancé sans réglage UTF-8 sous Linux, dossier « 2018 Baptême de l'air » | Dossier ignoré et compté / boucle infinie | Corrigé, PR #25 (CT-J35-05), plus une limite de 32 niveaux demandée par la relecture (CT-J35-06) |
| A-J35-06 | Hors campagne (S20) | mineure | Dans « Nouvel album », le clavier cache « Annuler » et « Créer » (contournement : touche Entrée) | Téléphone, « Créer un album », taper un nom | Boutons visibles / sous le clavier | Corrigé, PR #25 (E2E-J35-20) |
| A-J35-07 | TF-J35-14, 17 | mineure | Sur un téléphone de 360 px, la barre de l'éditeur demande 371 px : la page s'élargit, « … » sort de l'écran | S20, ouvrir l'éditeur d'un album | Tout dans l'écran / 11 px de trop | Corrigé, PR #25 (E2E-J35-21 à 360 px) |

Relecture hors contexte de la PR #25 : aucun point bloquant ; ses deux points « à corriger » sont traités (commentaire sur la PR).

**À observer (non reproduit)** : sur le S20, le dossier « Camera » ajouté avant la campagne n'avait jamais été analysé (0 photo, aucun état d'analyse). En le rajoutant, l'analyse s'est déroulée normalement. Sur Android, Chrome affiche **trois** fenêtres d'autorisation à la suite, et la troisième (« Autoriser ce site à consulter et copier les fichiers ? ») est facile à manquer. À vérifier avec la testeuse (TF-J35-03).

## Mesures

| Mesure | Valeur |
|---|---|
| Analyse sur le S20 : dossier « Camera » | 1 092 photos en 12 min 16 s, **1,5 photo/s** |
| Analyse sur le PC (banc) : vraie bibliothèque | 6 994 photos en 15 min 10 s, **7,7 photos/s**, dont 8,1 photos/s sur les 1 599 premières. Mesure perturbée : des E2E tournaient en même temps sur le même PC. À refaire au calme (cible ≥ 8) |
| Listage du dossier « Camera » sur le S20 | 1 218 fichiers en 4,4 s |
| Nouvel ajout d'un dossier déjà indexé (PC) | « Tout est à jour » en 6 s |
| Tests automatiques | 193 (131 unitaires et composants, 62 E2E), contre 188 |
| Anomalies trouvées en recette | 4, toutes mineures, 0 majeure |

## Re-recette 0.7.6 (15/12, 6 h 55, banc Linux et S20)

| Cas | Statut | Constat |
|---|---|---|
| Contrôle de mise en ligne | OK | « Version 0.7.6 – démonstration » ; bibliothèque du S20 intacte (1 092 photos, 89 captures masquées) ; albums intacts |
| TF-J35-14 | OK | Page de 360 px pour un écran de 360 px (371 px en 0.7.5) |
| TF-J35-17 | OK | Barre sur une ligne, « … » finit à 344 px ; un vrai toucher ouvre le menu « Ajouter des pages / Replacer automatiquement » |
| TF-J35-18 | OK | Albums → album → éditeur par vrais touchers ; 1er Retour : menu fermé, toujours dans l'éditeur ; 2e Retour : l'album |
| A-J35-06 | OK | Vrai clavier ouvert : 309 px visibles, « Annuler » et « Créer » finissent à 269 px ; « Annuler » touché, aucun album créé |

## Incidents du banc et améliorations

- **Sauvegarde miroir du disque Lab** (rsync de Richard) pendant la campagne : disque saturé, puis débranché et rebranché (`sdc1` → `sdd1`). La vue en lecture seule ne répondait plus. Ambrea a affiché le bon message (« L'analyse n'a pas pu se terminer… »). Le script répare maintenant une vue cassée, et l'empreinte reste OK.
- **Chrome de recette sans réglage de langue** lancé depuis le terminal : interface en anglais, et accents illisibles (à l'origine de la découverte de A-J35-05). Le script lance maintenant Chrome en français, en UTF-8.
- **Touchers adb décalés** sous la barre d'adresse de Chrome : un toucher a ouvert la fenêtre « Nouveau groupe d'onglets » sur le S20, que j'ai refermée. Résultat : l'onglet Ambrea est seul dans un groupe. Le calcul de position tient maintenant compte de la barre.
- **Pour la rétrospective** : les E2E « téléphone » tournent en 412 px de large alors que 360 px est un format Android très courant. Ajouter un format 360 px au projet Playwright (E2E-J35-21 le fait déjà pour l'éditeur, la bibliothèque et les albums).

## Nettoyage

| Élément | État |
|---|---|
| Album d'essai « Recette J3.5 » (12 photos) sur le S20 | Supprimé le 15/12 ; restent « Pour mamie » et « Ete 2026 », intacts |
| Groupe d'onglets créé par erreur sur le S20 | À défaire (appui long sur l'onglet, « Retirer du groupe ») |
| Taille du texte du S20 | Remise à 100 % |
| Dossier « Camera » analysé dans l'Ambrea du S20 | Laissé en place (le dossier y était déjà ; seule l'analyse a été faite) |
| Chrome de recette et vue en lecture seule sur le PC | Fermés après l'empreinte finale (profil de recette conservé, bibliothèque indexée) |

## À intégrer dans `ETAT.md`

- Version en ligne : 0.7.6 (PR #25), contrôlée le 15/12 sur le S20.
- J3.5 : recette TF faite le 14/12 sur le banc (19 OK après la re-recette 0.7.6, 1 bloqué, 3 pour la testeuse).
- Tests automatiques : 193 (131 unitaires et composants, 62 E2E).
