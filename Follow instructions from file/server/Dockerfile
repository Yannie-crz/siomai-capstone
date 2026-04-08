FROM node:18-alpine AS build
WORKDIR /app
# Install build tools so native modules (sqlite3) can compile on Alpine
RUN apk add --no-cache python3 make g++ build-base
COPY package*.json ./
RUN npm install --production
COPY . .

EXPOSE 4000
CMD ["node", "index.js"]
