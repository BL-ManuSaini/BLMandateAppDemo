# BLuprintAI Backend - Setup & Deployment Guide

## Prerequisites

1. **Node.js** v18+ ([Download](https://nodejs.org/))
2. **PostgreSQL** v14+ ([Download](https://www.postgresql.org/download/))
3. **MongoDB** v6+ ([Download](https://www.mongodb.com/try/download/community) or use Docker)
4. **Docker** & **Docker Compose** (optional, for containerized setup)

## Quick Start (Docker Compose)

The fastest way to run the entire stack:

```bash
# Clone and navigate to backend
cd BLMandate3/BLuprintAIBackend

# Start all services (PostgreSQL, MongoDB, Mandate Service, Hiring Drive Service, API Gateway)
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

## Manual Setup (Development)

### Step 1: Install Dependencies

```bash
# Navigate to backend directory
cd BLMandate3/BLuprintAIBackend

# Install root dependencies
npm install

# Install shared package dependencies
cd shared && npm install && cd ..

# Install Mandate Service dependencies
cd services/mandate-service && npm install && cd ../..

# Install Hiring Drive Service dependencies
cd services/hiring-drive-service && npm install && cd ../..
```

### Step 2: Configure Environment Variables

#### Mandate Service (`.env` in `services/mandate-service/`)

Create `services/mandate-service/.env`:

```env
# Server
NODE_ENV=development
PORT=3001

# Database (PostgreSQL)
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/bluprint_mandate

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback

# Services
HIRING_DRIVE_SERVICE_URL=http://localhost:3002
SERVICE_AUTH_TOKEN=internal-service-auth-token

# Frontend CORS
FRONTEND_URL=http://localhost:5173
CORS_ORIGIN=http://localhost:5173
```

#### Hiring Drive Service (`.env` in `services/hiring-drive-service/`)

Create `services/hiring-drive-service/.env`:

```env
# Server
NODE_ENV=development
PORT=3002

# Database (MongoDB)
MONGODB_URI=mongodb://localhost:27017/bluprint_hiring_drive

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Services
MANDATE_SERVICE_URL=http://localhost:3001
SERVICE_AUTH_TOKEN=internal-service-auth-token

# CORS
CORS_ORIGIN=http://localhost:5173
```

### Step 3: Set Up Databases

#### PostgreSQL (Mandate Service)

```bash
# Create database
createdb bluprint_mandate

# Or using psql
psql -U postgres
CREATE DATABASE bluprint_mandate;
\q

# Navigate to mandate service
cd services/mandate-service

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# (Optional) Seed data
npx prisma db seed
```

#### MongoDB (Hiring Drive Service)

```bash
# Start MongoDB (if not running)
mongod --dbpath /path/to/data/directory

# Or using Docker
docker run -d -p 27017:27017 --name mongodb mongo:6

# Create database (MongoDB creates databases automatically on first write)
# No migration needed - schemas are defined in models
```

### Step 4: Run Services

#### Terminal 1 - Mandate Service

```bash
cd BLMandate3/BLuprintAIBackend/services/mandate-service
npm run dev
```

#### Terminal 2 - Hiring Drive Service

```bash
cd BLMandate3/BLuprintAIBackend/services/hiring-drive-service
npm run dev
```

#### Terminal 3 - API Gateway (Nginx)

```bash
# Install nginx if not installed
# Windows: Download from http://nginx.org/en/download.html
# Mac: brew install nginx
# Linux: sudo apt install nginx

# Copy custom nginx config
cp BLMandate3/BLuprintAIBackend/api-gateway/nginx.conf /etc/nginx/nginx.conf

# Or run nginx in Docker
cd BLMandate3/BLuprintAIBackend/api-gateway
docker build -t bluprint-gateway .
docker run -d -p 8080:80 bluprint-gateway
```

### Step 5: Verify Services

```bash
# Check Mandate Service health
curl http://localhost:3001/api/health

# Check Hiring Drive Service health
curl http://localhost:3002/api/health

# Check API Gateway health
curl http://localhost:8080/health
```

### Step 6: Seed Test Data

```bash
# Seed Mandate Service (PostgreSQL)
cd services/mandate-service
npx prisma db seed
# Or manually:
node prisma/seed.js

# Seed Hiring Drive Service (MongoDB)
cd services/hiring-drive-service
node scripts/seed.js
```

### Step 7: Test with Postman

1. Import the Postman collection:
   - Open Postman
   - Click Import → Select `postman/BLuprintAI_API_Collection.json`

2. Set environment variables:
   - `base_url`: `http://localhost:8080/api`

3. Test authentication:
   - Run "Register User" request
   - Run "Login" request (token auto-saved)
   - Run "Get Current User" to verify authentication

4. Test entity creation (in order):
   - Create COE
   - Create Client
   - Create Mandate
   - Create Requirement
   - Create Candidate
   - etc.

## Development Commands

```bash
# Mandate Service
cd services/mandate-service
npm run dev          # Start with nodemon (hot reload)
npm run build        # Build for production
npm run start        # Start production build
npx prisma studio    # Open Prisma GUI

# Hiring Drive Service
cd services/hiring-drive-service
npm run dev          # Start with nodemon (hot reload)
npm run build        # Build for production
npm run start        # Start production build

# Run both services concurrently
npm run dev          # From root if configured
```

## Database Management

### PostgreSQL Commands

```bash
# Open Prisma Studio (GUI)
npx prisma studio

# Create new migration
npx prisma migrate dev --name your-migration-name

# Reset database (WARNING: destroys all data)
npx prisma migrate reset

# Generate Prisma client after schema changes
npx prisma generate
```

### MongoDB Commands

```bash
# Connect to MongoDB shell
mongosh

# Show databases
show dbs

# Use database
use bluprint_hiring_drive

# Show collections
show collections

# Find all candidates
db.candidates.find()

# Drop database (WARNING: destroys all data)
db.dropDatabase()
```

## Docker Deployment

### Build & Run with Docker Compose

```bash
# Build all images
docker-compose build

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f mandate-service
docker-compose logs -f hiring-drive-service

# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

### Individual Service Docker Commands

```bash
# Mandate Service
cd services/mandate-service
docker build -t mandate-service .
docker run -d -p 3001:3001 --env-file .env mandate-service

# Hiring Drive Service
cd services/hiring-drive-service
docker build -t hiring-drive-service .
docker run -d -p 3002:3002 --env-file .env hiring-drive-service
```

## Troubleshooting

### Common Issues

**1. Port already in use:**
```bash
# Find process using port
# Windows
netstat -ano | findstr :3001
# Mac/Linux
lsof -i :3001

# Kill process
kill -9 <PID>
```

**2. PostgreSQL connection refused:**
```bash
# Start PostgreSQL service
# Windows: Start from Services
# Mac: brew services start postgresql
# Linux: sudo systemctl start postgresql

# Check connection
psql -U postgres -c "SELECT version();"
```

**3. MongoDB connection failed:**
```bash
# Start MongoDB
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod
# Docker: docker start mongodb
```

**4. Prisma client not generated:**
```bash
cd services/mandate-service
npx prisma generate
```

**5. Module not found errors:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Environment Variables Reference

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Service port | `3001` / `3002` |
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `MONGODB_URI` | MongoDB connection string | Required |
| `JWT_SECRET` | Secret for JWT signing | Required |
| `JWT_EXPIRES_IN` | Access token expiry | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | `7d` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:5173` |
| `CORS_ORIGIN` | Allowed CORS origins | `http://localhost:5173` |
| `SERVICE_AUTH_TOKEN` | Inter-service auth token | Required |
| `HIRING_DRIVE_SERVICE_URL` | Hiring Drive Service URL | `http://localhost:3002` |
| `MANDATE_SERVICE_URL` | Mandate Service URL | `http://localhost:3001` |

## API Endpoints Summary

| Service | Base URL | Endpoints |
|---------|----------|-----------|
| Mandate | `http://localhost:3001/api` | `/auth`, `/users`, `/coes`, `/clients`, `/mandates`, `/requirements`, `/mappings`, `/approvals`, `/discussion-logs`, `/lois`, `/notifications`, `/dashboard` |
| Hiring Drive | `http://localhost:3002/api` | `/candidates`, `/hiring-drives`, `/cfp-enrollments`, `/dashboard` |
| Gateway | `http://localhost:8080/api` | All endpoints from both services |

## Next Steps

1. Configure your IDE for TypeScript
2. Set up ESLint/Prettier for code formatting
3. Configure debugging in your IDE
4. Review the Postman collection for all available endpoints
5. Check the shared types in `shared/src/` for type definitions