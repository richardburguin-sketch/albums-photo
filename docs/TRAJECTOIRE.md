# Trajectoire Ambrea

*v1.5 – 13/12/2026. Source de vérité du plan d'évolution. Mise à jour en quelques lignes à chaque décision ou clôture. Le deck « Ambrea – Trajectoire » (Drive `00 Pilotage`) n'est régénéré qu'à la clôture d'un jalon ou à la demande de Richard, à partir de ce fichier.*

## Grandes étapes

| Étape | Versions | Objectif | Contenu | État |
|---|---|---|---|---|
| POC | 0.1 → 1.0 | Prouver l'usage, 100 % local | Bibliothèque, albums, mise en page, export PDF, sans serveur | En cours |
| MVP | 2.0 | Richard et sa femme au quotidien | Compte Google, sauvegarde en ligne (Supabase), Google Drive, plusieurs postes, HEIC, menus « Mes albums » / « Partagés avec moi » | À venir |
| V1 | 3.0 | Ouverture à la famille | Partage album par album (lecteur / co-auteur), invitations, liseuse et diaporama, Google Photos, regroupement par événement, doublons et rafales, livre de l'année, corbeille. Idées IDEA-03, 06, 11 | À venir |
| V2 | 4.0 | L'assistant des souvenirs | Visages en local sur activation (D-02), meilleurs moments, flou, carte des voyages, suggestions de légendes, « Il y a un an… », lien ou QR en lecture seule, tablette, prix imprimeur. Idées IDEA-01, 04, 05, 07 à 10, 12 à 15 | À venir |

## Versions du POC

| Version | Jalon | Contenu | État |
|---|---|---|---|
| 0.1 | J0 | Socle : React + TypeScript, FR/EN, tests, CI, déploiement | Livré |
| 0.2 | J1 | Bibliothèque : dossier local en lecture seule, indexation, galerie, favoris, grand format | Livré |
| 0.2.1 | Correctifs | Dates lues dans le nom de fichier, « Date inconnue », racine d'un disque, mise en page | Livré |
| 0.3 | J1.5 | Design system Ambrea ; adresse `/ambrea/` | Livré |
| 0.4 | J2 | Albums multiples, barre latérale, sauvegarde, favoris stables, CSP | Livré |
| 0.4.1 | Correctifs | Arrêter l'analyse, gérer ses dossiers, dédoublonnage en option | Livré |
| 0.4.2 | Correctifs | Dédoublonnage natif (D-13), diagnostic du dossier imbriqué | Livré, à recetter |
| 0.5 | J3 | Éditeur : 6 modèles, remplissage auto, double page, légendes, recadrage, annuler / rétablir ; affichage mobile (A-J3-01) | Livré, recetté (TF-J3 24/25) |
| 0.5.1 | Correctifs | Clavier de l'éditeur (A-J3-02 à 04), vocabulaire anglais (A-J3-05) | Livré (PR #11), à recetter |
| 0.6 | J4 | Export : PDF imprimeur (Saal Digital, Blurb, générique), JPG page par page, PDF de partage, « Made with Ambrea », formats d'album (EV-05) – D-16 | Développé (PR), à recetter |
| 1.0 | J5 | Recette complète avec la femme de Richard, rapport du POC, décision MVP | À venir |

## Registre des évolutions

Statuts : À arbitrer · Planifiée · En cours · Livrée · Écartée. Une évolution livrée reste dans le registre avec sa version.

