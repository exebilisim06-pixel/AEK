FROM node:24-bullseye-slim

# Create app directory
WORKDIR /app

# Install build dependencies needed for native modules (better-sqlite3)
RUN apt-get update && \
    apt-get install -y python3 build-essential g++ make libsqlite3-dev ca-certificates && \
    rm -rf /var/lib/apt/lists/*

# Copy package manifests and install production deps
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

# Copy rest of the project
COPY . .

# Build frontend and server bundle
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000

# Use the compiled server bundle
CMD ["node", "dist/server.cjs"]
