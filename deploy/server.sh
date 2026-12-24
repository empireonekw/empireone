#!/usr/bin/env bash
# Runs on the server, started by deploy.sh. Leaves other sites, databases and Node versions alone.
set -euo pipefail
cd /opt/empireone/app
settings=/opt/empireone/.env
[[ $EUID -eq 0 ]] || { echo "Please connect as root."; exit 1; }

if ! docker compose version >/dev/null 2>&1; then
  if command -v docker >/dev/null; then
    echo "Docker is here but its Compose plugin is missing. Install docker-compose-plugin, then run this again."; exit 1
  fi
  echo "Installing Docker"
  curl -fsSL https://get.docker.com -o /tmp/get-docker.sh && sh /tmp/get-docker.sh && rm /tmp/get-docker.sh
fi

in_use() { ss -Hltn "sport = :$1" | grep -q .; }

if [[ ! -f $settings ]]; then
  port=5050; while in_use "$port"; do port=$((port + 1)); done
  if ! in_use 80 && ! in_use 443; then web=caddy
  elif systemctl is-active --quiet nginx; then web=nginx
  else web=manual; fi
  umask 077
  printf 'ADMIN_TOKEN=%s\nAPP_PORT=%s\nWEB=%s\n' "$(od -An -tx1 -N24 /dev/urandom | tr -d ' \n')" "$port" "$web" > "$settings"
fi
get() { sed -n "s/^$1=//p" "$settings"; }
port=$(get APP_PORT); web=$(get WEB)

# The database is set up separately (deploy/DATABASE.md). Ask for its address once and keep it on this server only.
if [[ -z $(get MONGODB_URI) ]]; then
  echo "Paste the MongoDB connection string, then press Enter. It stays hidden."
  echo "Example: mongodb://empireone:PASSWORD@127.0.0.1:27017/empireone"
  read -rs uri
  if [[ $uri != mongodb://* && $uri != mongodb+srv://* ]]; then echo "That is not a MongoDB connection string. Nothing was started."; exit 1; fi
  printf 'MONGODB_URI=%s\n' "$uri" >> "$settings"
fi

profile=(); [[ $web == caddy ]] && profile=(--profile web)
if ! docker compose --env-file "$settings" "${profile[@]}" up -d --build --wait --remove-orphans; then
  docker compose --env-file "$settings" logs --tail 15 app
  echo; echo "The site did not start. If the lines above mention MongoDB, correct MONGODB_URI in $settings and run this again."
  exit 1
fi
curl -fsS "http://127.0.0.1:$port/api/health" >/dev/null
echo; echo "The site is running on this server."

ip=$(curl -fsS4 -m 10 https://api.ipify.org || hostname -I | awk '{print $1}')
if [[ $web == nginx ]]; then
  conf=/etc/nginx/conf.d/empireone.conf
  if [[ ! -f $conf ]] && grep -rqsE 'server_name[^;]*empireone\.pk' /etc/nginx; then
    echo "Nginx already has a site for empireone.pk, so it was not changed. Point that site to http://127.0.0.1:$port"
  elif [[ ! -f $conf ]]; then
    sed "s/__APP_PORT__/$port/" deploy/nginx.conf > "$conf"
    if nginx -t; then systemctl reload nginx; else rm "$conf"; echo "Nginx refused the new site, so it was removed. Your other sites are unchanged."; exit 1; fi
  fi
  echo "After the DNS change, turn on HTTPS with: certbot --nginx -d empireone.pk -d www.empireone.pk"
elif [[ $web == manual ]]; then
  echo "Another web server or control panel uses port 80. In it, create empireone.pk as a proxy to http://127.0.0.1:$port"
fi

echo
echo "In Cloudflare, set these DNS records to \"DNS only\":"
echo "  A  empireone.pk      $ip"
echo "  A  www.empireone.pk  $ip"
echo
echo "Inbox: https://empireone.pk/admin   The password is ADMIN_TOKEN in $settings on this server."
