# Campagne TF-J4.8 – Simplicité (v0.9.0)

*v1.0 – 19/12/2026, expérimentation « autonomie » (D-47). Écrite pendant le développement, et non avant (écart au harnais, noté au bilan de l'expérimentation). Décisions : D-28, D-32, D-40, D-50 et D-51 (provisoires). Évolutions : EV-21, EV-34 à EV-37, EV-39, EV-52, EV-55.*

Version testée : **0.9.0**. Les cas `[auto]` sont joués par les E2E (`tests/e2e/j48.spec.ts`) et les tests unitaires ; les autres le seront par Richard, dans sa recette groupée.

| ID | Exécutant | Étapes | Résultat attendu |
|---|---|---|---|
| TF-J48-00 | Claude | Contrôle de mise en ligne (`s20-conditions-reelles.mjs 0.9.0`) | « tout OK » |
| TF-J48-01 | Claude `[auto]` | « Imprimer ou partager » | Choix par intention : « Faire imprimer un livre » (coché), « Envoyer à la famille », « Images JPG page par page » ; imprimeur replié (« Imprimeur : Saal Digital (changer) »), ouvert d'office si l'imprimeur ne fait pas ce format [EV-21] |
| TF-J48-02 | Claude `[auto]` | Livre avec une page vide et une photo placée deux fois | Avertissements « … pages sont vides », « … photo est placée deux fois » ; un bouton « Voir la page N » par avertissement [EV-55, EV-37] |
| TF-J48-03 | Claude `[auto]` | Ouvrir l'adresse d'un album supprimé | Liste des albums et notification « Cet album n'existe plus » [EV-36] |
| TF-J48-04 | Claude `[auto]` | « Envoyer à la famille » | Pas de case « Made with Ambrea » ; phrase « La mention figure toujours… » ; sur le PDF, la mention en Ink avec la goutte ambre [EV-52, D-32] |
| TF-J48-05 | 👤 Richard | Ouvrir le PDF à partager | La mention se voit sans gêner la dernière page |
| TF-J48-06 | Claude `[auto]` | « Arrêter l'export » pendant un export | « Arrêt en cours… » tout de suite, bouton désactivé [EV-35] |
| TF-J48-07 | 👤 Richard | « Placer les photos pour moi » avec des portraits dans des cases paysage | Les têtes ne sont plus coupées : la photo est placée au tiers haut [EV-39, D-50] |
| TF-J48-08 | 👤 Richard | Titre de couverture long | Le crayon reste sur le coin du cadre [EV-34] |
