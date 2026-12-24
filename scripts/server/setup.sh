#!/usr/bin/env bash
# First-time setup of empireone.pk on the server, next to the other sites. scripts/deploy.sh runs it by itself the first
# time. Run as root. Safe to run again: existing settings are kept.
#
# 1. Checks the tools (Node.js, PM2, MongoDB shell, nginx).
# 2. Database 'empireone_pk' on this server's MongoDB, with its own login (password in /root/.mongodb-empireone-pk).
# 3. Settings in server/.env: database, admin password, a free port.
# 4. Builds and starts the site as PM2 app 'empireone-pk' on 127.0.0.1, also after a server restart.
# 5. nginx for empireone.pk on port 443, behind Cloudflare (SSL/TLS mode "Full").
set -euo pipefail

main() {

APP=empireone-pk # 'empireone' belongs to another site on this server
ID=empireone_pk  # database, its login, and the nginx limits
DOMAIN=empireone.pk
APP_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
ENV_FILE="$APP_DIR/server/.env"
CREDS=/root/.mongodb-$APP

say()  { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }
warn() { printf '\n\033[1;33m!!  %s\033[0m\n' "$*"; }
die()  { printf '\n\033[1;31mXX  %s\033[0m\n' "$*"; exit 1; }

[ "$(id -u)" = 0 ] || die "Please run this as root."
cd "$APP_DIR"

say "1/5 Tools"
node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)' 2>/dev/null ||
  die "Node.js 22.13 or newer is required (found $(node -v 2>/dev/null || echo none))."
for tool in pm2 mongosh openssl curl; do command -v "$tool" >/dev/null 2>&1 || die "$tool is missing."; done
if [ -x /www/server/nginx/sbin/nginx ]; then
  NGINX=/www/server/nginx/sbin/nginx; CONF_DIR=/www/server/panel/vhost/nginx
else
  NGINX=$(command -v nginx) || die "nginx is not installed."
  CONF_DIR=/etc/nginx/conf.d
fi
echo "OK   Node.js $(node -v), PM2 $(pm2 -v)"

say "2/5 Database '$ID'"
# The admin login of this server's MongoDB, saved for root when MongoDB was installed.
ADMIN_FILE=${MONGO_ADMIN_FILE:-$(grep -ls '^ADMIN_PW=' /root/.mongodb-* 2>/dev/null | head -1 || true)}
[ -n "$ADMIN_FILE" ] || die "No MongoDB admin login found in /root/.mongodb-*."
ADMIN_PW=$(. "$ADMIN_FILE" && printf '%s' "$ADMIN_PW")
ADMIN_URI="mongodb://admin:$ADMIN_PW@127.0.0.1:27017/?authSource=admin&directConnection=true"
ping_db() { mongosh --quiet "$1" --eval 'db.runCommand({ ping: 1 }).ok' 2>/dev/null | grep -q 1; }
ping_db "$ADMIN_URI" || die "Can't log in to MongoDB with $ADMIN_FILE. Is it running? (systemctl status mongod)"
[ -s "$CREDS" ] || (umask 077; printf 'APP_PW=%s\n' "$(openssl rand -hex 24)" > "$CREDS")
APP_PW=$(. "$CREDS" && printf '%s' "$APP_PW")
APP_PW="$APP_PW" ID="$ID" mongosh --quiet "$ADMIN_URI" --eval '
  const { ID, APP_PW } = process.env;
  const d = db.getSiblingDB(ID);
  const roles = [{ role: "readWrite", db: ID }];
  if (d.getUser(ID)) d.updateUser(ID, { pwd: APP_PW, roles });
  else d.createUser({ user: ID, pwd: APP_PW, roles });' >/dev/null
DB_URI="mongodb://$ID:$APP_PW@127.0.0.1:27017/$ID?authSource=$ID&directConnection=true"
ping_db "$DB_URI" || die "The new database login does not work."
echo "OK   login '$ID' can use only the database '$ID'"

say "3/5 Settings (server/.env)"
touch "$ENV_FILE"
chmod 600 "$ENV_FILE"
default() { # default NAME value: fills a setting only when it is missing or empty
  if ! grep -q "^$1=." "$ENV_FILE"; then
    sed -i "/^$1=/d" "$ENV_FILE"
    printf '%s=%s\n' "$1" "$2" >> "$ENV_FILE"
  fi
}
[ -z "$(tail -c1 "$ENV_FILE")" ] || echo >> "$ENV_FILE"
default MONGODB_URI "$DB_URI"
default ADMIN_TOKEN "$(openssl rand -hex 32)"
default TRUST_PROXY 1
if ! grep -q '^PORT=[0-9]' "$ENV_FILE"; then
  free=""
  for candidate in $(seq 4860 10 4990); do
    if [ -z "$(ss -ltnH "sport = :$candidate")" ]; then free=$candidate; break; fi
  done
  [ -n "$free" ] || die "No free port between 4860 and 4990."
  default PORT "$free"
