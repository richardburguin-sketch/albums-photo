# Installer le PC local pour Ambrea

*v1.0 – 13/12/2026 – environ 45 minutes, une seule fois. En cas de doute sur une commande d'installation, la référence est la documentation officielle : https://docs.claude.com (rubrique Claude Code).*

## 1. Logiciels (droits d'administrateur)

| Logiciel | Pourquoi | Vérification dans PowerShell |
|---|---|---|
| **Git pour Windows** | Dépôt, et terminal utilisé par Claude Code | `git --version` |
| **Node.js LTS** (22 ou plus) | Lancer l'application et les tests | `node -v` |
| **GitHub CLI** (`gh`) | Ouvrir les PR, suivre la CI | `gh auth login`, puis `gh auth status` |
| **Claude Code** | Notre outil de développement (installeur natif Windows, voir la documentation) | `claude --version`, puis `claude` et connexion avec le compte Claude Pro |
| **Google Drive pour ordinateur** | Copie de lecture du dossier `Ambrea` synchronisée sans manipulation | Le dossier `Ambrea` apparaît dans l'Explorateur |
| **Chrome** + extension Claude in Chrome | Recette | Déjà en place |

## 2. Dépôt et application

```powershell
cd $HOME\Documents
gh repo clone richardburguin-sketch/ambrea
cd ambrea
npm ci
npx playwright install chromium
npm run fixtures
npm run verify
```

`npm run verify` doit finir en vert (environ 5 min la première fois).

## 3. Jeu de photos local (EV-16)

Créer `ambrea\sample-photos\` et y **copier** (pas déplacer) une centaine de photos variées de `D:\Photos` : paysage, portrait, sans date, PNG, 2 ou 3 HEIC. Ce dossier est exclu de Git et interdit en lecture et en écriture à Claude par `.claude/settings.json` ; seuls les tests l'utilisent.

## 4. Protection de la bibliothèque

La configuration du dépôt refuse à Claude Code toute modification sous `D:\Photos` et demande votre accord avant toute suppression ou tout déplacement de fichier. Les droits d'administrateur servent à installer les logiciels : lancez Claude Code depuis une fenêtre PowerShell **normale**, pas « en tant qu'administrateur ». Gardez une sauvegarde régulière de `D:\Photos` (disque externe ou Drive).

## 5. Première session

```powershell
cd $HOME\Documents\ambrea
claude
```

Puis écrire : « Lis docs/ETAT.md et fais la prochaine action 2 (migration des documents de tests). »

Rappels : `/clear` entre deux tâches ; `/model` pour passer en Opus pour un cadrage ; `/jalon`, `/correctif`, `/campagne-tf`, `/cloture` pour suivre le harnais.

## 6. PC Linux : banc de recette (harnais v1.6, § 3 quinquies)

*14/12/2026 – Linux Mint 22. Environ 15 minutes, une seule fois.*

### 6.1 Ce que fait Richard (droits d'administrateur)

Dans un terminal :

```bash
sudo apt update
sudo apt install -y bindfs adb scrcpy android-sdk-platform-tools-common libimage-exiftool-perl imagemagick
sudo mkdir -p /mnt/sauvegarde/ambrea-recette
sudo chown "$USER": /mnt/sauvegarde/ambrea-recette
gh auth login          # GitHub.com, HTTPS, connexion par le navigateur
gh auth setup-git
```

Puis, sur **son** téléphone Android :

1. Paramètres > À propos du téléphone : toucher 7 fois « Numéro de build » (les options pour les développeurs apparaissent).
2. Paramètres > Système > Options pour les développeurs : activer « Débogage USB ».
3. Brancher le téléphone au PC en USB, et sur le téléphone, cocher « Toujours autoriser depuis cet ordinateur » puis « Autoriser ».

### 6.2 Ce que fait Claude ensuite

```bash
cd ~/Documents/ambrea
npm ci
npx playwright install chromium firefox webkit   # Richard lance une fois : sudo npx playwright install-deps
adb devices                                      # le téléphone doit apparaître « device »
scripts/recette/vue-lecture-seule.sh ouvrir      # vérifie qu'une écriture échoue
scripts/recette/empreinte.sh avant
```

### 6.3 Ce qui protège la bibliothèque

- Ambrea ne reçoit que `~/ambrea-photos-lecture-seule`, une vue du dossier `/media/richard/Lab/Photos` où toute écriture est refusée.
- `.claude/settings.json` refuse toute modification sous `/media/richard/Lab/Photos`.
- `empreinte.sh avant` puis `apres` prouve, à chaque campagne, qu'aucune photo n'a été modifiée, ajoutée ou supprimée.
- Claude n'a pas `sudo` : il ne peut ni remonter le disque ni changer ces protections.
