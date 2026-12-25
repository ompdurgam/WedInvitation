#!/usr/bin/env bash
# WedInvitation: deploy to an Ubuntu 24.04 server from GitHub (first time or update).
#   sudo bash deploy-ubuntu.sh <server-ip-or-domain> [branch]      (branch defaults to master)
# Safe to run again: it keeps the database, settings (.env.local) and certificate.
set -euo pipefail
HOST="${1:?usage: deploy-ubuntu.sh <server-ip-or-domain> [branch]}"
BRANCH="${2:-master}"
REPO="${REPO:-https://github.com/ompdurgam/WedInvitation.git}"
APP=/opt/wedinvitation
SVC=wedinv

echo "== 1. system packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -y -q curl ca-certificates git nginx postgresql openssl
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 24 ]; then
  curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
  apt-get install -y -q nodejs
fi
echo "node $(node -v), npm $(npm -v), $(psql --version)"

echo "== 2. app user, and the code from GitHub ($BRANCH)"
id "$SVC" >/dev/null 2>&1 || useradd --system --home-dir "$APP" --shell /usr/sbin/nologin "$SVC"
mkdir -p "$APP"
chown -R "$SVC:$SVC" "$APP"
as_app() { sudo -u "$SVC" HOME="$APP" "$@"; }
if [ ! -d "$APP/.git" ]; then
  as_app git -C "$APP" init -q
  as_app git -C "$APP" remote add origin "$REPO"
fi
as_app git -C "$APP" remote set-url origin "$REPO"
# npm's download cache lives in the app user's home (this folder): keep it out of git and across deploys
grep -qx ".npm/" "$APP/.git/info/exclude" 2>/dev/null || echo ".npm/" | as_app tee -a "$APP/.git/info/exclude" >/dev/null
as_app git -C "$APP" fetch -q --depth 1 origin "$BRANCH"
# take exactly what's on GitHub; ignored files (.env.local, node_modules, .next) are kept
as_app git -C "$APP" checkout -q -f -B "$BRANCH" FETCH_HEAD
as_app git -C "$APP" clean -fdq
echo "deploying $(as_app git -C "$APP" log -1 --format='%h %s')"

echo "== 3. database"
if [ ! -f "$APP/.env.local" ]; then
  DBPASS="$(openssl rand -base64 24 | tr -dc 'A-Za-z0-9' | head -c 28)"
  sudo -u postgres psql -v ON_ERROR_STOP=1 -q <<SQL
DO \$\$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'wedinvitation') THEN
    CREATE ROLE wedinvitation LOGIN PASSWORD '$DBPASS';
  ELSE
    ALTER ROLE wedinvitation PASSWORD '$DBPASS';
  END IF;
END \$\$;
SQL
  sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='wedinvitation'" | grep -q 1 \
    || sudo -u postgres createdb -O wedinvitation wedinvitation
  cat > "$APP/.env.local" <<ENV
# Production settings for this server. Keep private (chmod 600).
NODE_ENV=production
DATABASE_URL=postgres://wedinvitation:$DBPASS@127.0.0.1:5432/wedinvitation
NEXT_PUBLIC_SITE_URL=https://$HOST
# nginx sits in front of the app (one proxy hop)
TRUSTED_PROXY_HOPS=1
# Razorpay: add your keys to take payments, then restart the service
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
ENV
fi
chown "$SVC:$SVC" "$APP/.env.local"; chmod 600 "$APP/.env.local"

echo "== 4. install, migrate, build"
cd "$APP"
as_app npm ci --no-audit --no-fund
as_app npm run db:migrate
as_app env NEXT_TELEMETRY_DISABLED=1 npm run build

echo "== 5. service"
cat > /etc/systemd/system/wedinvitation.service <<UNIT
[Unit]
Description=WedInvitation (Next.js)
After=network.target postgresql.service
Requires=postgresql.service

[Service]
User=$SVC
WorkingDirectory=$APP
EnvironmentFile=$APP/.env.local
Environment=NEXT_TELEMETRY_DISABLED=1
# only nginx talks to the app
ExecStart=/usr/bin/node $APP/node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3000
Restart=always
RestartSec=3
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=full
ProtectHome=true

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable --now wedinvitation
systemctl restart wedinvitation

echo "== 6. HTTPS with nginx (self-signed certificate)"
mkdir -p /etc/ssl/wedinvitation
if [ ! -f /etc/ssl/wedinvitation/cert.pem ]; then
  case "$HOST" in *[!0-9.]*) SAN="DNS:$HOST" ;; *) SAN="IP:$HOST" ;; esac
  openssl req -x509 -newkey rsa:2048 -nodes -days 825 -subj "/CN=$HOST" -addext "subjectAltName=$SAN" \
    -keyout /etc/ssl/wedinvitation/key.pem -out /etc/ssl/wedinvitation/cert.pem 2>/dev/null
  chmod 600 /etc/ssl/wedinvitation/key.pem
fi
cat > /etc/nginx/sites-available/wedinvitation <<'NGINX'
server {
  listen 80 default_server;
  listen [::]:80 default_server;
  return 301 https://$host$request_uri;
}
server {
  # "listen ... http2" works on nginx 1.24 (Ubuntu 24.04); newer nginx prefers "http2 on;"
  listen 443 ssl http2 default_server;
  listen [::]:443 ssl http2 default_server;
  ssl_certificate     /etc/ssl/wedinvitation/cert.pem;
  ssl_certificate_key /etc/ssl/wedinvitation/key.pem;
  # photos are uploaded inside the page content (up to ~8 MB)
  client_max_body_size 12m;
  gzip on;
  gzip_types text/css application/javascript application/json image/svg+xml;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto https;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_read_timeout 60s;
  }
}
NGINX
ln -sf /etc/nginx/sites-available/wedinvitation /etc/nginx/sites-enabled/wedinvitation
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

echo "== 7. firewall"
if ufw status | grep -q "Status: active"; then ufw allow OpenSSH; ufw allow "Nginx Full"; fi
ufw status | head -1

echo "== done"
# wait for the app to answer (nginx says 502 until it has started)
for i in $(seq 1 60); do [ "$(curl -sk -o /dev/null -w "%{http_code}" https://127.0.0.1/)" = 200 ] && break; sleep 1; done
curl -sk -o /dev/null -w "https://$HOST/ -> HTTP %{http_code}\n" https://127.0.0.1/
