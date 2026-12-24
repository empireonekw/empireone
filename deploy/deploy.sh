#!/usr/bin/env bash
# Puts the site on your server, or updates it. Run from your computer:
#   ./deploy/deploy.sh root@YOUR_SERVER_IP
set -euo pipefail
target="${1:-}"
[[ "$target" == *@* ]] || { echo "Usage: ./deploy/deploy.sh root@YOUR_SERVER_IP"; exit 1; }
cd "$(dirname "$0")/.."

# One connection for every step, so ssh asks for your password once.
sock="$(mktemp -d /tmp/eo.XXXXXX)/s"
opts=(-o ControlMaster=auto -o "ControlPath=$sock" -o ControlPersist=60)
trap 'ssh "${opts[@]}" -O exit "$target" 2>/dev/null || true; rm -rf "$(dirname "$sock")"' EXIT

echo "Copying the site to $target"
ssh "${opts[@]}" "$target" 'mkdir -p /opt/empireone/app'
tar --exclude node_modules --exclude dist --exclude dist-ssr --exclude .env --exclude .data --exclude .DS_Store --no-xattrs -czf - \
  package.json package-lock.json client server Dockerfile .dockerignore compose.yml deploy |
  ssh "${opts[@]}" "$target" 'rm -rf /opt/empireone/next && mkdir /opt/empireone/next && tar -xzf - -C /opt/empireone/next && rm -rf /opt/empireone/app && mv /opt/empireone/next /opt/empireone/app'
ssh -t "${opts[@]}" "$target" 'bash /opt/empireone/app/deploy/server.sh'
