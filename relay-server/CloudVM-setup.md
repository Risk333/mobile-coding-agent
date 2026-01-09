Good catch. Those steps **must** be documented. They are the **base server bootstrap**, while the earlier `server_setup.md` covered **DNS + Nginx + TLS**.

Below is a **clean, professional merge** that turns everything into **one complete, correct `server_setup.md`**, ordered from **zero → production**.
Nothing is duplicated, nothing skipped.

You can **replace your existing doc** with this.

---

# Relay Server Setup Guide

**Service:** Public WebSocket Relay
**Domain:** `relay.astralrtc.com`
**OS:** Ubuntu 22.04 LTS
**Audience:** Developers & operators
**Goal:** Secure, production-ready WSS relay for Laptop ↔ Mobile agents

---

## Architecture Overview

* Relay server is **stateless**
* Payloads are **end-to-end encrypted**
* Relay blindly forwards binary frames
* TLS is terminated at Nginx
* Node.js runs only on `localhost`
* Mobile clients connect via **WSS**

---

## Phase 1 — Droplet Bootstrap (Base Server Setup)

### 1. Droplet creation

* Status must be **Active**
* Copy the **public IPv4 address**
* Region: Bangalore (recommended for India latency)

---

### 2. SSH into the droplet

From **PowerShell** on your laptop:

```powershell
ssh root@<DROPLET_IP>
```

* No password prompt
* Accept fingerprint if asked

Expected shell:

```
root@relay-blr-01:~#
```

---

### 3. System update

```bash
apt update && apt upgrade -y
```

Wait for completion before continuing.

---

### 4. Create non-root user (mandatory)

```bash
adduser ravi
usermod -aG sudo ravi
```

Log out:

```bash
exit
```

Log back in:

```powershell
ssh ravi@<DROPLET_IP>
```

---

### 5. Harden SSH (security critical)

Edit SSH config:

```bash
sudo nano /etc/ssh/sshd_config
```

Ensure:

```
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
```

Restart SSH:

```bash
sudo systemctl restart ssh
```

From now on, **only SSH keys** work.

---

## Phase 2 — Runtime Installation

### 6. Install Node.js (LTS)

```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs
```

Verify:

```bash
node -v
npm -v
```

---

### 7. Deploy relay server

```bash
mkdir -p ~/relay
cd ~/relay
```

From your laptop:

```powershell
scp index.js package.json ravi@<DROPLET_IP>:~/relay/
```

Install dependencies:

```bash
npm install
```

Test run:

```bash
node index.js
```

Expected:

```
Relay Server started on port 8080
```

Stop with `Ctrl+C`.

---

### 8. Install PM2 (process manager)

```bash
sudo npm install -g pm2
pm2 start index.js --name relay
pm2 startup
pm2 save
```

Relay now:

* Survives crashes
* Restarts on reboot

---

### 9. Install Nginx + firewall

```bash
sudo apt install -y nginx
```

Firewall:

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

At this stage:

* Node runs on `localhost:8080`
* Nginx is installed
* Server is secure
* No TLS yet

---

## Phase 3 — Domain & TLS (Production Exposure)

### 10. DNS configuration (GoDaddy)

Create subdomain:

| Field     | Value          |
| --------- | -------------- |
| Type      | A              |
| Host      | relay          |
| Points to | `<DROPLET_IP>` |
| TTL       | 600            |

Result:

```
relay.astralrtc.com
```

Verify from laptop:

```powershell
ping relay.astralrtc.com
```

IPv4 or IPv6 resolution is acceptable.

---

### 11. Nginx WebSocket configuration

```bash
sudo nano /etc/nginx/sites-available/relay
```

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name relay.astralrtc.com;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;

        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;

        proxy_read_timeout 3600s;
        proxy_send_timeout 3600s;
    }
}
```

Enable:

```bash
sudo ln -s /etc/nginx/sites-available/relay /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

---

### 12. TLS with Let’s Encrypt

Install Certbot:

```bash
sudo apt install -y certbot python3-certbot-nginx
```

Issue certificate:

```bash
sudo certbot --nginx -d relay.astralrtc.com
```

Choose:

* Redirect HTTP → HTTPS: **Yes**

Verify renewal:

```bash
sudo certbot renew --dry-run
```

---

## Phase 4 — Verification

### 13. Verify from laptop

Install test tool:

```powershell
npm install -g wscat
```

Test:

```powershell
wscat -c wss://relay.astralrtc.com/test
```

Expected:

```
connected
```

Open two terminals, connect to same path, verify relay behavior.

---

## Phase 5 — Client Configuration

### Laptop agent (production)

```python
RELAY_URL = "wss://relay.astralrtc.com"
```

### Mobile client (Expo / React Native)

```js
new WebSocket("wss://relay.astralrtc.com/<session-id>");
```

Notes:

* Do not use IP
* Do not use port 8080
* Do not use `ws://` on mobile

---

## Final State

You now have:

* Hardened Ubuntu server
* Stateless Node.js relay
* PM2 supervision
* Nginx reverse proxy
* TLS (WSS)
* IPv4 + IPv6 support
* Mobile-network compatibility

---

## Operational Rules

* Port `8080` must remain private
* Only `22`, `80`, `443` exposed
* No auth logic in relay
* Security enforced via session IDs + encryption
