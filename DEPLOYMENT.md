# Deploying WedInvitation from GitHub

This guide puts WedInvitation on an **Ubuntu 24.04** server or VM, step by step, with the code coming straight from GitHub (`https://github.com/ompdurgam/WedInvitation`, branch `master`). It also locks the server down as it goes.

At the end you'll have:

- **The app** running on **PM2 in cluster mode** (one copy per CPU core, updates with no downtime), inside a locked-down service that starts on boot, reachable only through nginx.
- **HTTPS** with a modern setup: TLS 1.2 and 1.3 only, a per-visitor rate limit, and hidden files blocked.
- **PostgreSQL 16**, reachable only from the server itself.
- **A firewall** that lets in only SSH and web traffic.
- **fail2ban**, which bans addresses that keep guessing SSH passwords or flood the site.
- **Automatic security updates** and **daily database backups**.

It was tested on a local VM at `192.168.0.155` (2 cores, 4 GB memory). Replace that address with your server's IP address or domain wherever it appears.

**You need:**

- An Ubuntu 24.04 server with at least 2 GB of memory (the build needs it) and 3 GB of free disk space.
- A user on the server who can run `sudo` (here, `wi`).
- `ssh` on your computer.
- Your changes pushed to GitHub. The server deploys what's on GitHub, not what's on your computer.

