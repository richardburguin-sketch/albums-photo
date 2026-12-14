# Design system Ambrea

*Kit Claude Code – v1.0 – 12/12/2026. Destination dans le dépôt : `docs/design-system.md`.*
*Source de vérité de la marque : plateforme de marque Ambrea (nom, devise, logos, palette).*

## 1. Principes

| Principe | Ce que ça veut dire à l'écran |
|---|---|
| **Light & Airy** | Blanc et gris très clair couvrent environ 90 % de l'écran. Les photos sont les seules taches de couleur fortes |
| **Warm, aux moments qui comptent** | La marque se montre à l'accueil, dans les écrans vides, les titres d'albums et la confirmation de sauvegarde. L'éditeur d'album reste neutre |
| **L'ambre en touches** | Logo, bouton principal, sélection. Environ 5 % de la surface. **Jamais pour du texte** |
| **Simple pour tous** | Pensé pour une utilisatrice non technicienne et des grands-parents : textes de 17 px minimum, cibles de 44 px, contraste AA |

## 2. Fichiers

| Fichier du kit | Destination | Rôle |
|---|---|---|
| `tokens.css` | `src/ui/brand/tokens.css` | Variables CSS : couleurs, typographie, espacements, rayons, ombres, mouvement. Importé une fois dans `src/main.tsx` |
| `tokens.ts` | `src/ui/brand/tokens.ts` | Mêmes valeurs en TypeScript (export PDF, tests), plus `brand.tagline` et `brand.colophon` |
| `Logo.tsx` | `src/ui/brand/Logo.tsx` | `AmbreaSymbol` (A), `AmbreaMonogram` (B), `AmbreaWordmark` (C) |
| `favicon.svg` | `public/favicon.svg` | Icône d'onglet (monogramme simplifié) |
| `design-tokens.test.ts` | `tests/unit/design-tokens.test.ts` | Garde-fous UT-DS-01 à 03 |

**Polices** : Fraunces et Inter, hébergées dans l'application via `@fontsource-variable/fraunces` et `@fontsource-variable/inter`. Aucun appel à Google Fonts (règle n° 3 du CLAUDE.md).

## 3. Couleurs

| Token | Valeur | Usage | Interdit |
|---|---|---|---|
| `--amb-white` | `#FDFDFC` | Fond de page | – |
| `--amb-mist` | `#F4F3F1` | Barre latérale, cartes, panneaux | – |
| `--amb-line` | `#E7E4E0` | Bordures, séparateurs | – |
| `--amb-ink` | `#2B2420` | Texte principal, texte sur bouton ambre | Fonds entiers |
| `--amb-stone` | `#6B6560` | Texte secondaire (5,7:1) | – |
| `--amb-resin` | `#7A4A1E` | Texte d'accent, surtitres, **anneau de focus** | Grandes surfaces |
| `--amb-amber` | `#E8A33D` | Logo, bouton principal, sélection, indicateur de page active | **Texte**, fonds de section |
| `--amb-amber-soft` | `#FBEFD9` | Fond d'un élément sélectionné | Plus d'une zone par écran |
| `--amb-warning` | `#A15C07` | Alerte de qualité d'impression (toujours avec icône et texte) | – |

