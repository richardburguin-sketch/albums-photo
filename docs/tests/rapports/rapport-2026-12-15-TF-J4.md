# Rapport de campagne – TF-J4 (Export)

*Date : 15/12/2026 (7 h 10 – 9 h) – Version de l'application : 0.7.6 (campagne écrite pour 0.6.0) ; correctifs en 0.7.7 (PR #27) – Exécutant : Claude seul, sur le banc Linux (harnais v1.6, § 3 quinquies), Chrome de recette et vraie bibliothèque en lecture seule*
*Nom du fichier : `rapport-2026-12-15-TF-J4.md`*

## Synthèse

| OK | KO | Bloqué | Non exécuté | Total |
|---|---|---|---|---|
| 20 | 0 | 0 | 0 | 20 |

Verdict : **validé** avec la 0.7.7 (en ligne le 15/12, re-recette OK). Une anomalie majeure (A-J4-01) a été trouvée, corrigée et relue hors contexte (0 bloquant). Restent RM-04 et RM-05 (Richard, chez l'imprimeur).

Règle n° 1 : empreinte avant / après de `/media/richard/Lab/Photos` (7 001 fichiers) **OK**, contrôlée encore après le nettoyage.

Écart de départ : l'album « Test J3 » de la campagne n'existe pas dans le Chrome de recette. Il est remplacé par **« Test J4 »** (13 photos, puis une 14e de faible définition), construit à l'identique : titre de couverture, légende « Plage de Pornic », recadrage à 150 %, une photo floue (528 × 960), une case vide.

## Résultats détaillés

| ID | Statut | Constat |
|---|---|---|
| TF-J4-00 | OK | « Version 0.7.6 – démonstration » ; 6 989 photos ; aucune erreur dans la console |
| TF-J4-01 | OK | Sauvegarde exportée par Claude, rapatriée dans `/mnt/sauvegarde/ambrea-recette/` ; profil de recette sauvegardé en plus |
| TF-J4-02 | OK | 3 formats, 30 × 30 coché par défaut ; « Test J4 paysage » : « Format : Paysage 28 × 21 cm », pages au rapport 1,333 |
| TF-J4-03 | OK | Format affiché, aucun moyen de le changer |
| TF-J4-04 | OK | 3 types d'export ; « PDF pour l'imprimeur » et « Saal Digital » par défaut ; mention cochée ; bouton « Imprimer ou partager » (libellé 0.6.1) |
| TF-J4-05 | OK | « 1 photo risque d'être floue à l'impression. » et « 1 case est vide : elle restera blanche. » ; « Voir la page concernée » ferme la fenêtre et montre la page |
| TF-J4-06 | OK | Saal : 8 pages intérieures (nombre pair) de 306 × 306 mm, TrimBox 300 × 300 mm, producteur « Ambrea », 14,8 Mo, 78 s (autorisation d'accès aux photos comprise) |
| TF-J4-07 | OK | Blurb : 307,97 × 311,15 mm, fond perdu alterné (pages impaires et paires) ; générique : 306 × 306 mm |
| TF-J4-08 | OK | Couverture, page légendée et page recadrée identiques à l'éditeur ; titre en Fraunces, légende en Inter ; le texte d'aide « Écrivez une légende… » n'est pas exporté. Observation : dans l'éditeur, le crayon recouvre la fin d'un titre long |
| TF-J4-09 | **KO** → OK en 0.7.7 | Mention présente puis absente une fois décochée (contrôle visuel de la dernière page) ; réglage gardé dans l'album (`colophon: false`). Au rechargement de l'éditeur : **A-J4-01** |
| TF-J4-10 | **KO** → OK en 0.7.7 | ZIP de 9 JPG (`Test J4 - page 01.jpg`…), 3 543 × 3 543 px ; mais l'en-tête annonce 72 dpi (**A-J4-02**) |
| TF-J4-11 | OK | 9 pages de 300 × 300 mm, sans fond perdu, 1,5 Mo |
| TF-J4-12 | OK | Aucune donnée EXIF, GPS ou XMP dans les PDF et les JPG ; aucun chemin de fichier (les seules correspondances se trouvent dans des données d'image compressées) |
| TF-J4-13 | OK | 200 photos → « Page x sur 88 » ; arrêt vers la page 14 : retour au choix en 6,8 s, aucun fichier ; export complet : 88 pages, 197,1 Mo, 160 s, sans plantage (sous le seuil d'avertissement de 200 Mo) |
| TF-J4-14 | OK | Sauvegarde : `format` (`square-30`, `landscape-28`) et `colophon: false` |
| TF-J4-15 | OK | « Book format », « Export the album », « PDF for the printer », « JPG images, page by page », « PDF to share », « Other printer (generic) » ; « Made with Ambrea » non traduit ; aucune clé brute |
| TF-J4-16 | OK | Fenêtre d'export au clavier seul : tabulation contenue dans la fenêtre, focus visible, Échap ferme et rend le focus à « Imprimer ou partager » ; en paysage, Saal indisponible avec un message clair |
| TF-J4-17 | OK | 360 × 780, 412 × 915 et 768 × 1024 : bouton d'export visible, pas de débordement |
| TF-J4-18 | OK | Aucune requête hors de l'application pendant tous les exports ; CSP présente (`default-src 'self'`…) |
| TF-J4-19 | OK | Après la re-recette : « Test J4 », « Test J4 paysage » et « Test J4 200 » supprimés du Chrome de recette (le seul où ils existaient) ; plus aucun album de test |

## Anomalies

| N° | Test | Gravité | Description | Étapes pour reproduire | Attendu / obtenu | Suite |
|---|---|---|---|---|---|---|
| A-J4-01 | TF-J4-09 | **majeure** | Après un rechargement de la page sur l'éditeur, l'écran « Faisons de cet album un livre » s'affiche alors que la mise en page est enregistrée ; « Placer les photos pour moi » l'aurait remplacée (titre, légendes, recadrages). Sur téléphone, Chrome recharge souvent un onglet resté en arrière-plan | Mettre en page un album, recharger la page | Mise en page retrouvée / écran d'accueil de l'éditeur | Corrigé en 0.7.7 (PR #27), E2E-J4-04 ; relu hors contexte |
| A-J4-02 | TF-J4-10 | mineure | JPG exportés sans résolution dans l'en-tête (lus à 72 dpi : une page de 30 cm « mesure » 1,25 m dans un outil d'imprimeur) | Exporter les pages en JPG ou la couverture | 300 dpi / 72 dpi | Corrigé en 0.7.7, UT-J4-09 et 10 |

## Re-recette 0.7.7 (15/12, 8 h 10)

| Cas | Statut | Constat |
|---|---|---|
| Contrôle de mise en ligne | OK | « Version 0.7.7 – démonstration » |
| A-J4-01 | OK | Éditeur de « Test J4 » rechargé : titre « Notre fin d'année 2026 » retrouvé, pas d'écran d'accueil |
| A-J4-02 | OK | Couverture Saal 3 614 × 3 614 px et pages JPG 3 543 × 3 543 px, en-tête à 300 dpi |

## Mesures

| Mesure | Valeur |
|---|---|
| PDF Saal, 8 pages | 14,8 Mo, 78 s (premier export, avec l'autorisation d'accès) ; les suivants en 3 à 5 s |
| Grand album, 200 photos, 88 pages | 197,1 Mo en 160 s ; arrêt effectif en 6,8 s |
| Tests automatiques (0.7.7) | 196 (133 unitaires et composants, 63 E2E) |
| Anomalies trouvées en recette | 2, dont 1 majeure (corrigée) |

## Observations (registre)

- Dans l'éditeur, le crayon recouvre la fin d'un titre de couverture long (l'export est complet).
- « Arrêter l'export » met jusqu'à 7 s à revenir au choix : afficher « Arrêt en cours… » dès le clic.
- Relecture de la PR #27 : un lien vers un album supprimé laisse l'éditeur vide, sans message.
- Avec deux avertissements (photo floue, case vide), un seul bouton « Voir la page concernée ».
- Chrome sous Linux formule la demande d'accès aux photos « afficher et modifier les fichiers » alors qu'Ambrea ne demande que la lecture (libellé de Chrome).

## Recette utilisateur J4 (15/12, faite par Claude sur le banc, avec l'accord de Richard)

| ID | Statut | Constat |
|---|---|---|
| RM-05 | OK | PDF Saal Digital ouvert à 100 % (300 dpi) : la photo recadrée à 150 % est nette ; la photo de 528 × 960 px est visiblement floue, comme l'annonçait l'avertissement. Observation : posée dans une grande case horizontale, cette photo verticale est centrée et coupe la tête du sujet (EV-39) |
| RM-04 | Bloqué | Le dépôt demande un compte chez l'imprimeur (Blurb : page d'inscription avant l'outil « PDF to Book ») ; je ne crée pas de compte et ne saisis pas de mot de passe. Rien n'a été envoyé. Contrôle fait sur pièces, à partir des exigences publiées par les imprimeurs (ci-dessous) |

**Saal Digital** (zone professionnelle) : PDF accepté dans le webshop, 200 Mo au plus, couleurs sRGB, Adobe RGB ou ProPhoto RGB (CMJN refusé). Nos fichiers sont en sRGB et sous 200 Mo : **conformes sur pièces**. Point d'attention : les images sont en RVB sans profil ICC joint ; Saal les lira comme sRGB, ce qui correspond à nos rendus.

**Blurb** (page « Du PDF au livre », 15/12/2026) : exige un **PDF/X-3:2002**, des couleurs **CMJN**, un nombre de pages pair d'**au moins 20** pour un livre photo et une **couverture dans un PDF séparé d'une seule page**. Nos fichiers : PDF 1.7 en RVB, sans « OutputIntent », couverture en JPG, et aucun avertissement sous 20 pages. **Non conformes sur pièces** : à arbitrer (EV-38).

## Fichiers

Les fichiers exportés sont sur le PC, dans `~/ambrea-lab/exports/` (pages Saal Digital et couverture, Blurb, générique, JPG, PDF à partager, et `grand/` pour les 200 photos). La couverture et les pages JPG ont été réexportées en 0.7.7 (300 dpi).

## Clôture du jalon (15/12/2026)

**Indicateurs (harnais § 7)**

| Indicateur | J4 | Cible |
|---|---|---|
| Anomalies trouvées en recette, dont majeures | 2, dont 1 majeure (A-J4-01, corrigée en 0.7.7 le jour même) ; RM-04 : Blurb non conforme (D-25) | 0 majeure ❌ |
| Tests automatiques | 197 (134 unitaires et composants, 63 E2E) à la 0.7.8, contre 158 à la 0.6.1 | En hausse ✅ |
| Vitesse d'indexation | Sans objet (pas de changement de l'indexation) | ≥ 8 photos/s |
| Délai entre la demande et la mise en ligne | Cadrage (D-16) et mise en ligne de la 0.6.0 le 13/12 (18 h 33) ; correctifs 0.7.7 et 0.7.8 le jour de la recette | Suivi |
| Note moyenne de la fiche utilisatrice | Sans objet (RM-04 et RM-05 sont des contrôles de Richard) : RM-05 OK, RM-04 sur pièces | ≥ 4 / 5 |
| Grand album | 200 photos, 88 pages, 197,1 Mo en 160 s (limite Saal : 200 Mo, EV-19) | – |

**Rétrospective (Richard, 15/12)**

- **Bien marché :** campagne entière jouée par Claude seul sur le banc en 2 h ; anomalie majeure A-J4-01 trouvée, corrigée, relue et remise en ligne le jour même.
- **Coincé :** la non-conformité de Blurb n'est apparue qu'à la recette RM-04 (D-25, Blurb retiré du POC) ; A-J4-01 (rechargement de l'éditeur) n'était pas vue par les E2E.
- **Action :** quand un jalon dépend d'un tiers (imprimeur, format de fichier, plateforme), ses exigences publiées sont vérifiées **au cadrage** et écrites dans la campagne TF avant le code (harnais **v1.7**).

**Verdict** : J4 **clos** le 15/12/2026 (« OK » de Richard). Reportés au registre : EV-18, EV-19, EV-34 à EV-39.
