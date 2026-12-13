#!/usr/bin/env bash
# Envoie dist/ sur l'hébergement en SFTP (utilisé par .github/workflows/deploy.yml).
# Variables : FTP_SERVER, FTP_USERNAME, FTP_PASSWORD, REMOTE_DIR (www ou www/test).
# Ne supprime rien et n'envoie jamais .env ni storage/ : le serveur garde les siens.
set -euo pipefail

: "${FTP_SERVER:?}" "${FTP_USERNAME:?}" "${FTP_PASSWORD:?}" "${REMOTE_DIR:?}"
case "$REMOTE_DIR" in
  www | www/test) ;;
  *) echo "Dossier distant inattendu : $REMOTE_DIR" >&2; exit 1 ;;
esac

root="$(cd "$(dirname "$0")/.." && pwd)"
[ -f "$root/dist/RELEASE.json" ] || { echo "dist/ absent : lancez « npm run release »." >&2; exit 1; }

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

# Le mot de passe reste dans l'environnement : il n'est écrit dans aucun fichier.
printf '#!/bin/sh\nprintf "%%s\\n" "$FTP_PASSWORD"\n' > "$tmp/askpass"
chmod 700 "$tmp/askpass"

# Points d'entrée (.htaccess) en dernier, une fois le code en place.
{
  echo "cd $REMOTE_DIR"
  [ -f "$root/dist/.htpasswd" ] && echo "put .htpasswd"
  echo "put -r app"
  echo "put -r database"
  echo "put -r public"
  echo "put RELEASE.json"
  echo "put .htaccess"
} > "$tmp/batch"

# Clé publique du serveur connue à l'avance si SFTP_HOST_KEY est fournie, sinon acceptée à la connexion.
options=(-o BatchMode=no -o NumberOfPasswordPrompts=1 -o UserKnownHostsFile="$tmp/known_hosts")
if [ -n "${SFTP_HOST_KEY:-}" ]; then
  printf '%s %s\n' "$FTP_SERVER" "$SFTP_HOST_KEY" > "$tmp/known_hosts"
  options+=(-o StrictHostKeyChecking=yes)
else
  options+=(-o StrictHostKeyChecking=accept-new)
fi

cd "$root/dist"
SSH_ASKPASS="$tmp/askpass" SSH_ASKPASS_REQUIRE=force \
  sftp -q "${options[@]}" -b "$tmp/batch" "$FTP_USERNAME@$FTP_SERVER"
echo "dist/ envoyé vers $REMOTE_DIR"
