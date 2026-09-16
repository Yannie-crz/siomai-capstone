# How to Run This System

This is a **full-stack application** with:
- **Frontend**: React + Vite (runs on port 5173 or 5174 if 5173 is taken)
- **Backend**: Node.js + Express (runs on port 4000)

Both services must be running simultaneously. You need **TWO terminal windows**.

---

## Initial Setup (One-time)

### Step 1: Install Frontend Dependencies
```powershell
cd "C:\Prompt-Proto\Follow instructions from file"
npm install
```
Wait until you see `up to date` message.

### Step 2: Install Backend Dependencies
```powershell
cd "C:\Prompt-Proto\Follow instructions from file\server"
npm install
```
Wait until you see `up to date` message.

---

## Running the System (Every Time)

### Terminal 1 - Frontend (Vite Dev Server)
```powershell
cd "C:\Prompt-Proto\Follow instructions from file"
npm run dev
```

**You'll know it's working when you see:**
```
  VITE v6.3.5  ready in XXX ms
  ➜  Local:   http://localhost:5173/
```
(Or 5174 if 5173 is already in use)

**→ Open this URL in your browser**

---

### Terminal 2 - Backend (Express Server)
```powershell
cd "C:\Prompt-Proto\Follow instructions from file\server"
npm run dev
```

**You'll know it's working when you see:**
```
✅ Supabase client initialized
🚀 Server listening on port 4000 (Supabase)
```

---

## Troubleshooting

### "Port 4000 already in use"
Another process is using port 4000. Options:
1. **Restart your computer** (easiest)
2. **Find and kill the process:**
   ```powershell
   netstat -ano | findstr :4000
   # Note the PID in the output
   taskkill /PID <PID> /F
   ```

### "Port 5173 already in use"
Vite will automatically try port 5174. This is normal and fine.

### Backend terminal shows nothing
It's still running—don't worry. Restart it if unsure:
```powershell
# In the backend terminal, press Ctrl+C to stop
# Then run: npm run dev again
```

### "Cannot find module" error
Run `npm install` again in that directory to ensure all dependencies are installed.

---

## Stopping the System

In each terminal, press: **`Ctrl + C`**

---

## Alternative: Docker (if you prefer single command)

From root directory:
```powershell
cd "C:\Prompt-Proto\Follow instructions from file"
docker compose up --build
```

This runs everything in containers. Frontend at http://localhost:5173, Backend at http://localhost:4000.

---

## What Each Service Does

| Service | Port | Purpose | Start Command |
|---------|------|---------|---|
| **Frontend** | 5173/5174 | React app UI | `npm run dev` |
| **Backend** | 4000 | Express API + Database | `npm run dev` |

Both must be running for the app to work fully.

---

## Quick Checklist
- ✅ Two terminals open?
- ✅ Frontend terminal shows "ready in XXX ms"?
- ✅ Backend terminal shows "listening on port 4000"?
- ✅ Can you access http://localhost:5173 (or 5174) in browser?

If yes to all → **You're good to go!**

---

## Production Deployment (Live Cloud VPS)

The system is deployed in production on a dedicated Hostinger KVM VPS:

* **Official Domain:** [https://bcdsiomai.tech](https://bcdsiomai.tech)
* **Server IP:** `187.53.141.179`
* **Operating System:** Ubuntu 22.04 LTS
* **Web Server & Reverse Proxy:** Nginx with Let's Encrypt SSL/TLS
* **Backend Process Manager:** PM2 (running 24/7 as a systemd daemon on port 4000)
* **Real-time WebSockets:** Proxied through Nginx via `/socket.io/`

### Useful Production Management Commands (on the VPS)

```bash
# Check backend server status
pm2 status

# View live backend logs
pm2 logs siomai-backend

# Restart backend after code updates
pm2 restart siomai-backend

# Check Nginx web server status
systemctl status nginx

# Re-check SSL certificate status
certbot certificates
```
