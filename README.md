# Albums photo

Application web d'albums photo familiaux – **POC** (100 % navigateur, sans serveur).
_Family photo album web app – proof of concept._

- Besoin complet : [`docs/cahier-des-charges.md`](docs/cahier-des-charges.md)
- Plan de tests : [`docs/plan-de-tests.md`](docs/plan-de-tests.md)
- Règles pour Claude Code : [`CLAUDE.md`](CLAUDE.md)
- Application en ligne (après activation de GitHub Pages) : https://richardburguin-sketch.github.io/albums-photo/

## Démarrer

```bash
npm ci
npm run fixtures   # génère les photos synthétiques de test
npm run dev        # http://localhost:5173/albums-photo/
npm run verify     # lint + types + tests unitaires + tests E2E
```

> Aucune vraie photo de famille ne doit être ajoutée au dépôt (voir `CLAUDE.md`).

## Avancement du POC

| Étape | Contenu                                                  | État |
| ----- | -------------------------------------------------------- | ---- |
| J0    | Socle : Vite + React + TS, FR/EN, tests, CI, déploiement | ✅   |
| J1    | Bibliothèque : dossier local, indexation, galerie        | ⏳   |
| J2    | Albums multiples                                         | ⏳   |
| J3    | Éditeur de pages                                         | ⏳   |
| J4    | Export PDF / JPG                                         | ⏳   |
| J5    | Recette et rapport                                       | ⏳   |
