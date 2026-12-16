# Aéroboat France

Site de l'association **Aéroboat France**, une association étudiante toulousaine qui conçoit, construit et teste des maquettes d'aéronefs à effet de sol (les « aéroboats »). Le site présente le projet, l'équipe, les partenaires et les actualités, reçoit les messages et les candidatures, et inclut un calculateur d'effet de sol.

**En ligne :** <https://aeroboat-france.com>

![Page d'accueil du site](docs/img/accueil.webp)

## En bref

- **Mon rôle** : seul développeur et responsable du projet, de la conception à la mise en production.
- **Le besoin** : un site bilingue que le bureau de l'association peut mettre à jour lui-même, et qui respecte la vie privée des visiteurs.
- **La réponse** : PHP 8.2 sans framework, un mini-CMS avec deux niveaux d'accès, des tests automatisés et un déploiement continu vers un site de test puis la production.

## Points techniques

- **Sans framework ni Composer** : routeur, authentification, protection CSRF, validation et téléversements écrits à la main, couverts par des tests.
- **Bilingue FR/EN** avec des adresses localisées (`/fr/projet`, `/en/project`) et un test qui vérifie que les deux langues ont les mêmes clés.
- **Vie privée** : aucun cookie côté visiteur, aucun traceur, aucun service externe. Les formulaires sont protégés sans cookie (jeton signé, champ piège, délai minimum).
- **Accessibilité** : navigation au clavier, contrastes AA, `prefers-reduced-motion`, mise en page pensée d'abord pour mobile. Le site reste utilisable sans JavaScript.
- **Espace membres** (`/admin`) : gestion de l'équipe, des partenaires et des actualités, lecture des messages et candidatures, purge des données personnelles. Rôles administrateur et rédacteur.
- **Modules** : le calculateur d'effet de sol est le premier d'une série de modules que le menu de l'espace membres détecte automatiquement.
- **CI/CD** : GitHub Actions lance les tests à chaque pull request, puis déploie en SFTP `develop` vers le site de test (protégé par mot de passe) et `main` vers la production. La release échoue si elle contient un secret.

## Technique

| | |
|---|---|
| Langage | PHP 8.2 natif, sans framework ni Composer |
| Base de données | PDO : SQLite en local, MySQL en hébergement. Migrations en SQL portable |
| Front | CSS et JavaScript maison, assets construits avec Vite. Le site reste utilisable sans JavaScript |
| Contenu | éditable en base, en français et en anglais |
| Déploiement | GitHub Actions (SFTP), scripts Node pour le site de test |

## Prérequis

- Node.js 22 ou plus
- PHP 8.2 (une version plus récente fonctionne en local, avec un avertissement), avec les extensions `pdo_sqlite`, `pdo_mysql`, `mbstring`, `gd` et `fileinfo`
- Git

Sous Windows : `winget install PHP.PHP.8.2`. Les scripts cherchent PHP dans le `PATH`, puis dans les installations WAMP et WinGet. La variable `PHP_BIN` permet de forcer un exécutable.

## Démarrer en local

```bash
npm install
npm run dev
```

Le site est alors disponible sur <http://127.0.0.1:8000>, avec rechargement à chaud des assets.

Au premier lancement, un fichier `.env` de démonstration est créé s'il n'existe pas (base SQLite, clés aléatoires, aucun secret réel), puis la base est migrée et remplie avec le contenu de départ. `Ctrl+C` arrête proprement PHP et Vite.

Pour créer le premier compte administrateur, ouvrir `/admin/setup?token=<SETUP_TOKEN>` (le jeton est dans le `.env`). La page se désactive dès qu'un compte existe. Les rédacteurs se créent ensuite depuis l'interface.

## Commandes

| Commande | Effet |
|---|---|
| `npm run dev` | serveur PHP et Vite |
| `npm test` | tests PHP (parité FR/EN, clés de langue utilisées, compatibilité PHP 8.2, base, authentification, admin) |
| `npm run test:scripts` | tests des scripts de déploiement, sur un serveur FTP factice local |
| `npm run lint:php` | vérification de syntaxe PHP |
| `npm run build` | construit les assets dans `public/assets/` |
| `npm run migrate:demo` | migration et contenu de départ sur une base temporaire |
| `npm run ci` | enchaîne tout ce qui précède (c'est ce que fait GitHub Actions) |
| `npm run release` | prépare le dossier `dist/` à envoyer sur l'hébergement |
| `npm run deploy:test` | envoie `dist/` sur le site de test (`-- --dry-run` pour simuler) |
| `npm run push-env` | envoie la configuration du site de test |

## Organisation du dépôt

```
app/            code PHP : Core (noyau), Controllers, Admin, Modules, vues, textes FR/EN
database/       migrations SQL, contenu de départ
frontend/       CSS, JavaScript, polices et images sources
public/         point d'entrée web et dossier des téléversements
scripts/        développement, build, déploiement
tests/          tests PHP
docs/           exploitation, contrats techniques, rapport de contenu, guide FileZilla
```

La configuration, la mise en ligne et le dépannage sont dans [`docs/EXPLOITATION.md`](docs/EXPLOITATION.md). Les choix techniques détaillés (routes, schéma SQL, API du noyau, clés de langue, jetons CSS) sont dans [`docs/CONTRACTS.md`](docs/CONTRACTS.md).

## Étendre le site

**Ajouter une langue** : créer `app/lang/<code>.php` à partir de `fr.php` (mêmes clés), déclarer la langue dans `app/routes.php`, ajouter les champs `_<code>` aux contenus en base par une migration, puis lancer `npm test` pour vérifier la parité.

**Ajouter un module** : créer `app/Modules/<Nom>/` avec un fichier `module.php` (clé, libellé, route, rôles autorisés, contrôleur) et un dossier `views/`. Le menu de l'espace membres le détecte automatiquement.

## Données personnelles

Les candidatures et les messages sont stockés en base, les CV dans `storage/cv/` (hors du web). Pour une demande d'effacement, supprimer l'entrée depuis l'admin, supprimer le CV correspondant, puis vérifier le journal. Les adresses IP ne sont jamais conservées en clair. La durée de conservation des candidatures traitées reste à fixer par le bureau.