Prefer one command? The [deploy script](#shortcut-the-deploy-script) does steps 2–13 in one go. It's the same steps, tested on the VM above.

---

## Step by step

### Step 1. Log in to the server

```bash
ssh wi@192.168.0.155
```

Every command below runs on the server.

### Step 2. Install the system packages

```bash
sudo apt-get update
sudo apt-get install -y curl ca-certificates git nginx postgresql openssl ufw fail2ban unattended-upgrades
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo bash -
sudo apt-get install -y nodejs
```

**Check:** `node -v` shows `v24.x`, and `psql --version` shows `16.x`.

### Step 3. Create the app user and get the code from GitHub

The app runs as its own user, `wedinv`, which can't log in. A break-in through the app can't reach your account.

```bash
sudo useradd --system --home-dir /opt/wedinvitation --shell /usr/sbin/nologin wedinv
sudo mkdir -p /opt/wedinvitation
sudo chown wedinv:wedinv /opt/wedinvitation
sudo -u wedinv git clone --depth 1 --branch master https://github.com/ompdurgam/WedInvitation.git /opt/wedinvitation
echo ".npm/" | sudo -u wedinv tee -a /opt/wedinvitation/.git/info/exclude
```

The last line keeps npm's download cache, which lives in this folder, out of git.

**Check:** `sudo -u wedinv git -C /opt/wedinvitation log -1 --oneline` shows the latest commit on GitHub.

### Step 4. Create the database

Make a long random password, then create the database user and database. PostgreSQL on Ubuntu only accepts connections from the server itself, so the database is never reachable from the network.

```bash
DBPASS="$(openssl rand -base64 24 | tr -dc 'A-Za-z0-9' | head -c 28)"
sudo -u postgres psql -c "CREATE ROLE wedinvitation LOGIN PASSWORD '$DBPASS';"
sudo -u postgres createdb -O wedinvitation wedinvitation
```

Stay in the same terminal for step 5: `$DBPASS` holds the password.

**Check:** `sudo ss -ltnp | grep 5432` shows `127.0.0.1:5432`, not `0.0.0.0`.

### Step 5. Write the settings file

```bash
sudo tee /opt/wedinvitation/.env.local > /dev/null <<EOF
NODE_ENV=production
DATABASE_URL=postgres://wedinvitation:$DBPASS@127.0.0.1:5432/wedinvitation
NEXT_PUBLIC_SITE_URL=https://192.168.0.155
TRUSTED_PROXY_HOPS=1
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
EOF
sudo chown wedinv:wedinv /opt/wedinvitation/.env.local
sudo chmod 600 /opt/wedinvitation/.env.local
unset DBPASS
```

| Setting | What it is |
| --- | --- |
| `DATABASE_URL` | How the app reaches PostgreSQL |
| `NEXT_PUBLIC_SITE_URL` | The address people use, for links and sharing. If it changes, repeat step 6 and restart. |
| `TRUSTED_PROXY_HOPS` | `1` because nginx sits in front. Used to find each visitor's real address for the sign-in limits. |
| `RAZORPAY_*` | Payment keys. Leave empty until you take payments (see [Payments](#payments)). |

This file holds the secrets. Only the app user can read it, it's never in git, and you should never copy it anywhere.

**Check:** `ls -l /opt/wedinvitation/.env.local` shows `-rw-------`.

### Step 6. Install, set up the database tables and build

```bash
cd /opt/wedinvitation
sudo -u wedinv HOME=/opt/wedinvitation npm ci --no-audit --no-fund
sudo -u wedinv HOME=/opt/wedinvitation npm run db:migrate
sudo -u wedinv HOME=/opt/wedinvitation npm run build
```

`npm ci` installs exactly the versions in `package-lock.json`, so the server runs the same packages you tested.

**Check:** `db:migrate` ends with `migrations applied successfully!` and the build with `Compiled successfully`.

### Step 7. Run the app with PM2 in cluster mode

PM2 keeps the app running, restarts it if it crashes, and runs **one copy per CPU core** (cluster mode) so it serves more visitors. It also updates the copies one at a time, so the site never goes down. Its settings are in [ecosystem.config.cjs](ecosystem.config.cjs), which came with the code from GitHub.

Install PM2 and register it to start on boot as the app user. That creates the system service `pm2-wedinv`.

```bash
sudo npm install -g pm2@latest
sudo env PATH="$PATH:/usr/bin" pm2 startup systemd -u wedinv --hp /opt/wedinvitation
sudo pm2 kill                       # stop the root PM2 that the command above starts
sudo install -d -o wedinv -g wedinv -m 750 /opt/wedinvitation/.pm2
echo ".pm2/" | sudo -u wedinv tee -a /opt/wedinvitation/.git/info/exclude
```

Lock that service down. The app, and PM2 itself, can then read the code but only write the build cache (`.next`) and PM2's own folder (`.pm2`), so even a break-in through the app couldn't change its code, read your files or touch the rest of the system:

```bash
sudo mkdir -p /etc/systemd/system/pm2-wedinv.service.d
sudo tee /etc/systemd/system/pm2-wedinv.service.d/hardening.conf > /dev/null <<'EOF'
[Service]
UMask=0027
MemoryMax=1800M
ProtectSystem=strict
ReadWritePaths=/opt/wedinvitation/.next /opt/wedinvitation/.pm2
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
EOF
sudo systemctl daemon-reload
```

PM2 commands are run as the app user. Keep a short name for them (add the line to `~/.bashrc` to keep it):

```bash
alias pm2app='sudo -u wedinv HOME=/opt/wedinvitation PM2_HOME=/opt/wedinvitation/.pm2 pm2'
```

Start the app, save PM2's list, then hand PM2 over to the locked-down service:

```bash
cd /opt/wedinvitation
pm2app start ecosystem.config.cjs
pm2app save
pm2app kill
sudo systemctl enable --now pm2-wedinv
```

Last, keep PM2's logs from filling the disk (20 MB per file, 14 files kept):

```bash
pm2app install pm2-logrotate
pm2app set pm2-logrotate:max_size 20M
pm2app set pm2-logrotate:retain 14
pm2app save
```

The app listens only on `127.0.0.1`, so nobody can reach it except through nginx.

**Check:**

- `pm2app ls` shows `wedinvitation` once per core in `cluster` mode, all `online`.
- `curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/` shows `200`.
- `systemd-analyze security pm2-wedinv | tail -1` shows an exposure level of about `3.0 OK` (0 is safest, 10 is unprotected).

### Step 8. Put nginx with HTTPS in front

HTTPS is required, not optional: the app's sign-in cookie only works over HTTPS. This makes a self-signed certificate, which is fine on a local network (browsers warn once). For a public server, also do [Real domain and certificate](#real-domain-and-certificate).

```bash
sudo mkdir -p /etc/ssl/wedinvitation
sudo openssl req -x509 -newkey rsa:2048 -nodes -days 825 \
  -subj "/CN=192.168.0.155" -addext "subjectAltName=IP:192.168.0.155" \
  -keyout /etc/ssl/wedinvitation/key.pem -out /etc/ssl/wedinvitation/cert.pem
sudo chmod 600 /etc/ssl/wedinvitation/key.pem
```

For a domain name, use `subjectAltName=DNS:your-domain` instead of `IP:...`.

```bash
sudo tee /etc/nginx/sites-available/wedinvitation > /dev/null <<'EOF'
# at most 20 requests a second per visitor (bursts of 80 allowed: a page loads many files at once)
limit_req_zone $binary_remote_addr zone=wedinv:10m rate=20r/s;

server {
  listen 80 default_server;
  listen [::]:80 default_server;
  server_tokens off;
  return 301 https://$host$request_uri;
}
server {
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
  gzip on;
  gzip_types text/css application/javascript application/json image/svg+xml;
  # never serve hidden files (.env, .git) even if one ended up in reach
  location ~ /\.(?!well-known) { deny all; }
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
EOF
sudo ln -sf /etc/nginx/sites-available/wedinvitation /etc/nginx/sites-enabled/wedinvitation
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

Ubuntu 24.04 ships nginx 1.24, which needs `listen 443 ssl http2`. On nginx 1.25.1 or newer you can write `http2 on;` instead.

The app adds its own security headers on top, such as a Content-Security-Policy, HSTS, `X-Frame-Options` and `nosniff`.

**Check:**

- `curl -sk -o /dev/null -w "%{http_code}\n" https://127.0.0.1/` shows `200`.
- `curl -sk -o /dev/null -w "%{http_code}\n" https://127.0.0.1/.env.local` shows `403`.
- `curl -skI https://127.0.0.1/ | grep -i ^server` shows `server: nginx`, with no version number.

### Step 9. Turn on the firewall

Allow SSH **first**, so you can't lock yourself out, then turn it on:

```bash
sudo ufw allow OpenSSH
sudo ufw allow "Nginx Full"
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw --force enable
```

**Check:** `sudo ufw status` shows `Status: active` with only `OpenSSH` and `Nginx Full` allowed.

### Step 10. Turn on fail2ban

This bans an address for an hour after 5 failed SSH logins in 10 minutes, or after it keeps hitting the site's rate limit.

```bash
sudo tee /etc/fail2ban/jail.d/wedinvitation.conf > /dev/null <<'EOF'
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
EOF
sudo systemctl enable --now fail2ban
sudo systemctl restart fail2ban
```

**Check:** `sudo fail2ban-client status` lists `nginx-limit-req, sshd`.

If you ever ban yourself: `sudo fail2ban-client set sshd unbanip <your-ip>`, run from the server's console.

### Step 11. Turn on automatic security updates

```bash
sudo tee /etc/apt/apt.conf.d/20auto-upgrades > /dev/null <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
EOF
sudo systemctl enable --now unattended-upgrades
```

Ubuntu now installs security fixes every day by itself.

### Step 12. Back up the database every day

Couples' photos are stored in the database, so this matters.

```bash
sudo install -d -m 700 /var/backups/wedinvitation
sudo tee /etc/cron.daily/wedinvitation-backup > /dev/null <<'EOF'
#!/bin/sh
set -e
umask 077
cd /tmp
f=/var/backups/wedinvitation/db-$(date +%F).sql.gz
sudo -u postgres pg_dump wedinvitation | gzip > "$f.tmp" && mv "$f.tmp" "$f"
find /var/backups/wedinvitation -name 'db-*.sql.gz' -mtime +14 -delete
EOF
sudo chmod 700 /etc/cron.daily/wedinvitation-backup
sudo /etc/cron.daily/wedinvitation-backup
```

Backups are kept 14 days, and only root can read them.

**Check:** `sudo ls -l /var/backups/wedinvitation` shows today's `db-YYYY-MM-DD.sql.gz`.

A backup on the same server is lost if the server's disk is. Copy the backups to another machine or to cloud storage from time to time.

### Step 13. Tighten SSH

These settings can't lock you out: they stop root logging in over SSH and cut the number of tries per connection.

```bash
sudo tee /etc/ssh/sshd_config.d/10-wedinvitation.conf > /dev/null <<'EOF'
PermitRootLogin no
MaxAuthTries 4
LoginGraceTime 30
X11Forwarding no
EOF
sudo sshd -t && sudo systemctl reload ssh
```

`sshd -t` checks the settings first, so a mistake never takes SSH down.

**Strongly recommended: log in with a key instead of a password.** A key can't be guessed. Do these in order, and keep your current SSH window open until step 3 works:

1. On your computer, make a key (skip if you have one): `ssh-keygen -t ed25519`.
2. Copy it to the server: `ssh-copy-id wi@192.168.0.155`. On Windows PowerShell, which has no `ssh-copy-id`: `type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh wi@192.168.0.155 "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"`.
3. Open a **new** terminal and check `ssh wi@192.168.0.155` logs in **without asking for the password**.
4. Only then switch off password logins:
   ```bash
   echo "PasswordAuthentication no" | sudo tee /etc/ssh/sshd_config.d/20-keys-only.conf
   sudo sshd -t && sudo systemctl reload ssh
   ```

Also give the `wi` user a strong password (`passwd`): it's still used for `sudo`.

### Step 14. Create the admin account

```bash
cd /opt/wedinvitation
sudo -u wedinv HOME=/opt/wedinvitation npm run admin:create -- --username admin --name "Your Name"
```

It prints a password **once**. Then:

1. Open `https://192.168.0.155/admin/login`. With the self-signed certificate the browser warns first: choose **Advanced → Proceed**.
2. Sign in with `admin` and that password.
3. You're asked to set your own password straight away. Use a long one: the admin can see and change everything.

To get a new password for an admin later, run the same command with `--reset`.

---

## Security checklist

Run these on the server any time to confirm it's still locked down:

| Check | Command | Expect |
| --- | --- | --- |
| Only SSH and web are open | `sudo ufw status` | `active`, `OpenSSH` and `Nginx Full` only |
| App and database not exposed | `sudo ss -ltnp \| grep -E ':3000\|:5432'` | both on `127.0.0.1` |
| fail2ban watching | `sudo fail2ban-client status` | `nginx-limit-req, sshd` |
| App running in cluster mode | `pm2app ls` | `wedinvitation` once per core, `online` |
| Service sandboxed | `systemd-analyze security pm2-wedinv \| tail -1` | about `3.0 OK` |
| Settings file private | `ls -l /opt/wedinvitation/.env.local` | `-rw-------` |
| No root SSH login | `sudo sshd -T \| grep permitrootlogin` | `permitrootlogin no` |
| Hidden files blocked | `curl -sk -o /dev/null -w "%{http_code}" https://127.0.0.1/.env.local` | `403` |
| Backups happening | `sudo ls -l /var/backups/wedinvitation` | a file from today or yesterday |

---

## Deploying a new version

1. On your computer, push your changes to `master` on GitHub: `git push origin master`.
2. On the server:
   ```bash
   cd /opt/wedinvitation
   sudo -u wedinv git pull --ff-only
   sudo -u wedinv HOME=/opt/wedinvitation npm ci --no-audit --no-fund
   sudo -u wedinv HOME=/opt/wedinvitation npm run db:migrate
   sudo -u wedinv HOME=/opt/wedinvitation npm run build
   pm2app reload wedinvitation
   ```

`pm2app reload` restarts the copies one at a time, so visitors don't see the restart: in testing, every request sent during a reload succeeded. The build itself replaces files the running copies use, so pages can still fail during the minute or two of the build. Deploy at a quiet time. The database, `.env.local` and the certificate are kept.

To see which version is running: `sudo -u wedinv git -C /opt/wedinvitation log -1 --oneline`.

---

## Shortcut: the deploy script

[scripts/deploy-ubuntu.sh](scripts/deploy-ubuntu.sh) does steps 2–13 in one go, and is safe to run again for every update. It keeps the database, settings and certificate.

```bash
ssh wi@192.168.0.155
curl -fsSL https://raw.githubusercontent.com/ompdurgam/WedInvitation/master/scripts/deploy-ubuntu.sh -o /tmp/deploy-ubuntu.sh
less /tmp/deploy-ubuntu.sh          # read what it will do before running it as root
sudo bash /tmp/deploy-ubuntu.sh 192.168.0.155
```

To deploy another branch, add its name: `sudo bash /tmp/deploy-ubuntu.sh 192.168.0.155 my-branch`. It prints the commit it deploys and ends with `https://192.168.0.155/ -> HTTP 200`. Then do the SSH key part of step 13 and step 14 yourself.

---

## Payments

The app works without payment keys, but couples can't pay to publish. To take payments, add your Razorpay keys to the settings file and restart:

```bash
sudo nano /opt/wedinvitation/.env.local
pm2app reload wedinvitation --update-env
```

Use your **live** keys only on a public server with a real certificate. Razorpay webhooks need a public HTTPS address, so they won't reach a VM that's only on your local network.

---

## Everyday commands

| To | Run |
| --- | --- |
| See if it's running | `pm2app ls` |
| Restart with no downtime | `pm2app reload wedinvitation` |
| Follow the app's log | `pm2app logs wedinvitation` |
| Live CPU and memory per copy | `pm2app monit` |
| Restart PM2 itself | `sudo systemctl restart pm2-wedinv` |
| Check nginx | `sudo nginx -t` then `sudo systemctl reload nginx` |
| See who fail2ban has banned | `sudo fail2ban-client status sshd` |
| Open the database | `sudo -u postgres psql wedinvitation` |
| Back up now | `sudo /etc/cron.daily/wedinvitation-backup` |
| Restore a backup | `gunzip -c /var/backups/wedinvitation/db-YYYY-MM-DD.sql.gz \| sudo -u postgres psql wedinvitation` |

---

## Real domain and certificate

For a public server with a domain (for example `wedinvitation.in`) pointing at it:

1. Set `NEXT_PUBLIC_SITE_URL=https://wedinvitation.in` in `.env.local`, then rebuild (step 6) and restart.
2. Replace the self-signed certificate with a free Let's Encrypt one, which renews itself:
   ```bash
   sudo apt-get install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d wedinvitation.in -d www.wedinvitation.in
   ```

The app sends a strict HTTPS header (HSTS), so once a browser has visited over HTTPS it won't allow plain HTTP for that address again.

---

## Troubleshooting

| Problem | What to check |
| --- | --- |
| `502 Bad Gateway` | The app isn't running: `pm2app ls` and `pm2app logs wedinvitation --lines 50`. If PM2 itself is down: `sudo systemctl status pm2-wedinv` |
| `EACCES: permission denied … .pm2` | PM2's folder belongs to the wrong user: `sudo chown -R wedinv:wedinv /opt/wedinvitation/.pm2` |
| A VirtualBox VM freezes (`soft lockup … stuck for 23s`) | VirtualBox runs slowly when Hyper-V is on in Windows (Docker Desktop and WSL turn it on), and heavy work like the build can freeze the VM. Reset it: the app comes back by itself after boot. To avoid it, turn Hyper-V off, or give the VM more CPU time. |
| `429 Too Many Requests` | The rate limit. Normal visitors never hit it; raise `rate` or `burst` in step 8 if a real use case does. |
| You can't SSH in after failed tries | fail2ban banned your address for an hour. Wait, or unban it from the server's console (step 10). |
| Sign-in does nothing, or you're sent back to the sign-in page | You're on `http://` or a different address. Use `https://` and the address in `NEXT_PUBLIC_SITE_URL`. |
| The build stops with "out of memory" | The server needs at least 2 GB of memory, or add swap: `sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile` |
| `nginx: unknown directive "http2"` | Your nginx is older than 1.25.1. Use `listen 443 ssl http2` as in step 8. |
| Photos fail to upload | Keep `client_max_body_size 12m` in step 8 |
| `fatal: couldn't find remote ref` | The branch name is wrong, or it isn't pushed to GitHub yet |
| The server still shows the old version | You haven't pushed to GitHub. Check what it's running: `sudo -u wedinv git -C /opt/wedinvitation log -1 --oneline` |
| `DATABASE_URL is not set` when running a command | Run it from `/opt/wedinvitation` as the `wedinv` user, as shown above |
