#!/usr/bin/env bash
# WedInvitation: deploy to an Ubuntu 24.04 server from GitHub (first time or update).
#   sudo bash deploy-ubuntu.sh <server-ip-or-domain> [branch]      (branch defaults to master)
# Safe to run again: it keeps the database, settings (.env.local) and certificate.
# Security: firewall (SSH + HTTPS only), fail2ban, automatic security updates, app and database on
# localhost only, a locked-down service, hardened nginx (TLS 1.2+, rate limit) and daily database backups.
set -euo pipefail
HOST="${1:?usage: deploy-ubuntu.sh <server-ip-or-domain> [branch]}"
BRANCH="${2:-master}"
REPO="${REPO:-https://github.com/ompdurgam/WedInvitation.git}"
APP=/opt/wedinvitation
SVC=wedinv

echo "== 1. system packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -y -q curl ca-certificates git nginx postgresql openssl ufw fail2ban unattended-upgrades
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
# PM2's state (.pm2) lives there too: keep both out of git, so `git clean` below never removes them
for d in .npm/ .pm2/; do
  grep -qx "$d" "$APP/.git/info/exclude" 2>/dev/null || echo "$d" | as_app tee -a "$APP/.git/info/exclude" >/dev/null
done
as_app git -C "$APP" fetch -q --depth 1 origin "+refs/heads/$BRANCH:refs/remotes/origin/$BRANCH"
# take exactly what's on GitHub; ignored files (.env.local, node_modules, .next) are kept.
# The branch tracks GitHub, so a plain `git pull` on the server works too.
as_app git -C "$APP" checkout -q -f -B "$BRANCH" "origin/$BRANCH"
as_app git -C "$APP" branch -q --set-upstream-to="origin/$BRANCH" "$BRANCH"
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

echo "== 5. run the app with PM2, inside a locked-down system service"
command -v pm2 >/dev/null || npm install -g pm2@latest --no-audit --no-fund
# moving from the old plain service (earlier versions of this script)
if [ -f /etc/systemd/system/wedinvitation.service ]; then
  systemctl disable --now wedinvitation >/dev/null 2>&1 || true
  rm -f /etc/systemd/system/wedinvitation.service
fi
# PM2's own boot service for the app user (pm2-wedinv), then the sandbox around it.
# (run as root, so stop the root PM2 it starts and hand PM2's state folder back to the app user)
env PATH="$PATH:/usr/bin" pm2 startup systemd -u "$SVC" --hp "$APP" >/dev/null
pm2 kill >/dev/null 2>&1 || true
install -d -o "$SVC" -g "$SVC" -m 750 "$APP/.pm2"
chown -R "$SVC:$SVC" "$APP/.pm2"
mkdir -p /etc/systemd/system/pm2-$SVC.service.d
cat > /etc/systemd/system/pm2-$SVC.service.d/hardening.conf <<UNIT
[Service]
UMask=0027
MemoryMax=1800M
# Sandbox: the app can read its code but only write its build cache (.next) and PM2's state (.pm2)
ProtectSystem=strict
ReadWritePaths=$APP/.next $APP/.pm2
ProtectHome=true
PrivateTmp=true
PrivateDevices=true
NoNewPrivileges=true
CapabilityBoundingSet=
AmbientCapabilities=
ProtectKernelTunables=true
ProtectKernelModules=true
ProtectKernelLogs=true
ProtectControlGroups=true
ProtectClock=true
ProtectHostname=true
RestrictSUIDSGID=true
RestrictRealtime=true
RestrictNamespaces=true
LockPersonality=true
RestrictAddressFamilies=AF_UNIX AF_INET AF_INET6
SystemCallArchitectures=native
UNIT
systemctl daemon-reload
pm2_app() { sudo -u "$SVC" HOME="$APP" PM2_HOME="$APP/.pm2" pm2 "$@"; }
if pm2_app describe wedinvitation >/dev/null 2>&1 && systemctl is-active -q pm2-$SVC; then
  # already running under the sandboxed service: restart one copy at a time
  pm2_app reload ecosystem.config.cjs --update-env >/dev/null
else
  # first time: register the app, save the list, then let the sandboxed service own PM2
  pm2_app kill >/dev/null 2>&1 || true
  pm2_app start ecosystem.config.cjs >/dev/null
  pm2_app save >/dev/null
  pm2_app kill >/dev/null
  systemctl enable pm2-$SVC >/dev/null 2>&1
  systemctl restart pm2-$SVC
fi
pm2_app save >/dev/null
# keep PM2's logs from filling the disk
pm2_app describe pm2-logrotate >/dev/null 2>&1 || pm2_app install pm2-logrotate >/dev/null 2>&1 || true
pm2_app set pm2-logrotate:max_size 20M >/dev/null 2>&1 || true
pm2_app set pm2-logrotate:retain 14 >/dev/null 2>&1 || true
pm2_app ls

