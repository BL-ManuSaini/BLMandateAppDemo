# BLuprintAI Backend Implementation Plan

## Executive Summary

This document outlines the comprehensive backend implementation plan for BLuprintAI, a Fellowship Intelligence Platform that manages candidate mapping across 50+ partner COEs for 500+ corporate mandates. The backend will be built using **Node.js**, **MongoDB** (for candidate details), and **PostgreSQL** (for all other data).

---

## 1. Requirements Analysis

### 1.1 Business Context

The platform manages the LOI (Letter of Intent) journey:
1. **Mandate Creation** → Companies create mandates for hiring
2. **Requirements Definition** → Specific position requirements under mandates
3. **Candidate Pool** → COEs provide candidate data
4. **Mapping Process** → Candidates mapped to requirements through approval workflows
5. **Discussion Phase** → COE coordinators discuss with candidates
6. **LOI Issuance** → Letters of Intent sent to candidates
7. **CFP Enrollment** → Career Foundation Program enrollment

### 1.2 User Roles & RBAC

| Role | Permissions |
|------|-------------|
| **MIS_MANAGER** | Full system access, user management, final approval authority |
| **ACCOUNT_MANAGER** | Create mandates/requirements, view dashboards |
| **COE_LAB_HEAD** | Create hiring drives, import candidates, create mappings, issue LOIs |
| **HEAD_OF_ENGINEERING** | Engineering approval of mappings |
| **COE_COORDINATOR** | Conduct discussions, update candidate status |

### 1.3 Data Distribution

- **MongoDB**: Candidate details (flexible schema, document-based)
- **PostgreSQL**: All other entities (relational data with ACID compliance)

---

## 2. Technology Stack

### 2.1 Core Technologies

| Component | Technology | Purpose |
|-----------|------------|---------|
| Runtime | Node.js 18+ | JavaScript runtime |
| Framework | Express.js | REST API framework |
| Primary Database | PostgreSQL 15+ | Relational data |
| Secondary Database | MongoDB 6+ | Candidate documents |
| ORM (PostgreSQL) | Prisma | Type-safe database access |
| ODM (MongoDB) | Mongoose | Schema validation |
| Authentication | Passport.js + JWT | Auth strategies |
| Validation | Zod | Request validation |
| Logging | Winston | Structured logging |
| Testing | Jest + Supertest | Unit & integration tests |

### 2.2 Infrastructure

| Component | Technology |
|-----------|------------|
| API Documentation | Swagger/OpenAPI |
| Process Manager | PM2 |
| Environment | Docker + Docker Compose |
| CI/CD | GitHub Actions |

---

## 3. Database Schema Design

### 3.1 PostgreSQL Schema (Relational Data)

#### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255), -- NULL for Google SSO users
  google_id VARCHAR(255) UNIQUE, -- For Google SSO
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

#### Hiring Drives
```sql
CREATE TABLE hiring_drives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coe_id UUID REFERENCES coes(id),
  drive_name VARCHAR(255),
  drive_date DATE,
  venue VARCHAR(255),
  tech_covered TEXT[],
  coordinator_id UUID REFERENCES users(id),
  notes TEXT,
  status VARCHAR(20) DEFAULT 'planned' CHECK (status IN ('planned', 'completed', 'cancelled')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_drives_coe ON hiring_drives(coe_id);
```

#### Candidate Selections (Link Table)
```sql
CREATE TABLE candidate_selections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hiring_drive_id UUID REFERENCES hiring_drives(id),
  candidate_id VARCHAR(255) NOT NULL, -- MongoDB ObjectId as string
  selection_status VARCHAR(50),
  scores JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_selections_drive ON candidate_selections(hiring_drive_id);
CREATE INDEX idx_selections_candidate ON candidate_selections(candidate_id);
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
  candidate_id VARCHAR(255) NOT NULL, -- MongoDB ObjectId as string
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
  candidate_id VARCHAR(255) NOT NULL, -- MongoDB ObjectId as string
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

#### CFP Enrollments
```sql
CREATE TABLE cfp_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id VARCHAR(255) NOT NULL, -- MongoDB ObjectId as string
  coe_id UUID REFERENCES coes(id),
  requirement_id UUID REFERENCES requirements(id),
  started_at TIMESTAMP,
  status VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_cfp_candidate ON cfp_enrollments(candidate_id);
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

### 3.2 MongoDB Schema (Candidate Data)

