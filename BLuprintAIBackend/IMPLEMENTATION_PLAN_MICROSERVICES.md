# BLuprintAI Backend Implementation Plan
## Microservices Architecture

## Executive Summary

This document outlines the comprehensive backend implementation plan for BLuprintAI using a **2-microservice architecture**:

1. **Mandate Microservice** - Connects to **PostgreSQL** (relational data)
2. **Hiring Drive Microservice** - Connects to **MongoDB** (NoSQL/document data)

The services communicate via REST APIs, with a unified API Gateway for frontend integration.

---

## 1. Architecture Overview

### 1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           Frontend (React)                               │
│                    D:\manu\bridgelabz\BLMandate3\BLuprintAI-Frontend    │
└─────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           API Gateway                                    │
│                     (Nginx / Express Gateway)                            │
│                    - Rate Limiting                                       │
│                    - Request Routing                                     │
│                    - JWT Validation                                      │
│                    - CORS Handling                                       │
└─────────────────────────────────────────────────────────────────────────┘
                           │                    │
            ┌──────────────┘                    └──────────────┐
            ▼                                                    ▼
┌─────────────────────────────────┐          ┌─────────────────────────────────┐
│      MANDATE MICROSERVICE       │          │     HIRING DRIVE MICROSERVICE   │
│          (Port 3001)            │          │          (Port 3002)             │
├─────────────────────────────────┤          ├─────────────────────────────────┤
│  - Users & Authentication       │          │  - Hiring Drives                │
│  - COEs (Centers of Excellence) │          │  - Candidates                   │
│  - Clients                      │          │  - Candidate Selections         │
│  - Mandates                     │          │  - CFP Enrollments              │
│  - Requirements                 │          │  - Candidate Analytics          │
│  - Mappings                     │          │                                 │
│  - Approvals                    │          │  REST API Endpoints:            │
│  - Discussion Logs             │◄────────►│    GET/POST/PATCH /candidates   │
│  - LOIs                         │   REST    │    GET/POST/PATCH /hiringDrives│
│  - Notifications                │   Calls   │    GET/POST/PATCH /cfpEnrollments│
│  - Audit Events                 │          │                                 │
│  - Dashboard Analytics          │          │                                 │
├─────────────────────────────────┤          ├─────────────────────────────────┤
│         PostgreSQL              │          │          MongoDB                │
│         (Port 5432)              │          │         (Port 27017)            │
└─────────────────────────────────┘          └─────────────────────────────────┘
```

### 1.2 Service Responsibilities

#### Mandate Microservice (PostgreSQL)

| Domain | Description |
|--------|-------------|
| Users | User management, authentication, RBAC |
| COEs | Center of Excellence management |
| Clients | Client company management |
| Mandates | Mandate creation and tracking |
| Requirements | Position requirements under mandates |
| Mappings | Candidate-to-requirement mapping workflow |
| Mapping Line Items | Individual candidate assignments in mappings |
| Approvals | Engineering and MIS approval workflow |
| Discussion Logs | Candidate discussion records |
| LOIs | Letter of Intent tracking |
| Notifications | User notifications |
| Audit Events | System audit trail |

#### Hiring Drive Microservice (MongoDB)

| Domain | Description |
|--------|-------------|
| Hiring Drives | Drive scheduling and management |
| Candidates | Candidate profiles and status |
| Candidate Selections | Drive-to-candidate relationships |
| CFP Enrollments | Career Foundation Program tracking |

### 1.3 Cross-Service Communication

Services communicate via REST APIs when data from another service is needed:

| From Service | To Service | Use Case |
|--------------|------------|----------|
| Mandate Service | Hiring Drive Service | Fetch candidate data for mappings |
| Mandate Service | Hiring Drive Service | Fetch candidate data for LOIs |
| Mandate Service | Hiring Drive Service | Update candidate status (Mapped, LOI Sent) |
| Hiring Drive Service | Mandate Service | Get COE details for drives |
| Hiring Drive Service | Mandate Service | Get requirement details |

---

## 2. Technology Stack

### 2.1 Shared Technologies (Both Services)

| Component | Technology |
|-----------|------------|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| Validation | Zod |
| Logging | Winston |
| Testing | Jest + Supertest |
| API Docs | Swagger/OpenAPI |
| Container | Docker |

### 2.2 Mandate Service Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| Database | PostgreSQL 15+ | Relational data storage |
| ORM | Prisma | Type-safe database access |
| Auth | Passport.js + JWT | Authentication strategies |
| Port | 3001 | Service port |

### 2.3 Hiring Drive Service Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| Database | MongoDB 6+ | Document storage |
| ODM | Mongoose | Schema validation |
| Port | 3002 | Service port |

### 2.4 Infrastructure

| Component | Technology |
|-----------|------------|
| API Gateway | Nginx / Express Gateway |
| Process Manager | PM2 |
| Container Orchestration | Docker Compose |
| CI/CD | GitHub Actions |

---

## 3. Database Schema Design

### 3.1 PostgreSQL Schema (Mandate Service)

#### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  google_id VARCHAR(255) UNIQUE,
  role VARCHAR(50) NOT NULL CHECK (role IN ('MIS_MANAGER', 'ACCOUNT_MANAGER', 'COE_LAB_HEAD', 'HEAD_OF_ENGINEERING', 'COE_COORDINATOR')),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  avatar VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

#### User COE Scope (Many-to-Many)
```sql
CREATE TABLE user_coe_scope (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  coe_id UUID REFERENCES coes(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, coe_id)
);
```

#### COEs (Centers of Excellence)
```sql
CREATE TABLE coes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  location VARCHAR(255),
  spoc VARCHAR(255),
  students_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Clients
