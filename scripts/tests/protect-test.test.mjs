// Tests de la protection par mot de passe du site de test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { protect } from '../protect-test.mjs';

function fakeDist() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'abf-protect-'));
  fs.writeFileSync(path.join(dir, '.htaccess'), 'Options -Indexes\n');
  return dir;
}
const creds = { user: 'membre', password: 'secret-fictif', htpasswdPath: '/home/compte/www/test/.htpasswd' };

test('protect : authentification ajoutée avant les règles existantes, mot de passe jamais en clair', () => {
  const dist = fakeDist();
  protect(dist, creds);
  const htaccess = fs.readFileSync(path.join(dist, '.htaccess'), 'utf8');
  assert.match(htaccess, /AuthUserFile "\/home\/compte\/www\/test\/\.htpasswd"\nRequire valid-user\n\nOptions -Indexes/);
  const htpasswd = fs.readFileSync(path.join(dist, '.htpasswd'), 'utf8');
  assert.match(htpasswd, /^membre:\{SHA\}[A-Za-z0-9+/]{27}=\n$/);
  assert.ok(!htaccess.includes(creds.password) && !htpasswd.includes(creds.password));
  assert.throws(() => protect(dist, creds), /déjà protégé/);
  fs.rmSync(dist, { recursive: true, force: true });
});

test('protect : valeurs manquantes ou dangereuses refusées, dist intact', () => {
  const dist = fakeDist();
  for (const bad of [{ user: '' }, { password: '' }, { user: 'a:b' }, { htpasswdPath: 'relatif' }, { htpasswdPath: '/x"\nRequire all granted' }]) {
    assert.throws(() => protect(dist, { ...creds, ...bad }), Error, JSON.stringify(bad));
  }
  assert.equal(fs.readFileSync(path.join(dist, '.htaccess'), 'utf8'), 'Options -Indexes\n');
  assert.ok(!fs.existsSync(path.join(dist, '.htpasswd')));
  fs.rmSync(dist, { recursive: true, force: true });
});