```javascript
// Candidate Schema
const candidateSchema = new mongoose.Schema({
  coeId: { type: Number, required: true, index: true },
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
  timestamps: true,
  collection: 'candidates'
});

// Indexes
candidateSchema.index({ coeId: 1, status: 1 });
candidateSchema.index({ email: 1 }, { unique: true });
candidateSchema.index({ status: 1 });
candidateSchema.index({ skills: 1 });
```

---

## 4. ENUMs and Constants

### 4.1 Backend ENUMs (TypeScript/Zod)

```typescript
// enums/index.ts

export const UserRole = {
  MIS_MANAGER: 'MIS_MANAGER',
  ACCOUNT_MANAGER: 'ACCOUNT_MANAGER',
  COE_LAB_HEAD: 'COE_LAB_HEAD',
  HEAD_OF_ENGINEERING: 'HEAD_OF_ENGINEERING',
  COE_COORDINATOR: 'COE_COORDINATOR',
} as const;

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

export const DriveStatus = {
  PLANNED: 'planned',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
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

// Dropdown Options (from frontend)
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

### 5.1 Authentication Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register new user (admin only) | Admin |
| POST | `/auth/login` | Email/password login | Public |
| POST | `/auth/google` | Google SSO callback | Public |
| POST | `/auth/logout` | Logout user | Auth |
| GET | `/auth/me` | Get current user | Auth |
| POST | `/auth/refresh` | Refresh access token | Auth |
| POST | `/auth/forgot-password` | Request password reset | Public |
| POST | `/auth/reset-password` | Reset password with token | Public |

### 5.2 Users Endpoints

| Method | Endpoint | Description | Auth | Roles |
|--------|----------|-------------|------|-------|
| GET | `/users` | List all users | Auth | MIS_MANAGER |
| GET | `/users/:id` | Get user by ID | Auth | All |
| PATCH | `/users/:id` | Update user | Auth | MIS_MANAGER or Self |
| DELETE | `/users/:id` | Deactivate user | Auth | MIS_MANAGER |

### 5.3 COEs Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/coes` | List all COEs | Auth |
| GET | `/coes/:id` | Get COE by ID | Auth |
| POST | `/coes` | Create COE | Auth (MIS_MANAGER) |
| PATCH | `/coes/:id` | Update COE | Auth (MIS_MANAGER) |
| DELETE | `/coes/:id` | Delete COE | Auth (MIS_MANAGER) |

### 5.4 Clients Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/clients` | List all clients | Auth |
| GET | `/clients/:id` | Get client by ID | Auth |
| POST | `/clients` | Create client | Auth (MIS_MANAGER, ACCOUNT_MANAGER) |
| PATCH | `/clients/:id` | Update client | Auth (MIS_MANAGER, ACCOUNT_MANAGER) |

### 5.5 Mandates Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/mandates` | List mandates (filterable) | Auth |
| GET | `/mandates/:id` | Get mandate by ID | Auth |
| POST | `/mandates` | Create mandate | Auth (MIS_MANAGER, ACCOUNT_MANAGER) |
| PATCH | `/mandates/:id` | Update mandate | Auth (MIS_MANAGER, ACCOUNT_MANAGER) |
| DELETE | `/mandates/:id` | Soft delete mandate | Auth (MIS_MANAGER) |

### 5.6 Requirements Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/requirements` | List requirements (filterable) | Auth |
| GET | `/requirements/:id` | Get requirement by ID | Auth |
| POST | `/requirements` | Create requirement | Auth (MIS_MANAGER, ACCOUNT_MANAGER, COE_LAB_HEAD) |
| PATCH | `/requirements/:id` | Update requirement | Auth (MIS_MANAGER, ACCOUNT_MANAGER) |
| DELETE | `/requirements/:id` | Soft delete requirement | Auth (MIS_MANAGER) |

### 5.7 Hiring Drives Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/hiringDrives` | List hiring drives | Auth |
| GET | `/hiringDrives/:id` | Get drive by ID | Auth |
| POST | `/hiringDrives` | Create hiring drive | Auth (MIS_MANAGER, COE_LAB_HEAD) |
| PATCH | `/hiringDrives/:id` | Update drive | Auth (MIS_MANAGER, COE_LAB_HEAD) |
| DELETE | `/hiringDrives/:id` | Cancel drive | Auth (MIS_MANAGER) |