```sql
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  short_code VARCHAR(50) UNIQUE,
  account_owner_id UUID REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'active',
  tags TEXT[],
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_clients_name ON clients(name);
```

#### Mandates
```sql
CREATE TABLE mandates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id),
  company_name VARCHAR(255) NOT NULL,
  short_name VARCHAR(100),
  mandate_type VARCHAR(50) NOT NULL,
  contract_ref VARCHAR(255),
  start_date DATE,
  onboarding_date DATE,
  locations TEXT[],
  notes TEXT,
  status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'closed')),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_mandates_client ON mandates(client_id);
CREATE INDEX idx_mandates_status ON mandates(status);
```

#### Requirements
```sql
CREATE TABLE requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mandate_id UUID REFERENCES mandates(id),
  company_name VARCHAR(255),
  requirement_code VARCHAR(100) UNIQUE NOT NULL,
  tech_stack VARCHAR(255),
  intake_type VARCHAR(100),
  exp_level VARCHAR(100) DEFAULT 'Fresher',
  location VARCHAR(255),
  onboarding_date DATE,
  open_positions INTEGER DEFAULT 0,
  filled_positions INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'fulfilled', 'cancelled')),
  target_coe_ids UUID[],
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_requirements_mandate ON requirements(mandate_id);
CREATE INDEX idx_requirements_status ON requirements(status);
CREATE INDEX idx_requirements_code ON requirements(requirement_code);
```

#### Mappings
```sql
CREATE TABLE mappings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requirement_id UUID REFERENCES requirements(id),
  status VARCHAR(50) DEFAULT 'Draft',
  created_by UUID REFERENCES users(id),
  current_owner_role VARCHAR(50),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_mappings_requirement ON mappings(requirement_id);
CREATE INDEX idx_mappings_status ON mappings(status);
```

#### Mapping Line Items
```sql
CREATE TABLE mapping_line_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mapping_id UUID REFERENCES mappings(id) ON DELETE CASCADE,
  candidate_id VARCHAR(255) NOT NULL, -- MongoDB ObjectId reference
  proposed_tech VARCHAR(255),
  allocation_type VARCHAR(20) DEFAULT 'Primary' CHECK (allocation_type IN ('Primary', 'Secondary')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_line_items_mapping ON mapping_line_items(mapping_id);
CREATE INDEX idx_line_items_candidate ON mapping_line_items(candidate_id);
```

#### Approvals
```sql
CREATE TABLE approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mapping_id UUID REFERENCES mappings(id),
  actor_role VARCHAR(50) NOT NULL,
  actor_id UUID REFERENCES users(id),
  decision VARCHAR(50) NOT NULL CHECK (decision IN ('Approved', 'Rejected', 'Pending', 'Revision Requested')),
  comment TEXT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_approvals_mapping ON approvals(mapping_id);
CREATE INDEX idx_approvals_decision ON approvals(decision);
```

#### Discussion Logs
```sql
CREATE TABLE discussion_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mapping_line_item_id UUID REFERENCES mapping_line_items(id),
  coordinator_id UUID REFERENCES users(id),
  outcome VARCHAR(50) NOT NULL CHECK (outcome IN ('Accepted', 'Declined', 'Reschedule')),
  notes TEXT,
  follow_up_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_discussions_line_item ON discussion_logs(mapping_line_item_id);
```

#### LOIs (Letters of Intent)
```sql
CREATE TABLE lois (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id VARCHAR(255) NOT NULL, -- MongoDB ObjectId reference
  requirement_id UUID REFERENCES requirements(id),
  mapping_id UUID REFERENCES mappings(id),
  sent_at TIMESTAMP,
  signed_at TIMESTAMP,
  document_url VARCHAR(500),
  status VARCHAR(20) DEFAULT 'Sent' CHECK (status IN ('Sent', 'Signed', 'Acknowledged', 'Pending')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_lois_candidate ON lois(candidate_id);
CREATE INDEX idx_lois_requirement ON lois(requirement_id);
CREATE INDEX idx_lois_status ON lois(status);
```

