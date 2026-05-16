# BLuprintAI Backend - Microservices Architecture

A Node.js backend for the BLuprintAI Fellowship Intelligence Platform using a microservices architecture.

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           Frontend (React)                               │
│                    http://localhost:5173                                 │
└─────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           API Gateway (Nginx)                             │
│                           http://localhost:3000                          │
└─────────────────────────────────────────────────────────────────────────┘
                           │                    │
            ┌──────────────┘                    └──────────────┐
            ▼                                                    ▼
┌─────────────────────────────────┐          ┌─────────────────────────────────┐
│      MANDATE MICROSERVICE       │          │     HIRING DRIVE MICROSERVICE   │
│          (Port 3001)            │          │          (Port 3002)             │
│                                 │          │                                 │
│  - Users & Authentication       │          │  - Hiring Drives                │
│  - COEs                         │          │  - Candidates                   │
│  - Clients                      │          │  - Candidate Selections         │
│  - Mandates                     │◄────────►│  - CFP Enrollments              │
│  - Requirements                 │   REST    │                                 │
│  - Mappings                     │   Calls  │                                 │
│  - Approvals                    │          │                                 │
│  - LOIs                         │          │                                 │
│  - Notifications                │          │                                 │
│  - Dashboard                    │          │                                 │
├─────────────────────────────────┤          ├─────────────────────────────────┤
│         PostgreSQL              │          │          MongoDB                │
│         (Port 5432)              │          │         (Port 27017)            │
└─────────────────────────────────┘          └─────────────────────────────────┘
```

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- MongoDB 6+
- Docker & Docker Compose (optional)

### Option 1: Docker Compose (Recommended)

```bash
# Clone and navigate to backend directory
cd BLuprintAIBackend

# Copy environment files
cp services/mandate-service/.env.example services/mandate-service/.env
cp services/hiring-drive-service/.env.example services/hiring-drive-service/.env

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Option 2: Local Development

```bash
# Install dependencies
npm install

# Build shared package
cd shared && npm run build && cd ..

# Start databases (PostgreSQL & MongoDB)
# Configure your local databases and update .env files

# Start Mandate Service
cd services/mandate-service
npm install
npm run db:push    # Push Prisma schema
npm run dev

# In another terminal, start Hiring Drive Service
cd services/hiring-drive-service
npm install
npm run dev
```

## Service Endpoints

### Mandate Service (Port 3001)

| Endpoint | Description |
|----------|-------------|
| `POST /api/auth/login` | Email/password login |
| `POST /api/auth/google` | Google SSO |
| `GET /api/auth/me` | Get current user |
| `GET /api/users` | List users |
| `GET /api/coes` | List COEs |
| `GET /api/clients` | List clients |
| `GET /api/mandates` | List mandates |
| `GET /api/requirements` | List requirements |
| `GET /api/mappings` | List mappings |
| `GET /api/approvals` | List approvals |
| `GET /api/lois` | List LOIs |
| `GET /api/notifications` | List notifications |
| `GET /api/dashboard/stats` | Dashboard KPIs |

### Hiring Drive Service (Port 3002)

| Endpoint | Description |
|----------|-------------|
| `GET /api/hiringDrives` | List hiring drives |
| `GET /api/candidates` | List candidates |
| `POST /api/candidates` | Create candidate |
| `POST /api/candidates/import` | Bulk import |
| `GET /api/cfpEnrollments` | List CFP enrollments |

## Environment Variables

### Mandate Service (.env)

```env
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/mandate_db
JWT_SECRET=your-jwt-secret
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
HIRING_DRIVE_SERVICE_URL=http://localhost:3002
SERVICE_AUTH_TOKEN=internal-service-auth-token
```

### Hiring Drive Service (.env)

```env
NODE_ENV=development
PORT=3002
MONGODB_URI=mongodb://localhost:27017/hiring_drive_db
JWT_SECRET=your-jwt-secret
MANDATE_SERVICE_URL=http://localhost:3001
SERVICE_AUTH_TOKEN=internal-service-auth-token
```

## Testing

```bash
# Run all tests
npm test

# Run tests for specific service
npm test -w mandate-service
npm test -w hiring-drive-service
```

## API Documentation

Swagger/OpenAPI documentation is available at:
- Mandate Service: `http://localhost:3001/api/docs`
- Hiring Drive Service: `http://localhost:3002/api/docs`

## Postman Collection

Import the Postman collection from `postman/BLuprintAI_API.json` for testing all endpoints.

## Database Schema

### PostgreSQL (Mandate Service)

- `users` - User accounts and authentication
- `coes` - Centers of Excellence
- `clients` - Client companies
- `mandates` - Client mandates
- `requirements` - Position requirements
- `mappings` - Candidate mappings
- `mapping_line_items` - Mapping details
- `approvals` - Approval workflow
- `discussion_logs` - Discussion records
- `lois` - Letters of Intent
- `notifications` - User notifications
- `audit_events` - Audit trail

### MongoDB (Hiring Drive Service)

- `candidates` - Candidate profiles
- `hiring_drives` - Hiring events
- `candidate_selections` - Drive-to-candidate links
- `cfp_enrollments` - Career Foundation Program

## Cross-Service Communication

Services communicate via REST APIs using service tokens:

```typescript
// Mandate Service calling Hiring Drive Service
const response = await fetch('http://hiring-drive-service:3002/api/internal/candidates/bulk', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Service-Auth': process.env.SERVICE_AUTH_TOKEN,
  },
  body: JSON.stringify({ ids: candidateIds }),
});
```

## License

MIT License - BridgeLabz Solutions Private Limited