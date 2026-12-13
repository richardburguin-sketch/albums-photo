# Ambrea

**Every moment, forever.**

Ambrea transforme vos milliers de photos éparpillées en souvenirs immortalisés, partagés avec ceux qui vous sont chers. Application web d'albums photo familiaux – **POC** (100 % navigateur, sans serveur).
_Ambrea turns your thousands of scattered photos into timeless memories, shared with the ones you love – proof of concept._

- Besoin complet : [`docs/cahier-des-charges.md`](docs/cahier-des-charges.md)
- Design system : [`docs/design-system.md`](docs/design-system.md)
- Plan de tests : [`docs/plan-de-tests.md`](docs/plan-de-tests.md)
- Règles pour Claude Code : [`CLAUDE.md`](CLAUDE.md)
- Application en ligne : https://richardburguin-sketch.github.io/ambrea/

## Démarrer

```bash
npm ci
npm run fixtures   # génère les photos synthétiques de test
npm run dev        # http://localhost:5173/ambrea/
npm run verify     # lint + types + tests unitaires + tests E2E
npm run perf       # PERF-01 : indexation de 1 000 photos (hors verify)
```

> Aucune vraie photo de famille ne doit être ajoutée au dépôt (voir `CLAUDE.md`).

## Avancement du POC

| Étape | Contenu                                                                         | État          |
| ----- | ------------------------------------------------------------------------------- | ------------- |
| J0    | Socle : Vite + React + TS, FR/EN, tests, CI, déploiement                        | ✅            |
| J1    | Bibliothèque : dossier local, indexation, galerie                               | ✅            |
| J1.5  | Design system Ambrea : marque, couleurs, polices, logos                         | ✅            |
| J2    | Albums multiples, barre latérale, sauvegarde ; v0.4.1 : dossiers, dédoublonnage | 🧪 en recette |
| J3    | Éditeur de pages                                                                | ⏳            |
| J4    | Export PDF / JPG                                                                | ⏳            |
| J5    | Recette et rapport                                                              | ⏳            |

## Bibliothèque (J1)

- **Choisir un dossier** : dans Chrome et Edge, le sélecteur de dossier natif s'ouvre en **lecture seule** ; l'application ne peut ni modifier, ni déplacer, ni supprimer une photo. Dans Firefox et Safari, un sélecteur de fichiers classique prend le relais.
- **Analyse** : un Web Worker lit l'EXIF (date, orientation), calcule une empreinte et fabrique une miniature WebP d'environ 400 px. Si la page est fermée, l'analyse reprend là où elle s'est arrêtée (bouton « Reprendre »).
- **Stockage** : l'index et les miniatures restent dans le navigateur (IndexedDB, base `albums-photo` : nom technique d'origine, conservé pour ne pas perdre les bibliothèques déjà analysées). Les photos d'origine ne sont jamais copiées.
- **Après un rechargement** : la galerie s'affiche depuis le cache. Pour voir l'original en grand, Chrome/Edge demandent un clic d'autorisation ; avec Firefox/Safari, il faut rechoisir le dossier.
- Formats pris en charge : JPEG, PNG, WebP. Les HEIC et autres formats sont signalés « format non pris en charge ».

### Tests du plan couverts par J1

| Niveau      | Tests                                                                                                                            |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Unitaires   | UT-01 à UT-06 (`tests/unit/indexing.test.ts`, `tests/unit/sources.test.ts`), reprise d'indexation (`tests/unit/library.test.ts`) |
| Composants  | CT-03, CT-04, CT-05 (`tests/components/library.test.tsx`)                                                                        |
| E2E         | E2E-01, E2E-02, E2E-14, et E2E-12, E2E-13, A11Y-01, A11Y-02 étendus à la bibliothèque (`tests/e2e/library.spec.ts`)              |
| Performance | PERF-01 (`tests/perf/indexing.perf.ts`, `npm run perf`, tâche CI non bloquante)                                                  |
