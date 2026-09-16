# Hostinger VPS & Production Deployment Guide
**Project:** BCD Siomai - Real-Time Fleet Dispatch, Inventory, and Sales Analytics  
**Live Production URL:** [https://bcdsiomai.tech](https://bcdsiomai.tech)  
**Server IP:** `187.53.141.179`  
**Hosting Provider:** Hostinger Cloud VPS (KVM 1)  
**Operating System:** Ubuntu 22.04 LTS (x86_64)

---

## 1. Production Architecture Overview

The system runs on a high-availability dedicated Linux environment designed to eliminate the free-tier limitations (such as Render's 5 GB monthly bandwidth caps and 15-minute idle sleeping):

```
┌─────────────────────────────────────────────────────────────┐
│                       INTERNET CLIENTS                      │
│      (Desktop Admins, Mobile Vendor POS, Panelists)         │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTPS / WSS (Port 443)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│               HOSTINGER CLOUD VPS (187.53.141.179)          │
│                                                             │
│   ┌─────────────────────────────────────────────────────┐   │
│   │               NGINX REVERSE PROXY                   │   │
│   │   • Let's Encrypt SSL/TLS Certificate               │   │
│   │   • HTTP → HTTPS Auto-Redirect                      │   │
│   │   • Serves compiled React/Vite assets (/dist)       │   │
│   │   • Proxies /api/ requests to 127.0.0.1:4000        │   │
│   │   • Proxies /socket.io/ with HTTP/1.1 Upgrade       │   │
│   └──────────────┬──────────────────────┬───────────────┘   │
│                  │                      │                   │
│                  ▼                      ▼                   │
│      ┌───────────────────────┐   ┌──────────────────────┐   │
│      │     STATIC FRONTEND   │   │     PM2 DAEMON       │   │
│      │  /var/www/bcdsiomai   │   │   "siomai-backend"   │   │
│      │        /dist          │   │  Node.js + Express   │   │
│      └───────────────────────┘   │   (Port 4000, 24/7)  │   │
│                                  └──────────┬───────────┘   │
└─────────────────────────────────────────────┼───────────────┘
                                              │ Realtime Sync
                                              ▼
                               ┌──────────────────────────────┐
                               │       SUPABASE DATABASE      │
                               │  Managed PostgreSQL Cloud    │
                               │  (Users, Sales, Inventory)   │
                               └──────────────────────────────┘
```

---

## 2. Server Specifications & Access Details

* **VPS Hostname:** `srv1985188.hstgr.cloud`
* **Public IPv4:** `187.53.141.179`
* **SSH Port:** `22`
* **SSH User:** `root`
* **Web Root:** `/var/www/bcdsiomai`
* **Memory & Swap:** 4 GB RAM + 2 GB Swapfile (total 6 GB virtual memory)
* **Monthly Bandwidth:** 4,000 GB (4 TB) allowance

---

## 3. Domain & DNS Configuration

| Record Type | Host / Name | Points To / Value | TTL |
| :--- | :--- | :--- | :--- |
| **A** | `@` | `187.53.141.179` | 14400 |
| **CNAME** | `www` | `bcdsiomai.tech` | 300 |

* **SSL Security:** Managed by Certbot (`certbot --nginx`). Automated renewal runs twice daily via systemd timer (`certbot.timer`).

---

## 4. How to Push Code Updates to Production

Whenever you make improvements or changes on your computer and want to update the live website:

### Step 1: Package and upload from your computer
In Windows PowerShell:
```powershell
# 1. Bundle project
python -c "import tarfile, os; out='c:/Prompt-Proto/siomai-deploy.tar.gz'; s='c:/Prompt-Proto/Follow instructions from file'; [tarfile.open(out, 'w:gz').add(os.path.join(r, f), os.path.relpath(os.path.join(r, f), s)) for r, d, files in os.walk(s) if not d.extend([x for x in ['node_modules', 'dist', '.git'] if x in d]) for f in files]"

# 2. Upload to server
scp "c:\Prompt-Proto\siomai-deploy.tar.gz" root@187.53.141.179:/root/
```

### Step 2: Re-run deploy on server
In your Hostinger Web Console (or SSH):
```bash
bash /root/deploy.sh
```

---

## 5. Day-to-Day Maintenance Commands

```bash
# View backend status & CPU/RAM usage
pm2 status

# View live backend stream logs
pm2 logs siomai-backend

# Restart backend process
pm2 restart siomai-backend

# Check Nginx web server health
systemctl status nginx

# Test Nginx configuration file
nginx -t

# Check SSL certificate expiration date
certbot certificates
```
