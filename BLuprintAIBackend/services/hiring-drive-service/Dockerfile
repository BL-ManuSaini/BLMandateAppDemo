# Hiring Drive Service Dockerfile
FROM node:18-slim

WORKDIR /app

# Copy shared package (pre-built)
COPY shared/package.json /tmp/shared/
COPY shared/dist /tmp/shared/dist
RUN mkdir -p /app/node_modules && \
    cp -r /tmp/shared /app/node_modules/shared

# Copy base tsconfig (required by service tsconfig)
COPY tsconfig.base.json ./

# Copy package files
COPY services/hiring-drive-service/package*.json ./

# Install dependencies (shared is already in node_modules)
RUN npm install

# Copy source code
COPY services/hiring-drive-service/src ./src
COPY services/hiring-drive-service/tsconfig.json ./
COPY services/hiring-drive-service/scripts ./scripts

# Fix tsconfig path for Docker (change ../../tsconfig.base.json to ./tsconfig.base.json)
RUN sed -i 's|"../../tsconfig.base.json"|"./tsconfig.base.json"|g' tsconfig.json && \
    sed -i 's|"shared": \["../../shared/dist"\]|"shared": ["./node_modules/shared/dist"]|g' tsconfig.json

# Build TypeScript
RUN npm run build

# Expose port
EXPOSE 3002

# Start the service
CMD ["npm", "start"]