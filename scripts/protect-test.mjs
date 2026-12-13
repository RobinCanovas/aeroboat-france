// Protège le site de test par mot de passe : ajoute une authentification Basic à dist/.htaccess
// et écrit dist/.htpasswd. Les identifiants viennent de l'environnement, jamais du dépôt.
//   TEST_AUTH_USER, TEST_AUTH_PASSWORD : accès demandé par le navigateur
//   TEST_HTPASSWD_PATH : chemin absolu du .htpasswd sur le serveur (ex. /home/compte/www/test/.htpasswd)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { ROOT, log, die } from './lib/common.mjs';

const MARKER = '# Site de test : accès protégé (bloc ajouté au déploiement).';

export function protect(dist, { user, password, htpasswdPath }) {
  if (!user || !password) throw new Error('TEST_AUTH_USER et TEST_AUTH_PASSWORD sont obligatoires.');
  if (/[:\r\n]/.test(user)) throw new Error('TEST_AUTH_USER ne doit contenir ni « : » ni retour à la ligne.');
  if (!htpasswdPath || !htpasswdPath.startsWith('/') || /["\r\n]/.test(htpasswdPath)) {
    throw new Error('TEST_HTPASSWD_PATH doit être un chemin absolu du serveur.');
  }
  const htaccess = path.join(dist, '.htaccess');
  const current = fs.readFileSync(htaccess, 'utf8');
  if (current.includes(MARKER)) throw new Error('dist/.htaccess est déjà protégé : relancez « npm run release ».');

  // Format {SHA} d'Apache : suffisant pour un site de test, le fichier n'est jamais servi.
  const hash = crypto.createHash('sha1').update(password, 'utf8').digest('base64');
  fs.writeFileSync(path.join(dist, '.htpasswd'), `${user}:{SHA}${hash}\n`);

  const block = [MARKER, 'AuthType Basic', 'AuthName "Site de test"', `AuthUserFile "${htpasswdPath}"`, 'Require valid-user', ''];
  fs.writeFileSync(htaccess, `${block.join('\n')}\n${current}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    protect(path.join(ROOT, 'dist'), {
      user: process.env.TEST_AUTH_USER,
      password: process.env.TEST_AUTH_PASSWORD,
      htpasswdPath: process.env.TEST_HTPASSWD_PATH,
    });
  } catch (e) {
    die(e.message);
  }
  log.ok('dist/ protégé par mot de passe (site de test).');
}