fi
PORT=$(grep -m1 '^PORT=' "$ENV_FILE" | grep -o '[0-9]\+')
if [ -n "$(ss -ltnH "sport = :$PORT")" ] && ! pm2 describe "$APP" >/dev/null 2>&1; then die "Port $PORT is used by another program."; fi
echo "OK   port $PORT"

say "4/5 Building and starting"
IN_SETUP=1 bash scripts/deploy.sh
pm2 startup systemd -u root --hp /root >/dev/null 2>&1 || warn "Could not turn on start-on-boot (run: pm2 startup)."

say "5/5 nginx for $DOMAIN"
# Another web server may own port 80 on this machine. Cloudflare then reaches nginx on 443 only.
LISTEN="listen 443 ssl;"
if [ -z "$(ss -ltnpH 'sport = :80' | grep -v '"nginx"' || true)" ]; then LISTEN="listen 80; listen 443 ssl;"; fi
CERT_DIR=/etc/ssl/$APP # for the Cloudflare -> server connection; visitors see Cloudflare's certificate
if [ ! -s "$CERT_DIR/fullchain.pem" ]; then
  mkdir -p "$CERT_DIR"
  (umask 077; openssl req -x509 -nodes -newkey rsa:2048 -days 3650 -subj "/CN=$DOMAIN" \
    -addext "subjectAltName=DNS:$DOMAIN,DNS:www.$DOMAIN" \
    -keyout "$CERT_DIR/privkey.pem" -out "$CERT_DIR/fullchain.pem" 2>/dev/null)
fi
# Visitors' real addresses: Cloudflare's header is trusted only when the request comes from Cloudflare.
REAL_IP=""
for range in $(curl -fsS -m 10 https://www.cloudflare.com/ips-v4; echo; curl -fsS -m 10 https://www.cloudflare.com/ips-v6); do
  REAL_IP="$REAL_IP    set_real_ip_from $range;
"
done
[ -n "$REAL_IP" ] || warn "Could not get Cloudflare's address list. Run this script again later."

PROXY="proxy_pass http://127.0.0.1:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Forwarded-For \$remote_addr;
        proxy_set_header X-Forwarded-Proto \$scheme;"

CONF="$CONF_DIR/$DOMAIN.conf"
OLD_CONF=$(mktemp)
if [ -f "$CONF" ]; then cp "$CONF" "$OLD_CONF"; fi
cat > "$CONF" <<EOF
# $DOMAIN -> 127.0.0.1:$PORT (written by scripts/server/setup.sh)
limit_req_zone \$binary_remote_addr zone=${ID}_req:10m rate=15r/s;

server {
    $LISTEN
    server_name www.$DOMAIN;
    ssl_certificate     $CERT_DIR/fullchain.pem;
    ssl_certificate_key $CERT_DIR/privkey.pem;
    return 301 https://$DOMAIN\$request_uri;
}

server {
    $LISTEN
    server_name $DOMAIN;
    ssl_certificate     $CERT_DIR/fullchain.pem;
    ssl_certificate_key $CERT_DIR/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    server_tokens off;

$REAL_IP    real_ip_header CF-Connecting-IP;

    client_max_body_size 6m; # resumes are up to 5 MB
    limit_req_status 429;

    location ~ ^/(assets|img|share)/ {
        $PROXY
    }

    location / {
        limit_req zone=${ID}_req burst=120 nodelay;
        $PROXY
    }
}
EOF
if ! "$NGINX" -t; then
  if [ -s "$OLD_CONF" ]; then cp "$OLD_CONF" "$CONF"; else rm -f "$CONF"; fi
  die "nginx refused the new site, so the change was undone. The other sites are not affected."
fi
rm -f "$OLD_CONF"
"$NGINX" -s reload

# The reload finishes in the background: until then the old settings answer.
code=""
for i in $(seq 1 15); do
  code=$(curl -sk -o /dev/null -m 5 -w '%{http_code}' --resolve "$DOMAIN:443:127.0.0.1" "https://$DOMAIN/api/health" || true)
  if [ "$code" = 200 ]; then break; fi
  sleep 1
done
if [ "$code" != 200 ]; then
  rm -f "$CONF" # so the next deploy runs this setup again
  "$NGINX" -s reload
  die "$DOMAIN answered $code through nginx, so its nginx file was removed again. See: pm2 logs $APP"
fi

say "Done: $DOMAIN runs on this server"
echo "Cloudflare:  A record @ and CNAME www to this server, both with the orange cloud. SSL/TLS mode \"Full\"."
echo "Inbox:       https://$DOMAIN/admin  (password: ADMIN_TOKEN in $ENV_FILE)"
echo "Updates:     bash $APP_DIR/scripts/deploy.sh"
}

main "$@"
