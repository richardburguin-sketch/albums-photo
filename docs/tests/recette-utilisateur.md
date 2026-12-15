# Recette utilisateur – Ambrea

*v1.3 – 15/12/2026 (migré dans le dépôt, EV-20 ; fiches inchangées depuis la v1.2 du 13/12, adaptées pour la passe du 15/12 au soir dans `campagne-TF-J3.5.md`) – tests réalisés par Richard et sa femme, sans Claude – cycle décrit dans `docs/harnais-de-pratiques.md` (§ 3 ter)*

Ces tests jugent ce qu'un automate ne peut pas juger : la facilité d'usage réelle, la qualité d'impression et l'aspect sur le vrai disque. Ils viennent **après** les tests fonctionnels du même jalon. Richard indique à Claude quand un test a eu lieu et lui rapporte les résultats ; Claude les consigne dans le rapport du jalon. Depuis D-17 (13/12/2026), les fiches se font sur le **téléphone** de la testeuse.

| ID | Jalon | Qui | Scénario | Critère de réussite |
|---|---|---|---|---|
| RM-01 | J1 | Richard (avec Claude, voir TF-J1-19) | Indexer le disque D: (environ 20 Go) | Analyse terminée, reprise possible après fermeture de l'onglet ; galerie fluide |
| RM-DS-01 | J1.5 | Richard | Parcourir l'application en FR puis en EN : accueil, bibliothèque, vue grand format | Le look « Light & Airy » plaît ; l'ambre reste discret ; tout est lisible à 150 % de zoom — **validé le 12/12/2026** |
| **RM-J2** | **J2** | **Femme de Richard, sans aide** | **Fiche ci-dessous** | **Mission réussie en moins de 10 min ; moyenne ≥ 4/5** — 13/12 sur 0.6.0 : 3,3/5 ; nouvelle passe le 15/12 (J3.5) |
| **RM-02** | **J3** | **Femme de Richard, sans aide** | **Fiche ci-dessous** (mettre en page un album de 10 pages) | **Mission réussie en moins de 15 min ; noter chaque hésitation** — 13/12 : interrompue ; nouvelle passe le 15/12 (J3.5) |
| RM-03 | J3 | Femme de Richard | Questionnaire à chaud : 5 questions de facilité d'usage, notées de 1 à 5 | Moyenne ≥ 4 |
| RM-04 | J4 | Richard | Déposer le PDF exporté dans l'outil de commande de l'imprimeur partenaire, sans valider la commande | Fichier accepté, aperçu correct — 15/12 : contrôle sur pièces (Saal conforme, Blurb retiré : D-25) |
| RM-05 | J4 | Richard | Regarder une page en grand format ou à 100 % de zoom | Netteté et cadrage conformes à l'écran — 15/12 : OK |

---

## Fiche de test RM-J2 – « Mes premiers albums » (environ 10 minutes)

*À imprimer ou à ouvrir sur un second écran. Richard lit la mission à voix haute, puis observe sans aider.*

### Avant de commencer (Richard, 1 minute)

- Ouvrir https://richardburguin-sketch.github.io/ambrea/ sur l'appareil de la testeuse, dans Chrome, en français.
- Vérifier que la bibliothèque s'affiche (« Ma bibliothèque »).
- Lancer un chronomètre au moment où la mission est lue.

### La mission (à lire telle quelle)

> « Crée un album que tu appelles **"Nos vacances"** et mets-y **10 photos** de l'été que tu aimes bien. Ensuite, mets **2 de ces photos** dans un deuxième album appelé **"Pour mamie"**. Enfin, **renomme** "Nos vacances" en **"Été 2026"**. »

### Ce qui compte comme réussi

| # | Étape | Réussi si… | ✔ / ✘ | Temps |
|---|---|---|---|---|
| 1 | Créer « Nos vacances » | L'album existe dans « Mes albums » | | |
| 2 | Ajouter 10 photos | L'album contient 10 photos | | |
| 3 | Créer « Pour mamie » avec 2 des photos | L'album contient 2 photos, qui affichent « dans 2 albums » dans la bibliothèque | | |
| 4 | Renommer en « Été 2026 » | Le nouveau nom apparaît partout | | |

### Ce que Richard observe (sans aider ni montrer)

- Les **hésitations** : à quel endroit elle cherche, ce qu'elle dit à voix haute (« où est… ? »).
- Les **clics inutiles** ou les retours en arrière.
- Les **questions** qu'elle pose. Répondre seulement « Fais comme tu penses », sauf blocage de plus de 2 minutes (le noter).
- Le **temps total**.

| Moment | Ce qui s'est passé |
|---|---|
| … | … |

### Trois questions après (notées de 1 à 5)