### 5.8 Candidates Endpoints (MongoDB)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/candidates` | List candidates (filterable) | Auth |
| GET | `/candidates/:id` | Get candidate by ID | Auth |
| POST | `/candidates` | Create candidate | Auth (MIS_MANAGER, COE_LAB_HEAD) |
| PATCH | `/candidates/:id` | Update candidate | Auth (MIS_MANAGER, COE_LAB_HEAD, COE_COORDINATOR) |
| DELETE | `/candidates/:id` | Soft delete candidate | Auth (MIS_MANAGER) |
| POST | `/candidates/import` | Bulk import candidates | Auth (MIS_MANAGER, COE_LAB_HEAD) |
| GET | `/candidates/export` | Export candidates CSV | Auth |

### 5.9 Mappings Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/mappings` | List mappings (filterable) | Auth (MIS_MANAGER, COE_LAB_HEAD) |
| GET | `/mappings/:id` | Get mapping by ID with line items | Auth |
| POST | `/mappings` | Create mapping (Draft) | Auth (MIS_MANAGER, COE_LAB_HEAD) |
| PATCH | `/mappings/:id` | Update mapping status | Auth (role-based) |
| DELETE | `/mappings/:id` | Delete mapping | Auth (MIS_MANAGER) |

### 5.10 Mapping Line Items Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/mappingLineItems` | List all line items | Auth |
| GET | `/mappingLineItems?mappingId=X` | Get line items by mapping | Auth |
| POST | `/mappingLineItems` | Create line item | Auth (MIS_MANAGER, COE_LAB_HEAD) |
| DELETE | `/mappingLineItems/:id` | Remove line item | Auth (MIS_MANAGER, COE_LAB_HEAD) |

### 5.11 Approvals Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/approvals` | List approvals (filterable) | Auth |
| GET | `/approvals?mappingId=X` | Get approvals by mapping | Auth |
| POST | `/approvals` | Create approval decision | Auth (role-based) |

### 5.12 Discussion Logs Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/discussionLogs` | List discussions (filterable) | Auth |
| POST | `/discussionLogs` | Log discussion outcome | Auth (MIS_MANAGER, COE_COORDINATOR) |

### 5.13 LOIs Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/lois` | List LOIs (filterable) | Auth |
| GET | `/lois/:id` | Get LOI by ID | Auth |
| POST | `/lois` | Issue LOI | Auth (MIS_MANAGER, COE_LAB_HEAD) |
| PATCH | `/lois/:id` | Update LOI status (mark signed) | Auth (MIS_MANAGER, COE_LAB_HEAD) |

### 5.14 Notifications Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/notifications` | List user notifications | Auth |
| PATCH | `/notifications/:id` | Mark as read | Auth |

### 5.15 Audit Events Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/auditEvents` | List audit events (admin) | Auth (MIS_MANAGER) |
| GET | `/auditEvents?entityId=X` | Get entity history | Auth |

### 5.16 Dashboard/Analytics Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/dashboard/stats` | Get dashboard KPIs | Auth |
| GET | `/dashboard/funnel` | Get mandate pipeline funnel | Auth |
| GET | `/dashboard/coe-performance` | Get COE performance scores | Auth |
| GET | `/dashboard/tech-distribution` | Get tech domain distribution | Auth |

---

## 6. Project Structure

