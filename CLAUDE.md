# CLAUDE.md – Albums photo famille

Application web de création d'albums photo familiaux. Besoin complet : `docs/cahier-des-charges.md`. Phase actuelle : **POC 100 % local**, sans serveur (voir le prompt de lancement et `docs/plan-de-tests.md`).

## Utilisateurs

Une utilisatrice principale pas technicienne (puis la famille élargie, dont des grands-parents). Chaque écran doit être compréhensible sans aide. En cas de doute entre puissance et simplicité, choisir la simplicité.

## Stack

- Vite + React 18 + TypeScript (`strict: true`)
- État : un store léger (Zustand), persistance IndexedDB (`idb`)
- i18n : `react-i18next` (fichiers `src/i18n/fr.json` et `src/i18n/en.json`), dates et nombres avec `Intl`
- Photos : File System Access API + repli `<input webkitdirectory>`, `exifr`, Web Worker pour l'indexation
- Mise en page : moteur en millimètres, rendu HTML/CSS ; glisser-déposer avec `@dnd-kit`
- Export : `pdf-lib`
- Tests : Vitest + Testing Library, Playwright (Chromium), `@axe-core/playwright`

## Commandes

- `npm run dev` : serveur de développement
- `npm run lint` / `npm run typecheck` / `npm test` (Vitest) / `npm run e2e` (Playwright)
- `npm run verify` : tout ce qui précède. **Doit passer avant de déclarer une tâche terminée.**
- `npm run fixtures` : génère les photos synthétiques de test dans `tests/fixtures/photos/`

## Règles non négociables

1. **Photos d'origine en lecture seule.** Jamais de `createWritable`, `move`, `remove` ni de permission `readwrite` sur une source de photos. Les recadrages sont des réglages enregistrés dans l'album.
2. **Aucune vraie photo dans le dépôt.** Uniquement des photos synthétiques générées par script. `sample-photos/` (photos réelles pour essais locaux) est dans `.gitignore`.
3. **Aucune requête réseau vers un tiers** pendant l'utilisation : pas d'analytics, pas de CDN au moment de l'exécution, polices auto-hébergées.
4. **Aucun texte écrit en dur dans l'interface** : tout passe par `t('…')`, avec la même clé en FR et en EN (vérifié par un test).
5. **Une photo est référencée, jamais copiée** dans un album. Elle peut figurer dans plusieurs albums. La légende appartient à l'album, pas à la photo.
6. **Le POC n'inclut pas** : serveur, Supabase, Google, partage, visages, doublons, HEIC. Ne pas les coder sans validation.

## Architecture (cible)

```
src/
  app/            routes, layout, barre d'application (sélecteur FR | EN)
  i18n/           fr.json, en.json, configuration
  sources/        interface PhotoSource + LocalFolderSource (+ FileInputSource pour le repli et les tests)
  indexing/       worker d'indexation, EXIF, empreinte, miniatures
  library/        galerie virtualisée, favoris, filtres
  albums/         modèle Album, store, persistance
  editor/         modèles de page (JSON), moteur mm, recadrage, undo/redo
  export/         profils imprimeur, PDF, JPG, import/export JSON
  ui/             composants partagés et accessibles
tests/
  unit/  components/  e2e/  fixtures/
```

- Modèles de page décrits en JSON (cases et zones de texte en % de la page), faciles à ajouter.
- Un album sérialisé porte un champ `schemaVersion`, et une migration est prévue dès la v1.

## Conventions

- Code, noms et commentaires en anglais ; interface et documentation utilisateur en FR/EN ; échanges avec Richard en français.
- Commits au format Conventional Commits (`feat:`, `fix:`, `test:`…). Une branche et une PR par jalon.
- Chaque fonctionnalité arrive avec ses tests (identifiants du plan de tests en commentaire : `// UT-07`).
- Composants accessibles : rôles ARIA, navigation au clavier, contraste AA.
- Ne pas ajouter de dépendance lourde sans le justifier dans la PR.

## Quand demander

Demander avant de : modifier une règle non négociable, élargir le périmètre du POC, changer de bibliothèque structurante, ou supprimer un test existant.