1. J'ai trouvé facilement comment créer un album. ☐1 ☐2 ☐3 ☐4 ☐5
2. Choisir les photos à mettre dans un album était simple. ☐1 ☐2 ☐3 ☐4 ☐5
3. Je comprends où sont mes albums et ce qu'ils contiennent. ☐1 ☐2 ☐3 ☐4 ☐5

**Une chose à changer en priorité :** …

### À renvoyer à Claude

« RM-J2 fait le … : étapes réussies …/4, temps total …, notes …/…/…, observations : … ». Claude le reporte dans le rapport du jalon en cours et les points d'amélioration au registre de la Trajectoire. Les albums créés pendant le test peuvent être gardés ou supprimés, au choix de Richard.

---

## Fiche de test RM-02 – « Ma première mise en page » (environ 15 minutes)

*À faire après la fiche RM-J2, sur la version 0.5 ou suivante. À imprimer ou à ouvrir sur un second écran. Richard lit la mission à voix haute, puis observe sans aider.*

### Avant de commencer (Richard, 2 minutes)

- Ouvrir https://richardburguin-sketch.github.io/ambrea/ sur l'appareil de la testeuse, dans Chrome, en français. Vérifier en bas de page le numéro de version.
- Dans « Mes albums », cliquer sur **« Exporter une sauvegarde »** (filet de sécurité).
- Vérifier que l'album **« Été 2026 »** de la fiche RM-J2 existe, avec ses 10 photos. S'il n'existe plus : en créer un avec 10 photos de l'été, sans le mettre en page.
- Lancer un chronomètre au moment où la mission est lue.

### La mission (à lire telle quelle)

> « Ouvre l'album **"Été 2026"** et fais-en un vrai livre. Laisse l'application **placer les photos toute seule**, puis :
> **1.** sur la couverture, écris le titre **"Notre été"** ;
> **2.** trouve une page avec **une seule grande photo** et écris dessous une petite légende, par exemple **"La plage"** ;
> **3.** choisis une photo et **recadre-la** pour qu'on voie mieux un visage ;
> **4.** change la mise en page d'une page pour avoir **deux photos côte à côte** ;
> **5.** tu t'es trompée : **reviens en arrière** d'une étape. »

### Ce qui compte comme réussi

| # | Étape | Réussi si… | ✔ / ✘ | Temps |
|---|---|---|---|---|
| 0 | Placer les photos toute seule | Elle trouve « Mettre en page » puis « Placer les photos pour moi » (« Remplir automatiquement » avant 0.6.1) ; le livre s'affiche | | |
| 1 | Titre de couverture | « Notre été » est écrit sur la couverture | | |
| 2 | Légende | « La plage » (ou un autre texte) apparaît sous une grande photo | | |
| 3 | Recadrage | Une photo est visiblement plus zoomée ou décalée qu'au départ | | |
| 4 | Changer de modèle | Une page montre deux photos côte à côte | | |
| 5 | Revenir en arrière | La dernière action est défaite (bouton « Annuler » ou Ctrl+Z) | | |

### Ce que Richard observe (sans aider ni montrer)

- Comment elle **trouve l'éditeur** depuis l'album : du premier coup, ou après avoir cherché ?
- Si elle **comprend la mise en page** (pages à la suite sur téléphone, livre ouvert ailleurs) et sait passer d'une page à l'autre.
- Comment elle **recadre** : doigt, curseur de zoom ? Est-ce qu'elle sait quand c'est fini ?
- Si elle a **peur de casser** quelque chose (hésite à toucher, demande « ça ne va pas effacer ? »).
- Les **questions** qu'elle pose : répondre seulement « Fais comme tu penses », sauf blocage de plus de 2 minutes (le noter).
- Le **temps total**.

| Moment | Ce qui s'est passé |
|---|---|
| … | … |

### Après la mission

Faire remplir le **questionnaire RM-03** ci-dessous (5 questions notées de 1 à 5), puis demander : **« Une chose à changer en priorité ? »**

### À renvoyer à Claude

« RM-02 fait le … sur la version … : étapes réussies …/6, temps total …, notes RM-03 …/…/…/…/…, observations : …, une chose à changer : … ». Claude le reporte dans le rapport du jalon en cours, et chaque point d'amélioration va au registre de la Trajectoire. La mise en page faite pendant le test peut être gardée.

---

## Questionnaire RM-03 (noter de 1 à 5)

1. J'ai trouvé facilement comment commencer un album.
2. Choisir et placer les photos était simple.
3. Écrire les légendes était agréable.
4. Recadrer une photo était intuitif.
5. J'aurais envie de refaire un album avec Ambrea.

Commentaire libre : …