```
BLuprintAIBackend/
├── src/
│   ├── config/
│   │   ├── index.ts           # Main config
│   │   ├── database.ts        # DB connections
│   │   ├── passport.ts        # Auth strategies
│   │   └── swagger.ts         # API docs config
│   │
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── users.controller.ts
│   │   ├── coes.controller.ts
│   │   ├── clients.controller.ts
│   │   ├── mandates.controller.ts
│   │   ├── requirements.controller.ts
│   │   ├── hiringDrives.controller.ts
│   │   ├── candidates.controller.ts
│   │   ├── mappings.controller.ts
│   │   ├── mappingLineItems.controller.ts
│   │   ├── approvals.controller.ts
│   │   ├── discussionLogs.controller.ts
│   │   ├── lois.controller.ts
│   │   ├── notifications.controller.ts
│   │   ├── auditEvents.controller.ts
│   │   └── dashboard.controller.ts
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts      # JWT verification
│   │   ├── rbac.middleware.ts      # Role-based access
│   │   ├── validation.middleware.ts # Request validation
│   │   ├── error.middleware.ts      # Error handling
│   │   └── audit.middleware.ts      # Audit logging
│   │
│   ├── models/
│   │   ├── postgres/            # Prisma models
│   │   │   ├── user.model.ts
│   │   │   ├── coe.model.ts
│   │   │   ├── client.model.ts
│   │   │   ├── mandate.model.ts
│   │   │   ├── requirement.model.ts
│   │   │   ├── hiringDrive.model.ts
│   │   │   ├── mapping.model.ts
│   │   │   ├── approval.model.ts
│   │   │   ├── loi.model.ts
│   │   │   └── ...
│   │   │
│   │   └── mongo/               # Mongoose models
│   │       └── candidate.model.ts
│   │
│   ├── routes/
│   │   ├── index.ts             # Route aggregator
│   │   ├── auth.routes.ts
│   │   ├── users.routes.ts
│   │   ├── coes.routes.ts
│   │   ├── clients.routes.ts
│   │   ├── mandates.routes.ts
│   │   ├── requirements.routes.ts
│   │   ├── hiringDrives.routes.ts
│   │   ├── candidates.routes.ts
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
│   │   ├── hiringDrives.service.ts
│   │   ├── candidates.service.ts
│   │   ├── mappings.service.ts
│   │   ├── approvals.service.ts
│   │   ├── lois.service.ts
│   │   ├── notifications.service.ts
│   │   ├── audit.service.ts
│   │   └── dashboard.service.ts
│   │
│   ├── validators/
│   │   ├── auth.validator.ts
│   │   ├── user.validator.ts
│   │   ├── candidate.validator.ts
│   │   ├── mandate.validator.ts
│   │   └── ...
│   │
│   ├── utils/
│   │   ├── logger.ts
│   │   ├── response.ts
│   │   ├── idGenerator.ts
│   │   └── queryBuilder.ts
│   │
│   ├── types/
│   │   ├── express.d.ts         # Express extensions
│   │   └── index.ts             # Shared types
│   │
│   ├── app.ts                   # Express app setup
│   └── server.ts                # Server entry point
│
├── prisma/
│   └── schema.prisma            # Prisma schema for PostgreSQL
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── setup.ts
│
├── .env.example
├── .env
├── package.json
├── tsconfig.json
├── docker-compose.yml
├── Dockerfile
└── README.md
```

---

## 7. Implementation Phases

### Phase 1: Foundation (Days 1-3)
1. **Project Setup**
   - Initialize Node.js project with TypeScript
   - Configure ESLint, Prettier
   - Setup Jest for testing
   - Create Docker Compose for local development

2. **Database Setup**
   - Initialize Prisma for PostgreSQL
   - Create MongoDB connection with Mongoose
   - Define all schemas (Prisma + Mongoose)
   - Run initial migrations

3. **Authentication System**
   - Implement JWT-based authentication
   - Setup Passport.js for Google OAuth
   - Create auth middleware
   - Implement RBAC middleware

### Phase 2: Core Entities (Days 4-7)
1. **Users Module**
   - CRUD operations
   - Role management
   - COE scope assignment

2. **COEs Module**
   - CRUD operations
   - Student count tracking

3. **Clients Module**
   - CRUD operations
   - Account owner assignment

4. **Mandates Module**
   - CRUD operations
   - Status workflow
   - Client linkage

### Phase 3: Requirements & Candidates (Days 8-11)
1. **Requirements Module**
   - CRUD operations
   - Requirement code generation
   - Mandate linkage

2. **Hiring Drives Module**
   - CRUD operations
   - COE linkage

3. **Candidates Module (MongoDB)**
   - CRUD operations
   - Bulk import
   - Status workflow
   - Search & filtering

### Phase 4: Mapping Workflow (Days 12-16)
1. **Mappings Module**
   - Create/Update/Delete
   - Status workflow
   - Line items management

2. **Approvals Module**
   - Engineering approval
   - MIS confirmation
   - Revision requests

3. **Discussion Logs Module**
   - Log outcomes
   - Follow-up tracking

### Phase 5: LOI & CFP (Days 17-19)
1. **LOIs Module**
   - Issue LOI
   - Track signing
   - Document management

2. **CFP Enrollments**
   - Enrollment tracking
   - Status updates

### Phase 6: Notifications & Audit (Days 20-21)
1. **Notifications Module**
   - Create notifications
   - Mark as read
   - Real-time polling

2. **Audit Events Module**
   - Track all changes
   - Entity history

### Phase 7: Dashboard & Analytics (Days 22-24)
1. **Dashboard Endpoints**
   - KPI calculations
   - Funnel data
   - COE performance
   - Tech distribution

### Phase 8: Testing & Documentation (Days 25-28)
1. **Testing**
   - Unit tests for services
   - Integration tests for endpoints
   - E2E tests for critical flows

2. **Documentation**
   - Swagger/OpenAPI docs
   - README with setup instructions
   - Postman collection

---

## 8. Security Considerations