#### Notifications
```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  type VARCHAR(50) NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  link_to VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id, read) WHERE read = FALSE;
```

#### Audit Events
```sql
CREATE TABLE audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type VARCHAR(100) NOT NULL,
  entity_id VARCHAR(255) NOT NULL,
  action VARCHAR(50) NOT NULL,
  actor_id UUID REFERENCES users(id),
  before JSONB,
  after JSONB,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_entity ON audit_events(entity_type, entity_id);
CREATE INDEX idx_audit_timestamp ON audit_events(timestamp DESC);
```

### 3.2 MongoDB Schema (Hiring Drive Service)

```javascript
// Hiring Drives Collection
const hiringDriveSchema = new mongoose.Schema({
  coeId: { 
    type: String,  // UUID reference to PostgreSQL COE
    required: true, 
    index: true 
  },
  driveName: { type: String, required: true },
  date: { type: Date, required: true },
  venue: { type: String },
  techCovered: [{ type: String }],
  coordinatorId: { type: String },  // UUID reference to PostgreSQL User
  notes: { type: String },
  status: {
    type: String,
    enum: ['planned', 'completed', 'cancelled'],
    default: 'planned'
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  collection: 'hiring_drives'
});

// Candidates Collection
const candidateSchema = new mongoose.Schema({
  coeId: { 
    type: Number,  // COE ID as number
    required: true, 
    index: true 
  },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, required: true },
  graduationYear: { type: Number, required: true },
  stream: { type: String, required: true },
  skills: [{ type: String }],
  resumeLink: { type: String },
  cgpa: { type: Number, min: 0, max: 10 },
  status: {
    type: String,
    enum: ['Selected', 'Proposed', 'Mapped', 'Discussed', 'LOI Sent', 'LOI Signed', 'CFP Started', 'Dropped'],
    default: 'Selected'
  },
  externalKey: { type: String, unique: true },
  availabilityDate: { type: String },
  avatar: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  collection: 'candidates'
});

// Indexes
candidateSchema.index({ coeId: 1, status: 1 });
candidateSchema.index({ email: 1 }, { unique: true });
candidateSchema.index({ status: 1 });
candidateSchema.index({ skills: 1 });

// Candidate Selections Collection (link table)
const candidateSelectionSchema = new mongoose.Schema({
  hiringDriveId: { type: String, required: true, index: true },  // ObjectId as string
  candidateId: { type: String, required: true, index: true },   // ObjectId as string
  selectionStatus: { type: String },
  scores: { type: Map, of: Number },
  createdAt: { type: Date, default: Date.now }
}, {
  collection: 'candidate_selections'
});

// CFP Enrollments Collection
const cfpEnrollmentSchema = new mongoose.Schema({
  candidateId: { type: String, required: true, index: true },   // ObjectId as string
  coeId: { type: String, required: true },                        // UUID reference
  requirementId: { type: String, required: true },               // UUID reference
  startedAt: { type: Date },
  status: { type: String },
  createdAt: { type: Date, default: Date.now }
}, {
  collection: 'cfp_enrollments'
});

// Indexes
cfpEnrollmentSchema.index({ candidateId: 1 });
cfpEnrollmentSchema.index({ coeId: 1 });
```

---

## 4. ENUMs and Constants

### 4.1 Shared ENUMs (Both Services)

```typescript
// enums/index.ts - Shared across services

export const UserRole = {
  MIS_MANAGER: 'MIS_MANAGER',
  ACCOUNT_MANAGER: 'ACCOUNT_MANAGER',
  COE_LAB_HEAD: 'COE_LAB_HEAD',
  HEAD_OF_ENGINEERING: 'HEAD_OF_ENGINEERING',
  COE_COORDINATOR: 'COE_COORDINATOR',
} as const;

export const CandidateStatus = {
  SELECTED: 'Selected',
  PROPOSED: 'Proposed',
  MAPPED: 'Mapped',
  DISCUSSED: 'Discussed',
  LOI_SENT: 'LOI Sent',
  LOI_SIGNED: 'LOI Signed',
  CFP_STARTED: 'CFP Started',
  DROPPED: 'Dropped',
} as const;

export const DriveStatus = {
  PLANNED: 'planned',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;
```

### 4.2 Mandate Service ENUMs

