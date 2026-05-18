# Mandate Service Dockerfile
FROM node:18-slim

# Install OpenSSL for Prisma
RUN apt-get update && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy shared package (pre-built)
COPY shared/package.json /tmp/shared/
COPY shared/dist /tmp/shared/dist
RUN mkdir -p /app/node_modules && \
    cp -r /tmp/shared /app/node_modules/shared

# Copy base tsconfig (required by service tsconfig)
COPY tsconfig.base.json ./

# Copy package files
COPY services/mandate-service/package*.json ./
COPY services/mandate-service/prisma ./prisma/

# Install dependencies (shared is already in node_modules)
RUN npm install

# Generate Prisma client
RUN npx prisma generate

# Copy source code
COPY services/mandate-service/src ./src
COPY services/mandate-service/tsconfig.json ./

# Fix tsconfig path for Docker (change ../../tsconfig.base.json to ./tsconfig.base.json)
RUN sed -i 's|"../../tsconfig.base.json"|"./tsconfig.base.json"|g' tsconfig.json && \
    sed -i 's|"shared": \["../../shared/dist"\]|"shared": ["./node_modules/shared/dist"]|g' tsconfig.json

# Build TypeScript
RUN npm run build

# Expose port
EXPOSE 3001

# Start the service
CMD ["npm", "start"]