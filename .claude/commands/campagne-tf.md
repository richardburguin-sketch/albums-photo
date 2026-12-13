---
description: Préparer et exécuter une campagne de tests fonctionnels – argument : jalon, ex. J3
---
Campagne : $ARGUMENTS

1. Lis la section de la campagne dans `docs/tests/tests-fonctionnels.md`.
2. Pour chaque cas automatisable (libellés FR/EN, clavier, formats d'écran, journal réseau, CSP, persistance après rechargement, performance) : écris ou complète le test Playwright correspondant et marque le cas `[auto]`. Lance `npm run e2e` ; ne lis que les échecs.
3. Si `sample-photos/` existe, lance aussi les E2E concernés sur ce jeu local.
4. Prépare pour Richard la liste courte des cas `[humain]`, avec pour chaque geste le chemin exact dans la fenêtre Windows. Demande la sauvegarde **au début**.
5. En recette Chrome : lis les pages en texte ; capture seulement en cas de KO ou de contrôle visuel. Termine par le nettoyage de la bibliothèque.