```typescript
// mandate-service/src/enums/index.ts

export const MandateStatus = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  CLOSED: 'closed',
} as const;

export const RequirementStatus = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  FULFILLED: 'fulfilled',
  CANCELLED: 'cancelled',
} as const;

export const MappingStatus = {
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  ENGINEERING_REVIEW: 'Engineering Review',
  APPROVED_BY_ENG: 'Approved by Eng',
  CONFIRMED_BY_MIS: 'Confirmed by MIS',
  IN_DISCUSSION: 'In Discussion',
  LOI_ISSUED: 'LOI Issued',
  SIGNED: 'Signed',
  CFP_STARTED: 'CFP Started',
} as const;

export const DiscussionOutcome = {
  ACCEPTED: 'Accepted',
  DECLINED: 'Declined',
  RESCHEDULE: 'Reschedule',
} as const;

export const LOIStatus = {
  PENDING: 'Pending',
  SENT: 'Sent',
  SIGNED: 'Signed',
  ACKNOWLEDGED: 'Acknowledged',
} as const;

export const ApprovalDecision = {
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  PENDING: 'Pending',
  REVISION_REQUESTED: 'Revision Requested',
} as const;

export const NotificationType = {
  MAPPING_SUBMITTED: 'MAPPING_SUBMITTED',
  ENGINEERING_APPROVED: 'ENGINEERING_APPROVED',
  ENGINEERING_REJECTED: 'ENGINEERING_REJECTED',
  MAPPING_CONFIRMED: 'MAPPING_CONFIRMED',
  LOI_SIGNED: 'LOI_SIGNED',
  DISCUSSION_DUE: 'DISCUSSION_DUE',
  CFP_STARTED: 'CFP_STARTED',
} as const;
```

### 4.3 Dropdown Options (Frontend Alignment)

```typescript
// shared/constants/dropdowns.ts

export const MandateTypes = ['NEW', 'EXPANSION', 'RENEW', 'REPLACEMENT', 'EXT', 'SUB'] as const;

export const TechStacks = [
  'DotNetStack — .NET / C#',
  'JavaStack — Java Full Stack',
  'AIMLDataEng — AI/ML & Data Engineering',
  'DeepTech',
  'Backend',
  'Python — Python Development',
] as const;

export const EngagementModels = [
  'FresherISA',
  'FresherFixed',
  'LateralISA',
  'UpSkilling',
] as const;

export const Locations = [
  'Hyderabad, Telangana',
  'Bangalore, Karnataka',
  'Pune, Maharashtra',
  'Chennai, Tamil Nadu',
] as const;

export const IntakeTypes = ['Fresher ISA', 'Lateral', 'Internship', 'Contract'] as const;
export const ExpLevels = ['Fresher', '0-1 Year', '1-2 Years', '2-4 Years'] as const;
export const AllocationTypes = ['Primary', 'Secondary'] as const;
```

---

## 5. API Endpoints Specification

### 5.1 Service Ports

| Service | Port | Base URL |
|---------|------|----------|
| Mandate Service | 3001 | `http://localhost:3001/api` |
| Hiring Drive Service | 3002 | `http://localhost:3002/api` |
| API Gateway | 3000 | `http://localhost:3000/api` |

### 5.2 Mandate Service Endpoints (Port 3001)

#### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Email/password login |
| POST | `/auth/google` | Google SSO callback |
| POST | `/auth/logout` | Logout user |
| GET | `/auth/me` | Get current user |
| POST | `/auth/refresh` | Refresh access token |

#### Users (MIS Manager only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users` | List all users |
| GET | `/users/:id` | Get user by ID |
| PATCH | `/users/:id` | Update user |

#### COEs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/coes` | List all COEs |
| GET | `/coes/:id` | Get COE by ID |
| POST | `/coes` | Create COE |
| PATCH | `/coes/:id` | Update COE |

#### Clients
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/clients` | List all clients |
| GET | `/clients/:id` | Get client by ID |
| POST | `/clients` | Create client |
| PATCH | `/clients/:id` | Update client |

#### Mandates
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/mandates` | List mandates |
| GET | `/mandates/:id` | Get mandate by ID |
| POST | `/mandates` | Create mandate |
| PATCH | `/mandates/:id` | Update mandate |

#### Requirements
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/requirements` | List requirements |
| GET | `/requirements/:id` | Get requirement by ID |
| POST | `/requirements` | Create requirement |
| PATCH | `/requirements/:id` | Update requirement |

#### Mappings
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/mappings` | List mappings |
| GET | `/mappings/:id` | Get mapping with line items |
| POST | `/mappings` | Create mapping |
| PATCH | `/mappings/:id` | Update mapping status |

#### Mapping Line Items
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/mappingLineItems` | List all line items |
| GET | `/mappingLineItems?mappingId=X` | Get by mapping |
| POST | `/mappingLineItems` | Create line item |
| DELETE | `/mappingLineItems/:id` | Remove line item |

#### Approvals
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/approvals` | List approvals |
| GET | `/approvals?mappingId=X` | Get by mapping |
| POST | `/approvals` | Create approval |

#### Discussion Logs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/discussionLogs` | List discussions |
| POST | `/discussionLogs` | Log discussion |

