# Rapport de campagne – TF J3 (Éditeur de pages)

*Date : 13/12/2026 – Version de l'application : 0.5.0 – Exécutant : Claude dans Chrome (panneau latéral) + Richard pour les gestes 👤*

## Synthèse

| OK | KO | Bloqué | Non exécuté | Total |
|---|---|---|---|---|
| 24 | 0 | 1 | 0 | 25 |

Verdict : **Validé avec réserves**. Aucune anomalie majeure ; 4 anomalies mineures (A-J3-02 à 05), corrigées en **v0.5.1** (PR #11). Album « Test J3 » conservé volontairement comme jeu de test jusqu'au nettoyage de la campagne J4.

## Résultats détaillés

| ID | Statut | Constat |
|---|---|---|
| TF-J3-00 | OK | Version 0.5.0 ; aucune erreur console. **6 992 photos** (photos ajoutées par Richard depuis J2). Aucun album ni favori avant campagne |
| TF-J3-01 | OK | Sauvegarde exportée (schemaVersion 2, vide) |
| TF-J3-02 | OK | « Test J3 » (24 photos : 16 portrait, 8 paysage) ; écran neutre « Faisons de cet album un livre », deux choix |
| TF-J3-03 | OK | Couverture + 10 pages intérieures ; 24 photos une seule fois, ordre chronologique ; 6 modèles ; notification |
| TF-J3-04 | OK | Double page, pages carrées, bandeau en bas |
| TF-J3-05 | OK (réserve) | Navigation OK ; flèches sans effet quand une miniature a le focus → A-J3-02 |
| TF-J3-06 | OK | 5 modèles intérieurs ; 2 photos gardées ; « 2 photos non placées » |
| TF-J3-07 | OK (réserves) | Glisser et clavier OK ; focus perdu après « Vider la case » → A-J3-03 ; actions loin dans l'ordre de tabulation → A-J3-04 |
| TF-J3-08 | OK | Zoom 150 %, jamais de vide ; gardé après rechargement ; original inchangé |
| TF-J3-09 | OK | Légende Inter 17 px ; absente dans un autre album |
| TF-J3-10 | OK | Titre Fraunces ; l'album n'est pas renommé |
| TF-J3-11 | OK | Annuler / Rétablir dans l'ordre (bouton, Ctrl+Z, Ctrl+Y) |
| TF-J3-12 | OK | Ajout par deux pages ; réordonnancement glisser et boutons ; couverture toujours première |
| TF-J3-13 | OK | Fenêtre de suppression ; photos repassées « non placées » |
| TF-J3-14 | OK | Alerte de flou sur 90 × 120 px ; aucune sur 12 Mpx |
| TF-J3-15 | OK | Avertissement au retrait d'une photo placée ; case vide, page intacte |
| TF-J3-16 | OK | Tout identique après rechargement |
| TF-J3-17 | OK (partiel) | Export JSON complet ; réimport v1 non exécuté (couvert par UT-J3-09) |
| TF-J3-18 | OK (réserve) | EN complet ; « Box » peu naturel → A-J3-05 |
| TF-J3-19 | OK | Fenêtre 894 px ; parcours clavier ; focus visible |
| TF-J3-20 | Bloqué | Fenêtre non redimensionnable depuis le panneau latéral ; couvert par les E2E |
| TF-J3-21 | OK | 200 photos remplies en ≈ 0,1 s ; navigation 33–88 ms |
| TF-J3-22 | OK | Aucun tiers ; CSP stricte |
| TF-J3-23 | OK (écart voulu) | « Test J3 200 » supprimé ; « Test J3 » gardé pour J4 |
| TF-J3-24 | OK | 👤 Vrai smartphone : barres repliables confirmées (A-J3-01) |

## Anomalies

| N° | Gravité | Description | Correctif |
|---|---|---|---|
| A-J3-02 | Mineure | Flèches inactives quand une miniature du bandeau a le focus | v0.5.1, E2E-J3-03 |
| A-J3-03 | Mineure (accessibilité) | Focus perdu après « Vider la case » | v0.5.1, E2E-J3-03 |
| A-J3-04 | Mineure (accessibilité) | Actions de la case trop loin dans l'ordre de tabulation | v0.5.1, E2E-J3-03 |
| A-J3-05 | Mineure (EN) | « Box » → « Slot », « Empty the box » → « Remove photo » | v0.5.1, test i18n |

## Mesures

| Mesure | Valeur |
|---|---|
| Remplissage automatique, 200 photos | ≈ 0,1 s (cible < 2 s) |
| Passage d'une double page à l'autre | 33–88 ms |
| Erreurs console / requêtes vers un tiers | 0 / 0 |

## Suivi

- 13/12/2026 : correctif v0.5.1 (A-J3-02 à 05), PR #11, `npm run verify` vert ; re-recette avec la campagne J4.

## Clôture du jalon (15/12/2026)

**Suite donnée après la recette**

| Élément | Résultat |
|---|---|
| Correctif 0.5.1 (A-J3-02 à 05) | Livré (PR #11) ; couvert par E2E-J3-03 et le test i18n en CI à chaque PR depuis ; parcours clavier de l'éditeur non rejoué à la main |
| Fiche RM-02 (13/12, sur 0.6.0, téléphone de la testeuse) | **Interrompue** : navigation dégradée (A-RM-01) ; RM-03 non rempli. Constats A-RM-04 à A-RM-08 corrigés en 0.6.1 et 0.7 ; rapport `rapport-2026-12-13-RM-J2-RM-02.md`. Nouvelle passe le 15/12 au soir, comptée pour J3.5 |

**Indicateurs (harnais § 7)**

| Indicateur | J3 | Cible |
|---|---|---|
| Anomalies trouvées en recette, dont majeures | TF : 4 mineures (A-J3-02 à 05) ; RM-02 : A-RM-01 majeure (même séance que RM-J2) | 0 majeure ❌ |
| Tests automatiques | Non relevé à la 0.5 ; 158 à la 0.6.1 (110 unitaires et composants, 48 E2E), contre 89 à J2 | En hausse ✅ |
| Vitesse d'indexation | Sans objet (pas de changement de l'indexation) | ≥ 8 photos/s |
| Délai entre la demande et la mise en ligne | Cadrage (D-14) et mise en ligne de la 0.5.0 le 13/12 | Suivi |
| Note moyenne de la fiche utilisatrice | Non notée (RM-02 interrompue) | ≥ 4 / 5 ❌ |
| Performance | Remplissage de 200 photos en 0,1 s (cible < 2 s) | – |

**Rétrospective (Richard, 15/12)**

- **Bien marché :** campagne écrite avant le code, 24 OK sur 25 ; remplissage de 200 photos en 0,1 s.
- **Coincé :** 4 défauts clavier trouvés en recette et non par les E2E ; les versions « à recetter » se sont empilées (0.4.2, 0.5.1, 0.6.1, 0.7.1 à 0.7.5).
- **Action :** tout correctif est re-recetté sur le banc **juste après sa mise en ligne** ; le statut « à recetter » ne dure pas au-delà de la session (harnais **v1.7**).

**Verdict** : J3 **clos avec réserves** le 15/12/2026 (« OK » de Richard) : fiche utilisatrice non aboutie, reprise avec J3.5.