echo "== 6. HTTPS with nginx (self-signed certificate)"
mkdir -p /etc/ssl/wedinvitation
if [ ! -f /etc/ssl/wedinvitation/cert.pem ]; then
  case "$HOST" in *[!0-9.]*) SAN="DNS:$HOST" ;; *) SAN="IP:$HOST" ;; esac
  openssl req -x509 -newkey rsa:2048 -nodes -days 825 -subj "/CN=$HOST" -addext "subjectAltName=$SAN" \
    -keyout /etc/ssl/wedinvitation/key.pem -out /etc/ssl/wedinvitation/cert.pem 2>/dev/null
  chmod 600 /etc/ssl/wedinvitation/key.pem
fi
cat > /etc/nginx/sites-available/wedinvitation <<'NGINX'
# at most 20 requests a second per visitor (bursts of 80 allowed: a page loads many files at once)
limit_req_zone $binary_remote_addr zone=wedinv:10m rate=20r/s;

server {
  listen 80 default_server;
  listen [::]:80 default_server;
  server_tokens off;
  return 301 https://$host$request_uri;
}
server {
  # "listen ... http2" works on nginx 1.24 (Ubuntu 24.04); newer nginx prefers "http2 on;"
  listen 443 ssl http2 default_server;
  listen [::]:443 ssl http2 default_server;
  ssl_certificate     /etc/ssl/wedinvitation/cert.pem;
  ssl_certificate_key /etc/ssl/wedinvitation/key.pem;
  ssl_protocols TLSv1.2 TLSv1.3;
  ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305;
  ssl_prefer_server_ciphers off;
  ssl_session_cache shared:WEDINV:10m;
  ssl_session_timeout 1d;
  ssl_session_tickets off;
  server_tokens off;
  # slow or stalled clients are cut off instead of tying up connections
  client_header_timeout 15s;
  client_body_timeout 30s;
  send_timeout 30s;
  keepalive_timeout 30s;
  # photos are uploaded inside the page content (up to ~8 MB)
  client_max_body_size 12m;
  # never serve hidden files (.env, .git) even if one ended up in reach
  location ~ /\.(?!well-known) { deny all; }
  gzip on;
  gzip_types text/css application/javascript application/json image/svg+xml;
  location / {
    limit_req zone=wedinv burst=80 nodelay;
    limit_req_status 429;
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

echo "== 7. firewall: only SSH and web traffic in (SSH is allowed before the firewall turns on)"
ufw allow OpenSSH >/dev/null
ufw allow "Nginx Full" >/dev/null
ufw default deny incoming >/dev/null
ufw default allow outgoing >/dev/null
ufw --force enable >/dev/null
ufw status | head -1

echo "== 8. fail2ban: ban addresses that keep failing to log in over SSH or flood the site"
cat > /etc/fail2ban/jail.d/wedinvitation.conf <<'F2B'
[DEFAULT]
bantime = 1h
findtime = 10m
maxretry = 5

[sshd]
enabled = true

[nginx-limit-req]
enabled = true
port = http,https
logpath = /var/log/nginx/error.log
maxretry = 20
F2B
systemctl enable --now fail2ban >/dev/null 2>&1
systemctl restart fail2ban

echo "== 9. automatic security updates"
cat > /etc/apt/apt.conf.d/20auto-upgrades <<'APT'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT
systemctl enable --now unattended-upgrades >/dev/null 2>&1

echo "== 10. daily database backups (kept 14 days, readable by root only)"
install -d -m 700 /var/backups/wedinvitation
cat > /etc/cron.daily/wedinvitation-backup <<'BACKUP'
#!/bin/sh
set -e
umask 077
cd /tmp
f=/var/backups/wedinvitation/db-$(date +%F).sql.gz
sudo -u postgres pg_dump wedinvitation | gzip > "$f.tmp" && mv "$f.tmp" "$f"
find /var/backups/wedinvitation -name 'db-*.sql.gz' -mtime +14 -delete
BACKUP
chmod 700 /etc/cron.daily/wedinvitation-backup
/etc/cron.daily/wedinvitation-backup

echo "== 11. SSH: no root login, fewer tries per connection (password login is left as it is: see DEPLOYMENT.md)"
cat > /etc/ssh/sshd_config.d/10-wedinvitation.conf <<'SSHD'
PermitRootLogin no
MaxAuthTries 4
LoginGraceTime 30
X11Forwarding no
SSHD
# only reload if the settings are valid, so a typo can never lock you out
if sshd -t; then systemctl reload ssh; else rm -f /etc/ssh/sshd_config.d/10-wedinvitation.conf; echo "SSH settings invalid, left unchanged"; fi

echo "== done"
# wait for the app to answer (nginx says 502 until it has started)
for i in $(seq 1 60); do [ "$(curl -sk -o /dev/null -w "%{http_code}" https://127.0.0.1/)" = 200 ] && break; sleep 1; done
curl -sk -o /dev/null -w "https://$HOST/ -> HTTP %{http_code}\n" https://127.0.0.1/