Une couleur ne porte jamais seule une information : un état est toujours aussi écrit en toutes lettres (« Qualité insuffisante pour l'impression »).

### 3.1 Mode sombre (D-24, v0.9 – proposition à valider à la mise en œuvre)

Mêmes noms de tokens, redéfinis sous `[data-theme="dark"]` (et sous `prefers-color-scheme: dark` quand le choix est « Auto »). Aucune couleur écrite en dur ailleurs (UT-DS-01). Contrastes calculés sur le fond `--amb-white` sombre.

| Token | Clair | Sombre | Contraste (sombre) |
|---|---|---|---|
| `--amb-white` | `#FDFDFC` | `#171412` | – |
| `--amb-mist` | `#F4F3F1` | `#221E1B` | – |
| `--amb-line` | `#E7E4E0` | `#3A3430` | – |
| `--amb-ink` | `#2B2420` | `#EDE8E3` | 15,1:1 |
| `--amb-stone` | `#6B6560` | `#A39C95` | 6,8:1 |
| `--amb-resin` | `#7A4A1E` | `#E9B36A` | 9,7:1 (focus) |
| `--amb-amber` | `#E8A33D` | `#E8A33D` (inchangé) | – |
| `--amb-amber-soft` | `#FBEFD9` | `#3A2C18` | – |
| `--amb-warning` | `#A15C07` | `#E89A4A` | 8,0:1 |

Règles :
- **Choix** : Auto (par défaut, suit le système) / Clair / Sombre, dans la barre d'application à côté du sélecteur FR | EN ; mémorisé dans le navigateur ; libellés via `t('…')`.
- **Bouton principal** : fond ambre, texte toujours Ink **clair** `#2B2420` (7,1:1), dans les deux thèmes.
- **Pages de l'album** : toujours claires (fond de page blanc, légendes en Ink clair), pour rester fidèles à l'impression ; seul le fond autour des pages passe en sombre.
- **Logos** : vérifier la lisibilité de `AmbreaWordmark` et `AmbreaSymbol` sur fond sombre (variante de couleur du texte si besoin, via tokens).
- **Tests** : UT-DS étendus au contraste AA des deux thèmes ; E2E avec `colorScheme: 'dark'` au format téléphone ; contrôle axe dans les deux thèmes.

## 4. Typographie

| Rôle | Police | Taille | Graisse |
|---|---|---|---|
| Accueil, écrans vides | Fraunces | `--amb-text-2xl` (40 px) | 600 |
| Titre de page, titre d'album | Fraunces | `--amb-text-xl` (30 px) | 600 |
| Titre de section | Inter | `--amb-text-lg` (22 px) | 600 |
| Texte courant | Inter | `--amb-text-md` (17 px) | 400 |
| Secondaire | Inter | `--amb-text-sm` (15 px) | 400 |
| Métadonnées (date, nombre de photos) | Inter | `--amb-text-xs` (13 px) | 500 |

Fraunces est réservée aux titres et au nom. Jamais pour un bouton ni un formulaire.

## 5. Composants

| Composant | Spécification |
|---|---|
| **Barre d'application** | Hauteur 56 px, fond blanc, filet bas `--amb-line`. À gauche `AmbreaWordmark` (24 px). À droite le sélecteur FR \| EN et l'avatar (cercle `--amb-line`) |
| **Sélecteur FR \| EN** | Pastille à deux positions, bordure `--amb-line`, position active en Ink sur `--amb-mist`. Pas de drapeaux. `aria-pressed` sur chaque position |
| **Barre latérale** | Largeur 232 px, fond `--amb-mist`. Élément actif : fond blanc, trait ambre de 3 px à gauche, texte Ink 600. Autres : texte Stone |
| **Bouton principal** | Pastille, fond ambre, texte Ink 600, hauteur 44 px minimum. Survol `--amb-amber-hover`. Un seul par écran |
| **Bouton secondaire** | Pastille, fond blanc, bordure `--amb-line`, texte Ink |
| **Bouton discret** | Sans fond ni bordure, texte Resin, souligné au survol |
| **Carte d'album** | Fond blanc, bordure `--amb-line`, rayon 12 px. Vignette de couverture, titre en Fraunces 18 px, métadonnées en Stone 13 px |
| **Vignette photo** | Rayon 12 px. Sélectionnée : anneau ambre de 3 px, coche dans une pastille Ink, et libellé accessible « Sélectionnée ». Favori : étoile et texte alternatif |
| **Écran vide** | Centré : `AmbreaSymbol` (96 px), titre Fraunces 40 px, phrase d'aide en Stone, bouton principal. Accueil : « Your first album is waiting. » |
| **Notification de sauvegarde** | Pastille Ink en bas à droite, texte blanc, petite goutte ambre qui apparaît en fondu (600 ms). « Saved, forever. » / « Enregistré, pour toujours. » Disparaît après 3 s, `role="status"` |
| **Boîte de dialogue** | Fond blanc, rayon 20 px, ombre `--amb-shadow-md`, titre Fraunces 30 px, focus piégé, fermeture par Échap |
| **Champ de légende** | Bordure `--amb-line`, rayon 8 px, focus anneau Resin, compteur de caractères en Stone |
| **Alerte qualité d'impression** | Icône triangle et texte en `--amb-warning`, sur fond blanc, à côté de la case concernée |

L'**éditeur d'album** reste neutre : fond `--amb-mist` autour des pages, pages blanches, aucun ornement de marque.

## 6. Textes de l'interface

- **Ton** : chaleureux, simple, jamais technique. Phrases courtes. Vouvoiement en français.
- **Devise** : « Every moment, forever. » n'est **jamais traduite** (clé `brand.tagline`, identique en FR et EN, vérifiée par UT-DS-03).
- **Textes de marque** (clés i18n) :

| Clé | EN | FR |
|---|---|---|
| `brand.tagline` | Every moment, forever. | Every moment, forever. |
| `home.empty.title` | Your first album is waiting. | Votre premier album vous attend. |
| `home.empty.body` | Pick a few photos, choose a layout, and we take care of the rest. | Choisissez quelques photos et une mise en page, on s'occupe du reste. |
| `home.empty.cta` | Create an album | Créer un album |
| `toast.saved` | Saved, forever. | Enregistré, pour toujours. |
| `export.colophon` | Made with Ambrea | Made with Ambrea |

## 7. Album imprimé

- Mention « Made with Ambrea » en petit (Inter 7 pt, Stone) au bas de la dernière page, **activée par défaut et désactivable** dans les réglages de l'album.
- Le reste de l'album appartient à la famille : aucune autre trace de la marque.

## 8. Accessibilité

- Contraste AA partout (texte 4,5:1, éléments d'interface 3:1). Anneau de focus Resin de 3 px, jamais supprimé.
- Cibles de 44 px minimum. Navigation complète au clavier.
- Logos décoratifs en `aria-hidden`, sauf le logotype de la barre d'application (« Ambrea »).
- Mouvements désactivés si l'utilisateur a choisi « réduire les animations ».

## 9. À ne pas faire

- Utiliser l'ambre pour du texte ou un fond de section.
- Écrire une couleur en dur dans un composant (UT-DS-01).
- Charger une police depuis un CDN.
- Ajouter le logo dans l'éditeur d'album ou sur les pages de l'album (sauf la mention finale).
- Traduire la devise.