| ID | Évolution | Origine | Version cible | Statut |
|---|---|---|---|---|
| EV-01 | Dater à la main les photos sans date fiable (355 dans `D:\Photos`) | Recette J1 (A-01) | 0.5 ou MVP | À arbitrer |
| EV-02 | Barre latérale de navigation | Écart J1.5 | 0.4 | Livrée |
| EV-03 | Restaurer dossier « Images » et favoris de test | Recette J1 | Au choix de Richard | À arbitrer |
| EV-04 | Photos HEIC (iPhone) | Hors POC (règle 6) | MVP 2.0 | Planifiée |
| EV-05 | Choix du format d'album à la création (fixé ensuite) | Décision J2, D-16 | 0.6 | En cours |
| EV-06 | Corbeille des albums supprimés | Décision J2 | V1 3.0 | Planifiée |
| EV-07 | Communauté de testeurs : modalités | Richard | Avant V1 | Planifiée |
| EV-08 | Favoris et albums conservés (identité stable) + sauvegarde | Rétro J1 | 0.4 | Livrée |
| EV-09 | Politique CSP : blocage de toute requête externe | Harnais v1.1 | 0.4 | Livrée |
| EV-10 | Tests E2E en formats tablette et smartphone | Harnais v1.1 | 0.4 | Livrée |
| EV-11 | Essais sur vrais appareils (tablette, téléphone) | Harnais v1.1 | V1 3.0 | Planifiée |
| EV-12 | Revue de sécurité étendue : droits d'accès, autorisations Google, jetons | Harnais v1.1 | MVP 2.0 | Planifiée |
| EV-13 | Arrêter l'analyse ; gérer et retirer ses dossiers | Recette J2 | 0.4.1 | Livrée |
| EV-14 | Dédoublonnage natif (D-10 puis D-13) et alerte dossier imbriqué | Recette J2 | 0.4.2 | Livrée |
| A-J3-01 | Smartphone : en-tête trop grand ; barres repliables au défilement | Richard (téléphone) | 0.5.0 | Livrée |
| EV-15 | Plusieurs onglets ouverts : synchroniser les albums entre onglets | Relecture PR #9 | MVP 2.0 | Planifiée |
| A-v041-03 | Alerte dossier imbriqué non affichée sur `D:\` (diagnostic ajouté) | Re-recette 0.4.1 | 0.4.2 | À recetter |
| EV-16 | Jeu de test local tiré de `D:\Photos` (`sample-photos/`, hors Git) pour les E2E sur PC local | Harnais v1.3 | Avant recette J3 | Planifiée |
| EV-17 | Automatiser en E2E les cas TF automatisables ; la recette Chrome garde les gestes humains et le ressenti | Harnais v1.3 | Dès J3 | En cours (E2E-J3-03, E2E-J4-01 à 03) |
| A-J3-02 à 05 | Clavier de l'éditeur (flèches depuis le bandeau, focus après « Vider la case », ordre de tabulation) ; EN « Slot » | Recette J3 | 0.5.1 | Livrée |
| EV-18 | Ordre recto / verso : l'éditeur montre la page 2 à gauche, alors qu'à l'impression la 1re page intérieure est à droite (fond perdu Blurb calculé côté imprimé) ; aligner l'affichage sur le livre imprimé | Développement J4 | Après RM-04 | À arbitrer |
| EV-19 | Taille des PDF imprimeur sur un très grand album (pages en image à 300 dpi) ; découpage ou compression si RM-04 bute sur la limite de 200 Mo | Développement J4 | Après RM-04 | À arbitrer |
| EV-21 | Fenêtre d'export plus simple pour une non-technicienne : choisir par intention (« Imprimer un livre », « Envoyer à la famille ») et replier le choix de l'imprimeur | Relecture PR #12 | Après RM-02 / RM-04 | À arbitrer |
| EV-20 | Migrer dans `docs/tests/` le reste des fichiers de tests (tests fonctionnels J0 à J3, recette utilisateur, README) | ETAT (mode économe) | Avant clôture J4 | Planifiée |

## Prochaines étapes

1. Recettes J2 (v0.4.2) et J3 (v0.5), puis clôture des deux jalons.
2. J4 (v0.6) : export PDF prêt à imprimer via nos partenaires imprimeurs.
3. J5 (v1.0) : recette avec la femme de Richard et décision de lancer le MVP.