#### LOIs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/lois` | List LOIs |
| GET | `/lois/:id` | Get LOI by ID |
| POST | `/lois` | Issue LOI |
| PATCH | `/lois/:id` | Mark signed |

#### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/notifications` | List user notifications |
| PATCH | `/notifications/:id` | Mark as read |

#### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard/stats` | Get KPIs |
| GET | `/dashboard/funnel` | Get pipeline funnel |
| GET | `/dashboard/coe-performance` | Get COE scores |
| GET | `/dashboard/tech-distribution` | Get tech stats |

### 5.3 Hiring Drive Service Endpoints (Port 3002)

#### Hiring Drives
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/hiringDrives` | List drives |
| GET | `/hiringDrives/:id` | Get drive by ID |
| POST | `/hiringDrives` | Create drive |
| PATCH | `/hiringDrives/:id` | Update drive |

#### Candidates
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/candidates` | List candidates (filterable) |
| GET | `/candidates/:id` | Get candidate by ID |
| POST | `/candidates` | Create candidate |
| PATCH | `/candidates/:id` | Update candidate |
| POST | `/candidates/import` | Bulk import |
| GET | `/candidates/export` | Export CSV |

#### Candidate Selections
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/candidateSelections` | List selections |
| GET | `/candidateSelections?driveId=X` | Get by drive |
| POST | `/candidateSelections` | Create selection |

#### CFP Enrollments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/cfpEnrollments` | List enrollments |
| GET | `/cfpEnrollments/:id` | Get enrollment |
| POST | `/cfpEnrollments` | Create enrollment |

#### Internal API (Cross-Service)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/internal/candidates/:id` | Get candidate (for Mandate Service) |
| POST | `/internal/candidates/bulk` | Get candidates by IDs |
| PATCH | `/internal/candidates/:id/status` | Update candidate status |

---

## 6. Cross-Service Communication

### 6.1 Mandate Service → Hiring Drive Service

When Mandate Service needs candidate data:

```typescript
// mandate-service/src/services/candidate-proxy.service.ts

export class CandidateProxyService {
  private readonly hiringDriveServiceUrl = process.env.HIRING_DRIVE_SERVICE_URL;

  async getCandidateById(candidateId: string): Promise<Candidate | null> {
    const response = await axios.get(
      `${this.hiringDriveServiceUrl}/internal/candidates/${candidateId}`,
      {
        headers: { 'X-Service-Auth': process.env.SERVICE_AUTH_TOKEN }
      }
    );
    return response.data;
  }

  async getCandidatesByIds(candidateIds: string[]): Promise<Candidate[]> {
    const response = await axios.post(
      `${this.hiringDriveServiceUrl}/internal/candidates/bulk`,
      { ids: candidateIds },
      {
        headers: { 'X-Service-Auth': process.env.SERVICE_AUTH_TOKEN }
      }
    );
    return response.data;
  }

  async updateCandidateStatus(candidateId: string, status: string): Promise<void> {
    await axios.patch(
      `${this.hiringDriveServiceUrl}/internal/candidates/${candidateId}/status`,
      { status },
      {
        headers: { 'X-Service-Auth': process.env.SERVICE_AUTH_TOKEN }
      }
    );
  }
}
```

### 6.2 Hiring Drive Service → Mandate Service

When Hiring Drive Service needs COE or User data:

```typescript
// hiring-drive-service/src/services/mandate-proxy.service.ts

export class MandateProxyService {
  private readonly mandateServiceUrl = process.env.MANDATE_SERVICE_URL;

  async getCoeById(coeId: string): Promise<COE | null> {
    const response = await axios.get(
      `${this.mandateServiceUrl}/internal/coes/${coeId}`,
      {
        headers: { 'X-Service-Auth': process.env.SERVICE_AUTH_TOKEN }
      }
    );
    return response.data;
  }

  async getUserById(userId: string): Promise<User | null> {
    const response = await axios.get(
      `${this.mandateServiceUrl}/internal/users/${userId}`,
      {
        headers: { 'X-Service-Auth': process.env.SERVICE_AUTH_TOKEN }
      }
    );
    return response.data;
  }
}
```

---

## 7. Project Structure

### 7.1 Root Monorepo Structure

