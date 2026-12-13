---
description: Voie rapide d'un correctif (harnais § 10.1) – argument : identifiant de l'anomalie, ex. A-J3-02
---
Anomalie : $ARGUMENTS

1. Lis la ligne de l'anomalie dans le rapport du jalon en cours (`docs/tests/rapports/`) et `docs/ETAT.md`. Rien d'autre sauf besoin.
2. Branche `fix/<id>` ; écris d'abord le test qui reproduit l'anomalie (il doit échouer), puis le correctif.
3. `npm run verify` ; incrémente la version (0.y.z) et le pied de page.
4. PR en français, courte. Si le correctif touche la lecture des photos, la persistance, la CSP ou les permissions : lance l'agent `relecteur` avant la fusion.
5. Après fusion et déploiement : contrôle de mise en ligne de 2 minutes, puis **une ligne** dans le rapport du jalon et dans `docs/ETAT.md`. Pas de rapport dédié.
