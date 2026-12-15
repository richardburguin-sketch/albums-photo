# Rapport de recette – Jalon J2 « Albums multiples » (v0.4.0)

*Migré dans le dépôt le 15/12/2026 (EV-20), avec la section « Clôture du jalon ».*

| | |
|---|---|
| Date | 13/12/2026, 08 h 36 – 08 h 55 |
| Version testée | 0.4.0 (commit 313da42, PR #6) |
| Environnement | Chrome de Richard (Windows, écran 1280 × 752, page à 894 px avec le panneau latéral), https://richardburguin-sketch.github.io/ambrea/ |
| Bibliothèque | `D:\Photos` : 6 587 fichiers (6 585 photos et 2 fichiers non pris en charge) |
| Campagne | `docs/tests/tests-fonctionnels.md` § 5 (TF-J2-00 à 21), écrite avant le code |
| Testeurs | Claude (dans Chrome) ; Richard pour la sauvegarde et le choix du dossier |

## Verdict

**Recette J2 validée : 21 tests sur 21 réussis**, sans anomalie majeure. 1 anomalie mineure (A-J2-02) et 2 évolutions (EV-13, EV-14) sont issues de la recette. Elles sont traitées dans le correctif **v0.4.1**, avant la fiche de test utilisatrice RM-J2.

## Avant la recette : relecture hors contexte (harnais § 3 bis)

- Relecture faite par un agent neuf, sans le contexte du développement. **Aucun point bloquant**, 6 « à corriger » et 9 mineurs.
- Tous ont été corrigés, chacun avec son test, avant la fusion. Les principaux :
  - la sauvegarde oubliait les favoris dont la photo n'était pas indexée ;
  - l'import pouvait écraser un album plus récent ;
  - « Ajouter des photos » menait à une impasse avec une bibliothèque vide ;
  - la CSP était trop large.
- `npm audit` : 0 vulnérabilité. CodeQL et Dependabot sont actifs depuis le 12/12.
- Compte rendu publié en commentaire de la PR #6.

## Résultats

| ID | Résultat | Constat |
|---|---|---|
| TF-J2-00 | ✅ | Contrôle de mise en ligne : version 0.4.0 ; 6 585 photos conservées ; base migrée en v2 (magasins albums et favoris) ; CSP présente ; aucune erreur dans la console |
| TF-J2-01 | ✅ | Sauvegarde exportée par Richard (`ambrea-sauvegarde-2026-12-13.json`, 3 Ko) : 1 album à 5 photos et 2 favoris, aucune image. Fichier accepté par la validation d'import de l'application. *Faite en milieu de campagne : la bibliothèque n'avait ni album ni favori au départ* |
| TF-J2-02 | ✅ (partiel) | Entrée active conforme (fond blanc, gras, marqueur ambre). La page faisant 894 px, c'est la barre de navigation du haut qui s'affiche (mise en page tablette). La barre latérale sur grand écran est vérifiée par les captures automatiques de la PR |
| TF-J2-03 | ✅ | Écran vide : goutte, « Aucun album pour l'instant », un seul bouton ambre |
| TF-J2-04 | ✅ | « Test Noël » créé à la touche Entrée ; champ « Nom de l'album » avec le focus ; bouton « Créer » inactif tant que le nom est vide ; notification « Enregistré, pour toujours. » |
| TF-J2-05 | ✅ | Échap ferme sans rien créer et rend le focus au bouton d'ouverture ; « Test Vacances » créé au bouton |
| TF-J2-06 | ✅ | 5 photos à la souris et 1 au clavier (Espace) : anneau ambre, coche, état « Sélectionnée » annoncé ; « 6 photos sélectionnées » |
| TF-J2-07 | ✅ | Ajout à « Test Noël » : notification, sélection vidée, 6 photos et couverture |
| TF-J2-08 | ✅ | Bandeau « Choisissez les photos à ajouter à « Test Vacances » », « Ajouter 3 photos », retour à l'album avec 3 photos |
| TF-J2-09 | ✅ | « dans 2 albums » sur la photo commune, « dans 1 album » sur les autres ; « Jamais utilisées » : 2026 passe de 226 à 218 photos (8 photos exclues) |
| TF-J2-10 | ✅ | Aucun doublon ; « Ces photos sont déjà dans l'album. » |
| TF-J2-11 | ✅ | « Retirer 20260920_180448.jpg de l'album » : 5 photos, badge mis à jour |
| TF-J2-12 | ✅ | « Test Noël 2026 » en Fraunces, sur la carte et dans la barre ; notification |
| TF-J2-13 | ✅ | Après rechargement : albums, couvertures et badges identiques |
| TF-J2-14 | ✅ | Richard a d'abord choisi `D:\` par erreur. L'analyse de la racine a fonctionné (correctif A-02 confirmé), et favoris et album sont restés intacts pendant cette analyse. Elle a été arrêtée et la source retirée avec son accord (1 640 entrées d'index ; aucun fichier touché). Puis `D:\Photos` : « Tout est à jour », 2 favoris et 5 photos d'album conservés après rechargement |
| TF-J2-15 | ✅ | Fenêtre « Supprimer l'album « Test Vacances » ? » avec le focus sur « Annuler » ; Annuler ne change rien ; suppression : notification « Album supprimé. Vos photos sont intactes. », badge revenu à « dans 1 album », bibliothèque inchangée |
| TF-J2-16 | ✅ | Vue grand format depuis l'album : « 1 sur 3 », puis « 2 sur 3 » avec la flèche droite |
| TF-J2-17 | ✅ | EN : « My albums », « Create an album », « in 1 album », « 1 photo selected »… ; aucune clé brute ; titre de l'onglet « Ambrea » |
| TF-J2-18 | ✅ | Parcours complet au clavier seul (créer, ouvrir, ajouter une photo, supprimer) ; focus brun visible ; après la suppression, le focus revient sur « Mes albums » ; aucun défilement horizontal |
| TF-J2-19 | ✅ (partiel) | La fenêtre est maximisée sur un écran de 1280 px et ne peut pas être redimensionnée : la mise en page tablette (894 px) est validée en direct, avec des boutons de 46 px de haut. Le format téléphone est couvert par RESP-01 (412 × 915, automatique) |
| TF-J2-20 | ✅ | CSP stricte active (`style-src 'self'`, `img-src 'self' blob:`…) ; 0 requête vers un autre site ; polices servies par l'application ; aucun blocage dans la console |
| TF-J2-21 | ✅ | Nettoyage avec l'accord de Richard : album de test supprimé, 2 favoris retirés. Bibliothèque revenue à l'état initial (0 album, 0 favori, 6 585 photos, 1 dossier) |

## Anomalies et évolutions issues de la recette

| ID | Niveau | Constat | Suite |
|---|---|---|---|
| A-J2-01 | – | Focus perdu après une suppression d'album | **Écartée** : ne se reproduit pas avec un vrai clavier (effet des clics simulés) |
| A-J2-02 | Mineure | Dans une fenêtre peu haute, la barre « N photos sélectionnées » sort de l'écran quand on fait défiler | Correctif v0.4.1 : barre toujours visible |
| EV-13 | Évolution | Impossible d'arrêter une analyse ou de retirer un dossier depuis l'interface (révélé par le choix de `D:\` par erreur) | v0.4.1 : bouton « Arrêter l'analyse » et liste « Mes dossiers de photos » avec « Retirer ce dossier » (confirmation, photos laissées sur le disque) |
| EV-14 | Évolution, **décision D-10** | Un dossier contenant un dossier déjà ajouté produit des doublons à l'affichage | v0.4.1 : case « Dédoublonnage automatique » ; puis v0.4.2 : dédoublonnage natif (D-13) |

Mesure utile : la bibliothèque `D:\Photos` ne contient **aucune** copie identique (6 585 photos, 6 585 empreintes distinctes).

## Rétrospective (harnais § 9, 13/12/2026)

- **Bien marché :** campagne écrite avant le code ; relecture hors contexte (15 points réels, dont 2 risques de perte de données) ; sauvegarde vérifiée en conditions réelles.
- **Coincé :** consigne « choisir `D:\Photos` » pas assez précise ; relecture interrompue par une limite d'usage ; barre latérale grand écran non testable en direct.
- **Action :** gestes décrits pas à pas dans la fenêtre Windows ; sauvegarde au début de chaque campagne (harnais **v1.2**).

## Clôture du jalon (15/12/2026)

**Suite donnée après la recette**

| Élément | Résultat |
|---|---|
| Correctif 0.4.1 (A-J2-02, EV-13, EV-14) | Livré, re-recette TF-J2-22 à 29 faite le 13/12 ; écart A-v041-03 (alerte de dossier imbriqué non affichée sur `D:\`) |
| Correctif 0.4.2 (D-13 dédoublonnage natif, diagnostic A-v041-03) | Livré ; dédoublonnage confirmé par TF-J35-07 sur le banc (« Tout est à jour » en 6 s, aucune copie). **TF-J2-30 à 32 non joués** : au registre (A-v041-03), à rejouer à la recette J4.5 |
| Fiche RM-J2 (13/12, sur 0.6.0, téléphone Android de la testeuse) | Notes 3 / 3 / 4, **3,3 / 5** ; 1 anomalie majeure (A-RM-01, bouton « Retour ») corrigée en 0.6.1 ; rapport `rapport-2026-12-13-RM-J2-RM-02.md`. Nouvelle passe le 15/12 au soir, comptée pour J3.5 |

**Indicateurs (harnais § 7)**

| Indicateur | J2 | Cible |
|---|---|---|
| Anomalies trouvées en recette, dont majeures | TF : 1 mineure ; RM-J2 : 1 majeure (A-RM-01, corrigée en 0.6.1) | 0 majeure ❌ |
| Tests automatiques | 89 (63 unitaires et composants, 26 E2E), contre 68 au J1.5 | En hausse ✅ |
| Vitesse d'indexation | Non mesurée à J2 (7,7 photos/s sur le banc à J3.5) | ≥ 8 photos/s |
| Délai entre la demande et la mise en ligne | 12/12 22 h 12 → 13/12 9 h (une nuit) | Suivi |
| Note moyenne de la fiche utilisatrice | 3,3 / 5 | ≥ 4 / 5 ❌ |

**Rétrospective de clôture** : les deux leçons du jalon sont déjà au journal du harnais (v1.2 pour la recette, v1.4 pour RM-J2 : smartphone first). Pas d'action nouvelle.

**Verdict** : J2 **clos avec réserves** le 15/12/2026 (« OK » de Richard) : fiche utilisatrice sous la cible, re-recette 0.4.2 reportée (A-v041-03).
