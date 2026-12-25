# Deploying WedInvitation to a server

This guide deploys the app to an **Ubuntu 24.04** server or VM: Node.js 24, PostgreSQL 16 and nginx with HTTPS, with the app running as a service that starts on boot. The server downloads the code itself from GitHub (`https://github.com/ompdurgam/WedInvitation`, branch `master`).

It was tested on a local VM at `192.168.0.155` (2 cores, 4 GB memory). Replace that address with your server's IP address or domain wherever it appears.

**You need:**

- An Ubuntu 24.04 server with about 2 GB of free disk space and at least 2 GB of memory (the build needs it).
- A user on the server who can run `sudo`.
- `ssh` on your computer, to log in to the server.
- Your changes committed and pushed to GitHub: the server deploys what's on GitHub, not what's on your computer.

There are two ways to deploy: the [quick way](#quick-deploy), which runs one script, or [step by step](#step-by-step-deploy) if you want to see and control each part. Both end in the same place.

---

## Quick deploy

### 1. Log in to the server

```bash
ssh wi@192.168.0.155
```

### 2. Download the deploy script from GitHub

```bash
curl -fsSL https://raw.githubusercontent.com/ompdurgam/WedInvitation/master/scripts/deploy-ubuntu.sh -o /tmp/deploy-ubuntu.sh
```

### 3. Run it

```bash
sudo bash /tmp/deploy-ubuntu.sh 192.168.0.155
```

To deploy a branch other than `master`, add its name: `sudo bash /tmp/deploy-ubuntu.sh 192.168.0.155 my-branch`.

The first deploy takes about 5 minutes. It prints the commit it's deploying (for example `deploying efecba2 Merge branch …`) and ends with `https://192.168.0.155/ -> HTTP 200`. Then [create the admin account](#create-the-admin-account).

---

## Step by step deploy

Run these on the server, after logging in with `ssh wi@192.168.0.155`.

### 1. Install system packages

```bash
sudo apt-get update
sudo apt-get install -y curl ca-certificates git nginx postgresql openssl
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo bash -
sudo apt-get install -y nodejs
node -v        # v24.x
```

### 2. Create the app user and get the code from GitHub

The app runs as its own user, `wedinv`, which can't log in.

```bash
sudo useradd --system --home-dir /opt/wedinvitation --shell /usr/sbin/nologin wedinv
sudo mkdir -p /opt/wedinvitation
sudo chown wedinv:wedinv /opt/wedinvitation
sudo -u wedinv git clone --depth 1 --branch master https://github.com/ompdurgam/WedInvitation.git /opt/wedinvitation
echo ".npm/" | sudo -u wedinv tee -a /opt/wedinvitation/.git/info/exclude
```

The last line keeps npm's download cache, which lives in this folder, out of git.

### 3. Create the database

Make a strong password (keep it for the next step), then create the database user and database:

```bash
DBPASS="$(openssl rand -base64 24 | tr -dc 'A-Za-z0-9' | head -c 28)"
sudo -u postgres psql -c "CREATE ROLE wedinvitation LOGIN PASSWORD '$DBPASS';"
sudo -u postgres createdb -O wedinvitation wedinvitation
```

### 4. Write the settings file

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
```

| Setting | What it is |
| --- | --- |
| `DATABASE_URL` | How the app reaches PostgreSQL |
| `NEXT_PUBLIC_SITE_URL` | The address people use. Used in links and sharing. Change it and rebuild (step 5) if the address changes. |
| `TRUSTED_PROXY_HOPS` | `1` because nginx sits in front of the app. Used to find each visitor's real IP address for sign-in limits. |
| `RAZORPAY_*` | Payment keys. Leave empty until you take payments (see [Payments](#payments)). |

### 5. Install, set up the database tables and build

```bash
cd /opt/wedinvitation
sudo -u wedinv HOME=/opt/wedinvitation npm ci --no-audit --no-fund
sudo -u wedinv HOME=/opt/wedinvitation npm run db:migrate
sudo -u wedinv HOME=/opt/wedinvitation npm run build
```

`db:migrate` should end with `migrations applied successfully!` and the build with `Compiled successfully`.

### 6. Run the app as a service

```bash
sudo tee /etc/systemd/system/wedinvitation.service > /dev/null <<'EOF'
[Unit]
Description=WedInvitation (Next.js)
After=network.target postgresql.service
Requires=postgresql.service

[Service]
User=wedinv
WorkingDirectory=/opt/wedinvitation
EnvironmentFile=/opt/wedinvitation/.env.local
Environment=NEXT_TELEMETRY_DISABLED=1
ExecStart=/usr/bin/node /opt/wedinvitation/node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3000
Restart=always
RestartSec=3
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=full
ProtectHome=true

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload
sudo systemctl enable --now wedinvitation
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/    # 200
```

The app only listens on `127.0.0.1`, so the only way in from outside is through nginx.

### 7. Put nginx with HTTPS in front

HTTPS is required, not optional: the app's sign-in cookie only works over HTTPS. This makes a self-signed certificate, which is fine on a local network (browsers warn once). For a real domain, see [Real domain and certificate](#real-domain-and-certificate).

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
server {
  listen 80 default_server;
  listen [::]:80 default_server;
  return 301 https://$host$request_uri;
}
server {
  listen 443 ssl http2 default_server;
  listen [::]:443 ssl http2 default_server;
  ssl_certificate     /etc/ssl/wedinvitation/cert.pem;
  ssl_certificate_key /etc/ssl/wedinvitation/key.pem;
  client_max_body_size 12m;   # photos are uploaded inside the page content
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
EOF
sudo ln -sf /etc/nginx/sites-available/wedinvitation /etc/nginx/sites-enabled/wedinvitation
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

Ubuntu 24.04 ships nginx 1.24, which needs `listen 443 ssl http2`. On nginx 1.25.1 or newer you can write `http2 on;` instead.

### 8. Firewall

If the firewall is on (`sudo ufw status` says `active`), allow SSH and web traffic:

```bash
sudo ufw allow OpenSSH
sudo ufw allow "Nginx Full"
```

Don't turn the firewall on without allowing `OpenSSH` first, or you'll lock yourself out of SSH.

---

## Create the admin account

```bash
cd /opt/wedinvitation
sudo -u wedinv HOME=/opt/wedinvitation npm run admin:create -- --username admin --name "Your Name"
```

It prints a password **once**. Then:

1. Open `https://192.168.0.155/admin/login`. With the self-signed certificate the browser warns first: choose **Advanced → Proceed**.
2. Sign in with `admin` and that password.
3. You're asked to set your own password straight away.

To get a new password for an admin later, run the same command with `--reset`.

---

## Payments

The app works without payment keys, but couples can't pay to publish. To take payments:

1. Add your Razorpay keys to `/opt/wedinvitation/.env.local`:
   ```bash
   sudo nano /opt/wedinvitation/.env.local
   ```
2. Restart the app:
   ```bash
   sudo systemctl restart wedinvitation
   ```

Razorpay webhooks need a public HTTPS address, so they won't reach a VM that's only on your local network.

---

## Deploying a new version

1. On your computer, commit and push to `master` on GitHub:
   ```bash
   git push origin master
   ```
2. On the server, download the latest script and run it:
   ```bash
   ssh wi@192.168.0.155
   curl -fsSL https://raw.githubusercontent.com/ompdurgam/WedInvitation/master/scripts/deploy-ubuntu.sh -o /tmp/deploy-ubuntu.sh
   sudo bash /tmp/deploy-ubuntu.sh 192.168.0.155
   ```

The script takes the server's copy to exactly what's on GitHub: files you changed are updated and files you deleted are removed. It keeps the database, `.env.local` and the certificate, then reinstalls packages, applies new database changes, rebuilds and restarts. The site can show errors for the few minutes it takes to rebuild, so deploy at a quiet time.

If you did the step by step deploy, update by hand with:

```bash
cd /opt/wedinvitation
sudo -u wedinv git pull --ff-only
sudo -u wedinv HOME=/opt/wedinvitation npm ci --no-audit --no-fund
sudo -u wedinv HOME=/opt/wedinvitation npm run db:migrate
sudo -u wedinv HOME=/opt/wedinvitation npm run build
sudo systemctl restart wedinvitation
```

To see which version the server is running: `sudo -u wedinv git -C /opt/wedinvitation log -1 --oneline`.

---

## Everyday commands

| To | Run |
| --- | --- |
| See if it's running | `systemctl status wedinvitation` |
| Restart the app | `sudo systemctl restart wedinvitation` |
| Follow the app's log | `journalctl -u wedinvitation -f` |
| Check nginx | `sudo nginx -t` then `sudo systemctl reload nginx` |
| Open the database | `sudo -u postgres psql wedinvitation` |
| Back up the database | `sudo -u postgres pg_dump wedinvitation \| gzip > wedinvitation-$(date +%F).sql.gz` |
| Restore a backup | `gunzip -c backup.sql.gz \| sudo -u postgres psql wedinvitation` |

Back up regularly: couples' photos are stored in the database.

---

## Real domain and certificate

For a public server with a domain (for example `wedinvitation.in`) pointing at it:

1. Use the domain instead of the IP address: `NEXT_PUBLIC_SITE_URL=https://wedinvitation.in` in `.env.local`, then rebuild (step 5) and restart.
2. Replace the self-signed certificate with a free Let's Encrypt one:
   ```bash
   sudo apt-get install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d wedinvitation.in -d www.wedinvitation.in
   ```

The app sends a strict HTTPS header (HSTS), so once a browser has visited over HTTPS it won't allow plain HTTP for that address again.

---

## Troubleshooting

| Problem | What to check |
| --- | --- |
| `502 Bad Gateway` | The app isn't running: `journalctl -u wedinvitation -n 50` |
| Sign-in does nothing, or you're sent back to the sign-in page | You're on `http://` or a different address. Use `https://` and the address in `NEXT_PUBLIC_SITE_URL`. |
| The build stops with "out of memory" | The server needs at least 2 GB of memory, or add swap: `sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile` |
| `nginx: unknown directive "http2"` | Your nginx is older than 1.25.1. Use `listen 443 ssl http2` as shown in step 7. |
| Photos fail to upload | Keep `client_max_body_size 12m` in the nginx config |
| `fatal: couldn't find remote ref` | The branch name is wrong, or it isn't pushed to GitHub yet |
| The server still shows the old version | You haven't pushed to GitHub. Check what it deployed: `sudo -u wedinv git -C /opt/wedinvitation log -1 --oneline` |
| `DATABASE_URL is not set` when running a command | Run it from `/opt/wedinvitation` as the `wedinv` user, as shown above |