### 8.1 Authentication & Authorization
- JWT tokens with short expiry (15 min access, 7 days refresh)
- Password hashing with bcrypt (12 rounds)
- Google OAuth 2.0 integration
- Role-based access control middleware

### 8.2 Data Protection
- Input validation with Zod
- SQL injection prevention via Prisma
- NoSQL injection prevention via Mongoose
- CORS configuration
- Rate limiting (express-rate-limit)

### 8.3 API Security
- Helmet.js for security headers
- Request payload size limits
- Authentication required on all routes except public ones
- Role-based authorization for sensitive operations

---

## 9. Postman Collection Structure

### 9.1 Collection Folders

```
BLuprintAI API/
├── Auth/
│   ├── Login
│   ├── Google SSO
│   ├── Logout
│   ├── Refresh Token
│   └── Get Current User
│
├── Users/
│   ├── List Users
│   ├── Get User
│   ├── Create User
│   └── Update User
│
├── COEs/
│   ├── List COEs
│   ├── Get COE
│   ├── Create COE
│   └── Update COE
│
├── Clients/
│   ├── List Clients
│   ├── Get Client
│   ├── Create Client
│   └── Update Client
│
├── Mandates/
│   ├── List Mandates
│   ├── Get Mandate
│   ├── Create Mandate
│   └── Update Mandate
│
├── Requirements/
│   ├── List Requirements
│   ├── Get Requirement
│   ├── Create Requirement
│   └── Update Requirement
│
├── Hiring Drives/
│   ├── List Drives
│   ├── Get Drive
│   ├── Create Drive
│   └── Update Drive
│
├── Candidates/
│   ├── List Candidates
│   ├── Get Candidate
│   ├── Create Candidate
│   ├── Update Candidate
│   ├── Import Candidates
│   └── Export Candidates
│
├── Mappings/
│   ├── List Mappings
│   ├── Get Mapping
│   ├── Create Mapping
│   ├── Update Mapping Status
│   └── Delete Mapping
│
├── Approvals/
│   ├── List Approvals
│   ├── Create Approval
│   └── Get Mapping Approvals
│
├── Discussions/
│   ├── List Discussions
│   └── Log Discussion
│
├── LOIs/
│   ├── List LOIs
│   ├── Issue LOI
│   └── Mark Signed
│
├── Notifications/
│   ├── List Notifications
│   └── Mark as Read
│
└── Dashboard/
    ├── Get Stats
    ├── Get Funnel
    ├── Get COE Performance
    └── Get Tech Distribution
```

### 9.2 Environment Variables

```
{{baseUrl}} = https://bluprint-ai.onrender.com/api
{{token}} = <JWT token from login>
```

---

## 10. Environment Variables

```env
# Server
NODE_ENV=development
PORT=3001

# PostgreSQL
DATABASE_URL=postgresql://user:password@localhost:5432/bluprintai

# MongoDB
MONGODB_URI=mongodb://localhost:27017/bluprintai

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3001/auth/google/callback

# Frontend
FRONTEND_URL=http://localhost:5173

# CORS
CORS_ORIGIN=http://localhost:5173
```

---

## 11. Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| Data inconsistency between PostgreSQL and MongoDB | High | Use transaction-like patterns; implement data sync checks |
| Google SSO integration complexity | Medium | Start with credentials auth; add Google later |
| Large candidate imports | Medium | Implement chunked processing; background jobs |
| Status workflow violations | High | Implement state machine validation |
| Performance with complex joins | Medium | Proper indexing; query optimization |

---

## 12. Success Criteria

1. **Authentication**: Users can login with credentials and Google SSO
2. **RBAC**: Role-based access control works correctly for all endpoints
3. **CRUD Operations**: All entities support Create, Read, Update, Delete
4. **Workflows**: Mapping approval workflow functions correctly
5. **Dashboard**: Dashboard shows accurate KPIs and statistics
6. **API Documentation**: Swagger docs are complete and accurate
7. **Postman Collection**: Collection covers all endpoints with example requests
8. **Test Coverage**: Minimum 80% test coverage
9. **Frontend Integration**: All frontend features work with backend APIs

---

## 13. Next Steps

1. **Confirm this plan** with stakeholders
2. **Initialize project structure**
3. **Setup databases** (PostgreSQL + MongoDB)
4. **Implement Phase 1** (Foundation)
5. **Continue with subsequent phases**

---

**WAITING FOR CONFIRMATION**: Please review this implementation plan and confirm if you want to proceed with this approach, or suggest any modifications.