```
BLuprintAIBackend/
├── services/
│   ├── mandate-service/          # PostgreSQL Service
│   │   ├── src/
│   │   │   ├── config/
│   │   │   ├── controllers/
│   │   │   ├── middleware/
│   │   │   ├── routes/
│   │   │   ├── services/
│   │   │   ├── validators/
│   │   │   ├── utils/
│   │   │   ├── types/
│   │   │   └── app.ts
│   │   ├── prisma/
│   │   │   └── schema.prisma
│   │   ├── tests/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── Dockerfile
│   │
│   └── hiring-drive-service/      # MongoDB Service
│       ├── src/
│       │   ├── config/
│       │   ├── controllers/
│       │   ├── middleware/
│       │   ├── models/
│       │   ├── routes/
│       │   ├── services/
│       │   ├── validators/
│       │   ├── utils/
│       │   ├── types/
│       │   └── app.ts
│       ├── tests/
│       ├── package.json
│       ├── tsconfig.json
│       └── Dockerfile
│
├── shared/
│   ├── enums/
│   ├── types/
│   ├── constants/
│   └── utils/
│
├── api-gateway/
│   ├── nginx.conf
│   ├── Dockerfile
│   └── docker-compose.yml
│
├── docker-compose.yml
├── package.json (workspace root)
├── tsconfig.base.json
└── README.md
```

### 7.2 Mandate Service Structure

```
mandate-service/
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   ├── passport.ts
│   │   └── swagger.ts
│   │
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── users.controller.ts
│   │   ├── coes.controller.ts
│   │   ├── clients.controller.ts
│   │   ├── mandates.controller.ts
│   │   ├── requirements.controller.ts
│   │   ├── mappings.controller.ts
│   │   ├── approvals.controller.ts
│   │   ├── discussion-logs.controller.ts
│   │   ├── lois.controller.ts
│   │   ├── notifications.controller.ts
│   │   ├── audit-events.controller.ts
│   │   └── dashboard.controller.ts
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── rbac.middleware.ts
│   │   ├── validation.middleware.ts
│   │   ├── error.middleware.ts
│   │   └── audit.middleware.ts
│   │
│   ├── routes/
│   │   ├── index.ts
│   │   ├── auth.routes.ts
│   │   ├── users.routes.ts
│   │   ├── coes.routes.ts
│   │   ├── clients.routes.ts
│   │   ├── mandates.routes.ts
│   │   ├── requirements.routes.ts
│   │   ├── mappings.routes.ts
│   │   ├── approvals.routes.ts
│   │   ├── lois.routes.ts
│   │   └── dashboard.routes.ts
│   │
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── users.service.ts
│   │   ├── coes.service.ts
│   │   ├── clients.service.ts
│   │   ├── mandates.service.ts
│   │   ├── requirements.service.ts
│   │   ├── mappings.service.ts
│   │   ├── approvals.service.ts
│   │   ├── lois.service.ts
│   │   ├── notifications.service.ts
│   │   ├── audit.service.ts
│   │   ├── dashboard.service.ts
│   │   └── candidate-proxy.service.ts    # Cross-service
│   │
│   ├── validators/
│   │   ├── auth.validator.ts
│   │   ├── user.validator.ts
│   │   ├── mandate.validator.ts
│   │   └── ...
│   │
│   ├── utils/
│   │   ├── logger.ts
│   │   ├── response.ts
│   │   └── id-generator.ts
│   │
│   ├── types/
│   │   └── index.ts
│   │
│   └── app.ts
│
├── prisma/
│   └── schema.prisma
│
├── tests/
│   ├── unit/
│   └── integration/
│
├── package.json
├── tsconfig.json
└── Dockerfile
```

### 7.3 Hiring Drive Service Structure

```
hiring-drive-service/
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   └── swagger.ts
│   │
│   ├── controllers/
│   │   ├── hiring-drives.controller.ts
│   │   ├── candidates.controller.ts
│   │   ├── candidate-selections.controller.ts
│   │   └── cfp-enrollments.controller.ts
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── validation.middleware.ts
│   │   └── error.middleware.ts
│   │
│   ├── models/
│   │   ├── hiring-drive.model.ts
│   │   ├── candidate.model.ts
│   │   ├── candidate-selection.model.ts
│   │   └── cfp-enrollment.model.ts
│   │
│   ├── routes/
│   │   ├── index.ts
│   │   ├── hiring-drives.routes.ts
│   │   ├── candidates.routes.ts
│   │   ├── internal.routes.ts    # Cross-service endpoints
│   │   └── cfp-enrollments.routes.ts
│   │
│   ├── services/
│   │   ├── hiring-drives.service.ts
│   │   ├── candidates.service.ts
│   │   ├── candidate-selections.service.ts
│   │   ├── cfp-enrollments.service.ts
│   │   └── mandate-proxy.service.ts    # Cross-service
│   │
│   ├── validators/
│   │   ├── hiring-drive.validator.ts
│   │   ├── candidate.validator.ts
│   │   └── ...
│   │
│   ├── utils/
│   │   ├── logger.ts
│   │   └── response.ts
│   │
│   ├── types/
│   │   └── index.ts
│   │
│   └── app.ts
│
├── tests/
│   ├── unit/
│   └── integration/
│
├── package.json
├── tsconfig.json
└── Dockerfile
```

---

## 8. Implementation Phases

### Phase 1: Foundation (Days 1-4)

