#!/bin/bash
set -e

echo "=== STEP 1: Extracting project files ==="
mkdir -p /var/www/bcdsiomai
tar -xzf /root/siomai-deploy.tar.gz -C /var/www/bcdsiomai

echo "=== STEP 2: Setting up environment ==="
PKG_VER=$(node -p "try { 'v' + require('/var/www/bcdsiomai/package.json').version.replace(/^v/, '') } catch (e) { 'v2.5.8' }")
echo "VITE_API_BASE=https://bcdsiomai.tech" > /var/www/bcdsiomai/.env
echo "VITE_APP_VERSION=${PKG_VER}" >> /var/www/bcdsiomai/.env
echo "VITE_BUILD_NUMBER=${PKG_VER}" >> /var/www/bcdsiomai/.env
rm -f /var/www/bcdsiomai/src/app/routes.ts
echo "FRONTEND_ORIGIN=https://bcdsiomai.tech" >> /var/www/bcdsiomai/server/.env

echo "=== STEP 3: Installing backend & starting with PM2 ==="
cd /var/www/bcdsiomai/server
npm install --production
pm2 delete siomai-backend 2>/dev/null || true
pm2 start index.js --name "siomai-backend"
pm2 save
pm2 startup systemd -u root --hp /root 2>/dev/null || true

echo "=== STEP 4: Installing frontend & building ==="
cd /var/www/bcdsiomai
npm install
npm run build

echo "=== STEP 5: Configuring Nginx ==="
cat > /etc/nginx/sites-available/default << 'EOF'
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name 187.53.141.179 bcdsiomai.tech www.bcdsiomai.tech;

    root /var/www/bcdsiomai/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /socket.io/ {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

echo "=== STEP 6: Testing & restarting Nginx ==="
nginx -t
systemctl restart nginx

echo "=============================================="
echo "🎉 DEPLOYMENT COMPLETE!"
echo "Visit http://187.53.141.179 in your browser!"
echo "=============================================="
