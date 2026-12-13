# Rapport de recette utilisateur – RM-J2 et RM-02

| | |
|---|---|
| Date | 13/12/2026, soirée |
| Version testée | 0.6.0 (en ligne depuis 18 h 33) |
| Appareil | **Smartphone Android de la femme de Richard** (Chrome). Écart à la fiche, qui prévoyait le PC : c'est l'appareil qu'elle a choisi d'elle-même, d'où D-17 |
| Testeuse | Femme de Richard, observée par Richard |
| Suite | Correctif **0.6.1** ; nouvelle passe des deux fiches le 14 ou le 15/12, sur le même téléphone |

## Verdict

- **RM-J2 (albums)** : notes 3 / 3 / 4, moyenne **3,3 / 5** : critère (≥ 4) non atteint. Étapes réussies et temps non relevés.
- **RM-02 (mise en page)** : mission interrompue, expérience dégradée par la navigation ; RM-03 non rempli (sans objet).
- **1 anomalie majeure** (A-RM-01) : le bouton « Retour » du téléphone fait quitter Ambrea. Indicateur « 0 majeure en recette » : KO. Les E2E smartphone ne testaient ni le retour arrière ni le retour à la ligne des boutons.

## Ce que l'on retient

1. Le bouton « Retour » est le blocage n° 1 (priorité donnée par la testeuse).
2. On ne voit pas si l'on est dans l'album ou dans la bibliothèque.
3. Sur téléphone, les boutons prennent la place des photos (boutons de dossier sur 2 lignes en français, barre de l'éditeur).
4. L'éditeur ne parle pas son langage : « Remplir automatiquement », « Exporter », « Terminé » ; pages attendues à la suite ; double page peu lisible ; elle touche l'onglet « Couverture » et non le titre.
5. Besoins de tri : masquer captures et photos, choisir des photos sans tout le dossier, estimation du temps ; utilité des favoris et du bouton « sélectionner / zoomer » non perçue.

## Décisions (13/12/2026)

D-17 smartphone first ; D-18 toucher = sélectionner, appui long = agrandir ; D-19 favoris → « Coups de cœur » ; D-20 photos HEIC dans le POC (v0.8). Détail : `docs/cahier-des-charges.md` § 12.

## Anomalies et évolutions

Toutes au registre de `docs/TRAJECTOIRE.md` : A-RM-01 à A-RM-08, EV-22 à EV-27, EV-04 et EV-11 avancés.

| ID | Correctif 0.6.1 | Tests |
|---|---|---|
| A-RM-01 | Chaque écran a son adresse (`#/album/<id>`…) ; « Retour » revient d'un écran, ferme la photo en grand ou la fenêtre ouverte ; après « Ajouter N photos », « Retour » ne rouvre pas le choix des photos ; sur le premier écran, un premier « Retour » affiche « Touchez encore « Retour » pour quitter Ambrea. » | UT-RM-01 (`tests/unit/nav.test.ts`) ; RESP-04 (4 formats) |
| A-RM-02 | Quand l'en-tête se replie au défilement, une fine barre indique « Ma bibliothèque · N photos » ou « Album « X » · N photos » ; en mode ajout, le bandeau précise « Vous êtes dans votre bibliothèque » | RESP-03 complété |
| A-RM-03 | « Mes dossiers » et « Ajouter un dossier » (EN « My folders », « Add a folder »), sur une ligne à tous les formats | RESP-05 (échoue sur 0.6.0, passe sur 0.6.1) |
| A-RM-04 | « Placer les photos pour moi » ; « Replacer automatiquement » ; « Imprimer ou partager » ; bouton « Terminé » retiré (doublon de « Retour à l'album ») | E2E éditeur et export mis à jour |
| A-RM-05 (partiel) | Annuler / Rétablir réduits à leur flèche sur téléphone | RESP-02 |
| EV-26 (D-18) | Toucher ou clic = sélectionner ; appui long, double-clic ou Entrée = agrandir ; Espace = sélectionner ; barre d'actions flottante en bas (« Tout désélectionner », « Ajouter à un album… ») | CT-J2-02 et CT-05 adaptés ; nouveau test D-18 (composants) |

Contrôle local : lint, types, 110 tests unitaires et composants, 47 E2E sur 48. E2E-J4-02 échoue aussi sur 0.6.0 en local (nom de fichier « download » avec Google Chrome au lieu du Chromium de Playwright) : à confirmer sur la CI.