#### Day 1: Project Setup
- Initialize monorepo structure
- Setup TypeScript configuration
- Configure ESLint, Prettier
- Create shared package with enums and types
- Setup Docker Compose for local development

#### Day 2: Database Setup
- Initialize Prisma for Mandate Service (PostgreSQL)
- Initialize Mongoose for Hiring Drive Service (MongoDB)
- Create all schemas
- Run initial migrations
- Setup database seeding scripts

#### Day 3: Mandate Service Auth
- Implement JWT-based authentication
- Setup Passport.js for Google OAuth
- Create auth middleware
- Implement RBAC middleware
- Create user management endpoints

#### Day 4: Hiring Drive Service Auth
- Setup JWT verification (shared with Mandate Service)
- Create auth middleware
- Implement service authentication for cross-service calls

### Phase 2: Core Entities (Days 5-10)

#### Days 5-6: Mandate Service Core
- COEs CRUD
- Clients CRUD
- Users CRUD (MIS Manager)

#### Days 7-8: Mandates & Requirements
- Mandates CRUD with workflow
- Requirements CRUD with code generation
- Client linkage

#### Days 9-10: Hiring Drive Service Core
- Hiring Drives CRUD
- Candidates CRUD
- Bulk import functionality
- Search and filtering

### Phase 3: Mapping Workflow (Days 11-15)

#### Days 11-12: Mappings Module
- Create mapping with line items
- Status workflow implementation
- Cross-service candidate lookup

#### Days 13-14: Approvals & Discussions
- Engineering approval workflow
- MIS confirmation
- Discussion logs with outcomes

#### Day 15: Integration
- Full mapping workflow testing
- Cross-service communication validation

### Phase 4: LOI & CFP (Days 16-18)

#### Days 16-17: LOIs Module
- Issue LOI
- Status tracking
- Cross-service candidate status updates

#### Day 18: CFP Enrollments
- Enrollment creation
- Status management

### Phase 5: Supporting Features (Days 19-21)

#### Day 19: Notifications
- Create notifications
- Read status tracking
- Real-time polling

#### Day 20: Audit Events
- Track all changes
- Entity history queries

#### Day 21: Dashboard Analytics
- KPI calculations
- Funnel data
- Cross-service aggregation

### Phase 6: Testing & Documentation (Days 22-25)

#### Days 22-23: Testing
- Unit tests for services
- Integration tests for endpoints
- Cross-service integration tests

#### Days 24-25: Documentation
- Swagger/OpenAPI docs for both services
- README with setup instructions
- Postman collection

---

## 9. API Gateway Configuration

### 9.1 Nginx Configuration

```nginx
# api-gateway/nginx.conf

upstream mandate_service {
  server mandate-service:3001;
}

upstream hiring_drive_service {
  server hiring-drive-service:3002;
}

server {
  listen 3000;
  
  # CORS
  add_header 'Access-Control-Allow-Origin' '$http_origin' always;
  add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, PATCH, DELETE, OPTIONS' always;
  add_header 'Access-Control-Allow-Headers' 'Authorization, Content-Type, X-Requested-With' always;
  
  if ($request_method = 'OPTIONS') {
    return 204;
  }

  # Mandate Service Routes
  location /api/auth {
    proxy_pass http://mandate_service;
  }
  
  location /api/users {
    proxy_pass http://mandate_service;
  }
  
  location /api/coes {
    proxy_pass http://mandate_service;
  }
  
  location /api/clients {
    proxy_pass http://mandate_service;
  }
  
  location /api/mandates {
    proxy_pass http://mandate_service;
  }
  
  location /api/requirements {
    proxy_pass http://mandate_service;
  }
  
  location /api/mappings {
    proxy_pass http:://mandate_service;
  }
  
  location /api/approvals {
    proxy_pass http://mandate_service;
  }
  
  location /api/discussionLogs {
    proxy_pass http://mandate_service;
  }
  
  location /api/lois {
    proxy_pass http://mandate_service;
  }
  
  location /api/notifications {
    proxy_pass http://mandate_service;
  }
  
  location /api/dashboard {
    proxy_pass http://mandate_service;
  }

  # Hiring Drive Service Routes
  location /api/hiringDrives {
    proxy_pass http://hiring_drive_service;
  }
  
  location /api/candidates {
    proxy_pass http://hiring_drive_service;
  }
  
  location /api/candidateSelections {
    proxy_pass http://hiring_drive_service;
  }
  
  location /api/cfpEnrollments {
    proxy_pass http://hiring_drive_service;
  }
}
```

---

## 10. Environment Variables

### 10.1 Mandate Service

