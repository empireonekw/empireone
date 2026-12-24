#!/usr/bin/env bash
# Puts the latest code from GitHub live. Run on the server:
#   bash /www/wwwroot/empireone.pk/scripts/deploy.sh
# or from your computer:  npm run deploy
#
# The first run sets everything up (scripts/server/setup.sh). After that: pull, install, build next to the live site,
# swap the finished build in, restart, check. A version that does not come up is rolled back by itself.
set -euo pipefail

main() {
cd "$(dirname "$0")/.."

APP=empireone-pk
DOMAIN=empireone.pk
ENV_FILE=server/.env

if [ -z "${IN_SETUP:-}" ] && [ ! -f "/etc/nginx/conf.d/$DOMAIN.conf" ] && [ ! -f "/www/server/panel/vhost/nginx/$DOMAIN.conf" ]; then
  echo "==> First run: setting up the site"
  exec bash scripts/server/setup.sh
fi
[ -f "$ENV_FILE" ] || { echo "!! $ENV_FILE is missing. Run: bash scripts/server/setup.sh"; exit 1; }
PORT=$(grep -m1 '^PORT=' "$ENV_FILE" | grep -o '[0-9]\+')
PREV=$(git rev-parse HEAD)
export MONGOMS_DISABLE_POSTINSTALL=1 # that package is only for development: no MongoDB download on the server

echo "==> Pulling latest code"
git pull --ff-only

echo "==> Installing packages"
npm ci --no-audit --no-fund

echo "==> Building (the live site keeps running meanwhile)"
# Built in a separate copy of the code, which finds the packages in the folder above it.
rm -rf .build
mkdir .build
git archive HEAD | tar -xf - -C .build
if ! (cd .build && npm run build) || [ ! -s .build/client/dist/index.html ] || [ ! -s .build/client/dist/admin.html ]; then
  rm -rf .build
  echo "!! The build failed. The live site still runs the old version."
  exit 1
fi

echo "==> Swapping in the new build"
rm -rf client/dist-old
if [ -d client/dist ]; then mv -T client/dist client/dist-old; fi
mv -T .build/client/dist client/dist
rm -rf .build

# "npm run deploy" passes the admin password from your computer's .env.local in this file.
if [ -n "${ADMIN_TOKEN_FILE:-}" ] && [ -s "$ADMIN_TOKEN_FILE" ]; then
  tmp=$(mktemp)
  { grep -v '^ADMIN_TOKEN=' "$ENV_FILE" || true; printf "ADMIN_TOKEN='%s'\n" "$(cat "$ADMIN_TOKEN_FILE")"; } > "$tmp"
  cat "$tmp" > "$ENV_FILE"
  rm -f "$tmp"
  echo "==> Admin password updated from .env.local"
fi

start() {
  if pm2 describe "$APP" >/dev/null 2>&1; then pm2 restart "$APP" --update-env >/dev/null; else pm2 start ecosystem.config.cjs >/dev/null; fi
}
status() { curl -s -o /dev/null -m 5 -w '%{http_code}' "http://127.0.0.1:$PORT$1" || true; }
# /api/health answers 200 only when the database is connected.
healthy() {
  local i
  for i in $(seq 1 30); do
    sleep 1
    if [ "$(status /api/health)" = 200 ] && [ "$(status /)" = 200 ]; then return 0; fi
  done
  return 1
}

echo "==> Restarting and checking"
start
if healthy; then
  pm2 save >/dev/null
  echo "OK   $APP is running version $(git rev-parse --short HEAD) on port $PORT"
  return 0
fi

echo "!! The new version did not come up:"
pm2 logs "$APP" --err --lines 20 --nostream 2>/dev/null | tail -20 || true
if [ -d client/dist-old ]; then
  echo "!! Rolling back to $(git rev-parse --short "$PREV")"
  git reset -q --hard "$PREV" # code only: server/.env is not in git and the data is in MongoDB
  npm ci --no-audit --no-fund >/dev/null
  rm -rf client/dist
  mv -T client/dist-old client/dist
  start
  if healthy; then echo "!! Rolled back. The previous version is live again."; else echo "!! The previous version does not answer either. See: pm2 logs $APP"; fi
fi
exit 1
}

main "$@"