```env
# mandate-service/.env

# Server
NODE_ENV=development
PORT=3001

# PostgreSQL
DATABASE_URL=postgresql://user:password@postgres:5432/mandate_db

# JWT
JWT_SECRET=your-jwt-secret-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# Hiring Drive Service
HIRING_DRIVE_SERVICE_URL=http://hiring-drive-service:3002
SERVICE_AUTH_TOKEN=service-to-service-auth-token

# Frontend
FRONTEND_URL=http://localhost:5173
CORS_ORIGIN=http://localhost:5173
```

### 10.2 Hiring Drive Service

```env
# hiring-drive-service/.env

# Server
NODE_ENV=development
PORT=3002

# MongoDB
MONGODB_URI=mongodb://mongo:27017/hiring_drive_db

# JWT (same as Mandate Service)
JWT_SECRET=your-jwt-secret-key

# Mandate Service
MANDATE_SERVICE_URL=http://mandate-service:3001
SERVICE_AUTH_TOKEN=service-to-service-auth-token

# CORS
CORS_ORIGIN=http://localhost:5173
```

### 10.3 Docker Compose

```yaml
# docker-compose.yml

version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
      POSTGRES_DB: mandate_db
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  mongo:
    image: mongo:6
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

  mandate-service:
    build: ./services/mandate-service
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=development
      - DATABASE_URL=postgresql://user:password@postgres:5432/mandate_db
      - JWT_SECRET=${JWT_SECRET}
      - HIRING_DRIVE_SERVICE_URL=http://hiring-drive-service:3002
      - SERVICE_AUTH_TOKEN=${SERVICE_AUTH_TOKEN}
    depends_on:
      - postgres

  hiring-drive-service:
    build: ./services/hiring-drive-service
    ports:
      - "3002:3002"
    environment:
      - NODE_ENV=development
      - MONGODB_URI=mongodb://mongo:27017/hiring_drive_db
      - JWT_SECRET=${JWT_SECRET}
      - MANDATE_SERVICE_URL=http://mandate-service:3001
      - SERVICE_AUTH_TOKEN=${SERVICE_AUTH_TOKEN}
    depends_on:
      - mongo

  api-gateway:
    build: ./api-gateway
    ports:
      - "3000:3000"
    depends_on:
      - mandate-service
      - hiring-drive-service

volumes:
  postgres_data:
  mongo_data:
```

---

## 11. Postman Collection

### 11.1 Collection Structure

```
BLuprintAI API/
├── Auth/
│   ├── Login (Mandate Service)
│   ├── Google SSO (Mandate Service)
│   ├── Logout
│   └── Refresh Token
│
├── Mandate Service/
│   ├── Users/
│   ├── COEs/
│   ├── Clients/
│   ├── Mandates/
│   ├── Requirements/
│   ├── Mappings/
│   ├── Approvals/
│   ├── Discussion Logs/
│   ├── LOIs/
│   ├── Notifications/
│   └── Dashboard/
│
└── Hiring Drive Service/
    ├── Hiring Drives/
    ├── Candidates/
    ├── Candidate Selections/
    └── CFP Enrollments/
```

### 11.2 Environment Variables

```
{{baseUrl}} = http://localhost:3000/api
{{token}} = <JWT token from login>
```

---

## 12. Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| Cross-service data consistency | High | Implement idempotent operations; use saga pattern for critical flows |
| Service availability | Medium | Implement retry logic with exponential backoff |
| Candidate ID reference integrity | High | Store MongoDB ObjectId as string in PostgreSQL; validate before operations |
| Performance on cross-service calls | Medium | Implement caching layer; use bulk endpoints |
| Deployment complexity | Medium | Use Docker Compose for local; Kubernetes for production |

---

## 13. Success Criteria

1. **Authentication**: Users can login with credentials and Google SSO
2. **RBAC**: Role-based access control works correctly across both services
3. **CRUD Operations**: All entities support Create, Read, Update, Delete
4. **Cross-Service Communication**: Services communicate correctly for candidate lookups
5. **Workflows**: Mapping approval workflow functions correctly
6. **Dashboard**: Dashboard shows accurate KPIs with cross-service data aggregation
7. **API Documentation**: Swagger docs complete for both services
8. **Postman Collection**: Collection covers all endpoints
9. **Test Coverage**: Minimum 80% test coverage
10. **Frontend Integration**: All frontend features work with backend APIs

---

## 14. Next Steps

1. **Confirm this plan** with stakeholders
2. **Initialize monorepo structure**
3. **Setup databases** (PostgreSQL + MongoDB)
4. **Implement Phase 1** (Foundation - both services)
5. **Continue with subsequent phases**

---

**WAITING FOR CONFIRMATION**: Please review this microservices architecture plan. The key changes from the original:

1. **Two separate services** with dedicated databases
2. **Mandate Service** handles all PostgreSQL data
3. **Hiring Drive Service** handles all MongoDB data (Candidates, Drives)
4. **Cross-service communication** via REST APIs
5. **API Gateway** for unified frontend access

Do you want to proceed with this architecture, or would you like any modifications?