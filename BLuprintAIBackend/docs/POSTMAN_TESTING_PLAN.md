# Postman API Testing Plan

## Overview

This document provides a comprehensive testing plan for the BLuprint AI Backend microservices. The system consists of two microservices:

1. **Mandate Service** (Port 3001) - PostgreSQL/Prisma-based service for mandates, requirements, clients, COEs, etc.
2. **Hiring Drive Service** (Port 3002) - MongoDB/Mongoose-based service for candidates, hiring drives, and CFP enrollments.

## Prerequisites

### Environment Setup

1. Ensure both services are running:
   ```bash
   # Terminal 1 - Mandate Service
   cd services/mandate-service
   npm run dev

   # Terminal 2 - Hiring Drive Service
   cd services/hiring-drive-service
   npm run dev
   ```

2. Verify databases are connected:
   - PostgreSQL: `postgresql://postgres:postgres@localhost:5432/bluprint_mandate`
   - MongoDB: `mongodb://localhost:27017/bluprint_hiring_drive`

### Postman Environment Variables

Create a Postman environment with the following variables:

| Variable | Initial Value | Description |
|----------|---------------|-------------|
| `mandate_url` | `http://localhost:3001/api` | Mandate Service base URL |
| `hiring_url` | `http://localhost:3002/api` | Hiring Drive Service base URL |
| `auth_token` | (leave empty) | JWT token obtained after login |
| `refresh_token` | (leave empty) | Refresh token obtained after login |
| `user_id` | (leave empty) | Current user ID |
| `service_auth` | `internal-service-auth-token` | Service-to-service auth token |

---

## Testing Sequence

### Phase 1: Authentication & User Management

#### 1.1 Register User
```http
POST {{mandate_url}}/auth/register
Content-Type: application/json

{
  "name": "Test MIS Manager",
  "email": "testmis@test.com",
  "password": "Test@123",
  "role": "MIS_MANAGER"
}
```
**Expected:** 201 Created with user object and tokens
**Save:** `auth_token`, `refresh_token`, `user_id`

#### 1.2 Login
```http
POST {{mandate_url}}/auth/login
Content-Type: application/json

{
  "email": "testmis@test.com",
  "password": "Test@123"
}
```
**Expected:** 200 OK with user object and tokens
**Save:** `auth_token`, `refresh_token`, `user_id`

#### 1.3 Get Current User
```http
GET {{mandate_url}}/auth/me
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with current user profile

#### 1.4 Refresh Token
```http
POST {{mandate_url}}/auth/refresh
Content-Type: application/json

{
  "refreshToken": "{{refresh_token}}"
}
```
**Expected:** 200 OK with new access token

#### 1.5 Logout
```http
POST {{mandate_url}}/auth/logout
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with success message

---

### Phase 2: User Management (MIS Manager Role Required)

#### 2.1 List Users
```http
GET {{mandate_url}}/users
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of users

#### 2.2 Get User by ID
```http
GET {{mandate_url}}/users/{{user_id}}
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with user object

#### 2.3 Create User (MIS Manager only)
```http
POST {{mandate_url}}/users
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "name": "New User",
  "email": "newuser@test.com",
  "password": "NewUser@123",
  "role": "COE_COORDINATOR"
}
```
**Expected:** 201 Created with new user object

#### 2.4 Update User
```http
PATCH {{mandate_url}}/users/{{user_id}}
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "name": "Updated Name"
}
```
**Expected:** 200 OK with updated user object

---

### Phase 3: COEs (Centers of Excellence)

#### 3.1 List COEs
```http
GET {{mandate_url}}/coes
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of COEs

#### 3.2 Create COE (MIS Manager only)
```http
POST {{mandate_url}}/coes
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "name": "COE Bangalore",
  "location": "Bangalore, Karnataka",
  "description": "Center of Excellence in Bangalore"
}
```
**Expected:** 201 Created with new COE object
**Save:** `coe_id`

#### 3.3 Get COE by ID
```http
GET {{mandate_url}}/coes/{{coe_id}}
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with COE object

#### 3.4 Update COE
```http
PATCH {{mandate_url}}/coes/{{coe_id}}
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "description": "Updated COE description"
}
```
**Expected:** 200 OK with updated COE

---

### Phase 4: Clients

#### 4.1 List Clients
```http
GET {{mandate_url}}/clients
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of clients

#### 4.2 Create Client (MIS Manager, Account Manager)
```http
POST {{mandate_url}}/clients
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "name": "Acme Corporation",
  "industry": "Technology",
  "contactPerson": "John Doe",
  "contactEmail": "john@acme.com",
  "contactPhone": "+91-9876543210",
  "address": "Tech Park, Bangalore"
}
```
**Expected:** 201 Created with new client object
**Save:** `client_id`

#### 4.3 Get Client by ID
```http
GET {{mandate_url}}/clients/{{client_id}}
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with client object

#### 4.4 Update Client
```http
PATCH {{mandate_url}}/clients/{{client_id}}
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "industry": "Software Development"
}
```
**Expected:** 200 OK with updated client

---

### Phase 5: Mandates

#### 5.1 List Mandates
```http
GET {{mandate_url}}/mandates
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of mandates

#### 5.2 Get Mandate Statistics
```http
GET {{mandate_url}}/mandates/stats
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with statistics object

#### 5.3 Create Mandate
```http
POST {{mandate_url}}/mandates
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "clientId": "{{client_id}}",
  "companyName": "Acme Corp",
  "description": "Software Development Mandate",
  "startDate": "2026-01-01",
  "endDate": "2026-12-31",
  "status": "active"
}
```
**Expected:** 201 Created with new mandate object
**Save:** `mandate_id`

#### 5.4 Get Mandates by Client
```http
GET {{mandate_url}}/mandates/client/{{client_id}}
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of mandates for the client

#### 5.5 Get Mandate by ID
```http
GET {{mandate_url}}/mandates/{{mandate_id}}
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with mandate object

#### 5.6 Update Mandate
```http
PATCH {{mandate_url}}/mandates/{{mandate_id}}
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "status": "active"
}
```
**Expected:** 200 OK with updated mandate

---

### Phase 6: Requirements

#### 6.1 List Requirements
```http
GET {{mandate_url}}/requirements
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of requirements

#### 6.2 Get Requirement Statistics
```http
GET {{mandate_url}}/requirements/stats
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with statistics object

#### 6.3 Create Requirement
```http
POST {{mandate_url}}/requirements
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "mandateId": "{{mandate_id}}",
  "title": "Senior Software Engineer",
  "description": "Looking for experienced software engineer",
  "techStack": ["JavaScript", "Node.js", "React"],
  "openPositions": 5,
  "filledPositions": 0,
  "salaryRange": "15-25 LPA",
  "location": "Bangalore",
  "status": "active"
}
```
**Expected:** 201 Created with new requirement object
**Save:** `requirement_id`

#### 6.4 Get Requirements by Mandate
```http
GET {{mandate_url}}/requirements/mandate/{{mandate_id}}
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of requirements for the mandate

#### 6.5 Get Requirement by ID
```http
GET {{mandate_url}}/requirements/{{requirement_id}}
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with requirement object

---

### Phase 7: Mappings

#### 7.1 List Mappings
```http
GET {{mandate_url}}/mappings
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of mappings

#### 7.2 Get Mapping Statistics
```http
GET {{mandate_url}}/mappings/stats
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with statistics object

#### 7.3 Create Mapping
```http
POST {{mandate_url}}/mappings
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "requirementId": "{{requirement_id}}",
  "coeId": "{{coe_id}}",
  "status": "pending"
}
```
**Expected:** 201 Created with new mapping object
**Save:** `mapping_id`

#### 7.4 Get Mappings by Requirement
```http
GET {{mandate_url}}/mappings/requirement/{{requirement_id}}
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of mappings

#### 7.5 Add Line Item to Mapping
```http
POST {{mandate_url}}/mappings/{{mapping_id}}/line-items
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "title": "Training Batch 1",
  "description": "First training batch for this mapping",
  "targetCount": 10,
  "filledCount": 0
}
```
**Expected:** 200 OK with updated mapping
**Save:** `line_item_id`

---

### Phase 8: Approvals

#### 8.1 List Approvals
```http
GET {{mandate_url}}/approvals
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of approvals

#### 8.2 Get Approval Statistics
```http
GET {{mandate_url}}/approvals/stats
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with statistics object

#### 8.3 Create Approval
```http
POST {{mandate_url}}/approvals
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "mappingId": "{{mapping_id}}",
  "approverId": "{{user_id}}",
  "status": "pending",
  "comments": "Pending approval from management"
}
```
**Expected:** 201 Created with new approval object
**Save:** `approval_id`

#### 8.4 Get Approvals by Mapping
```http
GET {{mandate_url}}/approvals/mapping/{{mapping_id}}
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of approvals

---

### Phase 9: LOIs (Letters of Intent)

#### 9.1 List LOIs
```http
GET {{mandate_url}}/lois
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of LOIs

#### 9.2 Get LOI Statistics
```http
GET {{mandate_url}}/lois/stats
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with statistics object

#### 9.3 Create LOI
```http
POST {{mandate_url}}/lois
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "candidateId": "candidate-uuid-from-hiring-service",
  "requirementId": "{{requirement_id}}",
  "status": "draft",
  "salaryOffered": "20 LPA",
  "joiningDate": "2026-02-01"
}
```
**Expected:** 201 Created with new LOI object
**Save:** `loi_id`

#### 9.4 Mark LOI as Signed
```http
POST {{mandate_url}}/lois/{{loi_id}}/sign
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "signedAt": "2026-01-15T10:00:00Z"
}
```
**Expected:** 200 OK with updated LOI

---

### Phase 10: Notifications

#### 10.1 List Notifications
```http
GET {{mandate_url}}/notifications
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of notifications

#### 10.2 Get Notification Statistics
```http
GET {{mandate_url}}/notifications/stats
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with statistics object

#### 10.3 Get Notifications by User
```http
GET {{mandate_url}}/notifications/user/{{user_id}}
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of user's notifications

#### 10.4 Get Unread Count
```http
GET {{mandate_url}}/notifications/user/{{user_id}}/unread-count
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with unread count

#### 10.5 Mark All as Read
```http
PATCH {{mandate_url}}/notifications/user/{{user_id}}/read-all
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with success message

---

### Phase 11: Discussion Logs

#### 11.1 List Discussion Logs
```http
GET {{mandate_url}}/discussion-logs
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of discussion logs

#### 11.2 Get Discussion Log Statistics
```http
GET {{mandate_url}}/discussion-logs/stats
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with statistics object

#### 11.3 Create Discussion Log
```http
POST {{mandate_url}}/discussion-logs
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "mappingLineItemId": "{{line_item_id}}",
  "discussionDate": "2026-01-20",
  "summary": "Discussed candidate progress",
  "followUpRequired": true,
  "followUpDate": "2026-01-25"
}
```
**Expected:** 201 Created with new discussion log
**Save:** `discussion_log_id`

#### 11.4 Get Follow-ups Due Today
```http
GET {{mandate_url}}/discussion-logs/follow-ups/today
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of discussion logs

---

### Phase 12: Dashboard (Mandate Service)

#### 12.1 Get Dashboard Statistics
```http
GET {{mandate_url}}/dashboard/stats
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with comprehensive statistics including cross-service candidate data

#### 12.2 Get LOI Insights
```http
GET {{mandate_url}}/dashboard/loi-insights
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with LOI insights

#### 12.3 Get Mandates by Client
```http
GET {{mandate_url}}/dashboard/mandates-by-client
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with mandates grouped by client

#### 12.4 Get Requirements by Tech Stack
```http
GET {{mandate_url}}/dashboard/requirements-by-tech
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with requirements grouped by technology

#### 12.5 Get Mapping Pipeline Summary
```http
GET {{mandate_url}}/dashboard/mapping-pipeline
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with pipeline summary

---

## Hiring Drive Service (Port 3002)

### Phase 13: Candidates

#### 13.1 List Candidates
```http
GET {{hiring_url}}/candidates
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of candidates

#### 13.2 Get Candidate Statistics
```http
GET {{hiring_url}}/candidates/stats
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with candidate statistics

#### 13.3 Create Candidate
```http
POST {{hiring_url}}/candidates
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "coeId": "1",
  "name": "John Doe",
  "email": "john.doe@example.com",
  "phone": "+91-9876543210",
  "graduationYear": 2024,
  "stream": "Computer Science",
  "skills": ["JavaScript", "React", "Node.js"],
  "cgpa": 8.5,
  "status": "Available",
  "availabilityDate": "2026-02-01"
}
```
**Expected:** 201 Created with new candidate object
**Save:** `candidate_id`

#### 13.4 Get Candidate by ID
```http
GET {{hiring_url}}/candidates/{{candidate_id}}
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with candidate object

#### 13.5 Update Candidate
```http
PATCH {{hiring_url}}/candidates/{{candidate_id}}
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "status": "Selected",
  "skills": ["JavaScript", "React", "Node.js", "TypeScript"]
}
```
**Expected:** 200 OK with updated candidate

#### 13.6 Import Candidates (Bulk)
```http
POST {{hiring_url}}/candidates/import
Authorization: Bearer {{auth_token}}
Content-Type: multipart/form-data

file: candidates.csv
```
**Expected:** 200 OK with import results

---

### Phase 14: Hiring Drives

#### 14.1 List Hiring Drives
```http
GET {{hiring_url}}/hiring-drives
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of hiring drives

#### 14.2 Get Hiring Drive Statistics
```http
GET {{hiring_url}}/hiring-drives/stats
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with statistics object

#### 14.3 Get Upcoming Hiring Drives
```http
GET {{hiring_url}}/hiring-drives/upcoming
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of upcoming drives

#### 14.4 Create Hiring Drive
```http
POST {{hiring_url}}/hiring-drives
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "coeId": "1",
  "driveName": "Campus Drive 2026",
  "date": "2026-02-15",
  "venue": "Main Campus, Bangalore",
  "techCovered": ["JavaScript", "React", "Node.js"],
  "coordinatorId": "{{user_id}}",
  "notes": "Annual campus recruitment drive"
}
```
**Expected:** 201 Created with new hiring drive object
**Save:** `hiring_drive_id`

#### 14.5 Get Hiring Drives by COE
```http
GET {{hiring_url}}/hiring-drives/coe/1
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of hiring drives for the COE

#### 14.6 Get Hiring Drive by ID
```http
GET {{hiring_url}}/hiring-drives/{{hiring_drive_id}}
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with hiring drive object

---

### Phase 15: CFP Enrollments

#### 15.1 List CFP Enrollments
```http
GET {{hiring_url}}/cfp-enrollments
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of CFP enrollments

#### 15.2 Get CFP Enrollment Statistics
```http
GET {{hiring_url}}/cfp-enrollments/stats
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with statistics object

#### 15.3 Create CFP Enrollment
```http
POST {{hiring_url}}/cfp-enrollments
Authorization: Bearer {{auth_token}}
Content-Type: application/json

{
  "candidateId": "{{candidate_id}}",
  "coeId": "1",
  "requirementId": "{{requirement_id}}",
  "status": "enrolled"
}
```
**Expected:** 201 Created with new CFP enrollment object
**Save:** `cfp_enrollment_id`

#### 15.4 Get CFP Enrollments by Candidate
```http
GET {{hiring_url}}/cfp-enrollments/candidate/{{candidate_id}}
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of enrollments for the candidate

#### 15.5 Get CFP Enrollments by COE
```http
GET {{hiring_url}}/cfp-enrollments/coe/1
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of enrollments for the COE

#### 15.6 Get CFP Enrollments by Requirement
```http
GET {{hiring_url}}/cfp-enrollments/requirement/{{requirement_id}}
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with array of enrollments for the requirement

---

### Phase 16: Dashboard (Hiring Drive Service)

#### 16.1 Get Dashboard Statistics
```http
GET {{hiring_url}}/dashboard/stats
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with comprehensive statistics

#### 16.2 Get Candidate Insights
```http
GET {{hiring_url}}/dashboard/candidate-insights
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with candidate insights

#### 16.3 Get Candidates by Skills
```http
GET {{hiring_url}}/dashboard/candidates-by-skills
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with candidates grouped by skills

#### 16.4 Get Hiring Drive Performance
```http
GET {{hiring_url}}/dashboard/drive-performance
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with drive performance metrics

#### 16.5 Get COE Performance
```http
GET {{hiring_url}}/dashboard/coe-performance
Authorization: Bearer {{auth_token}}
```
**Expected:** 200 OK with COE performance metrics

---

## Internal Service-to-Service Endpoints

These endpoints are for internal service communication and require the `X-Service-Auth` header.

### Phase 17: Internal Endpoints

#### 17.1 Get Candidate Stats (Internal)
```http
GET {{hiring_url}}/internal/candidates/stats
X-Service-Auth: internal-service-auth-token
```
**Expected:** 200 OK with candidate statistics

#### 17.2 Bulk Get Candidates (Internal)
```http
POST {{hiring_url}}/internal/candidates/bulk
X-Service-Auth: internal-service-auth-token
Content-Type: application/json

{
  "candidateIds": ["candidate-id-1", "candidate-id-2"]
}
```
**Expected:** 200 OK with array of candidates

#### 17.3 Update Candidate Status (Internal)
```http
PATCH {{hiring_url}}/internal/candidates/{{candidate_id}}/status
X-Service-Auth: internal-service-auth-token
Content-Type: application/json

{
  "status": "Selected"
}
```
**Expected:** 200 OK with updated candidate

#### 17.4 Get Hiring Drive (Internal)
```http
GET {{hiring_url}}/internal/hiring-drives/{{hiring_drive_id}}
X-Service-Auth: internal-service-auth-token
```
**Expected:** 200 OK with hiring drive object

---

## Health Check Endpoints

#### Mandate Service Health
```http
GET {{mandate_url}}/health
```
**Expected:** 200 OK with service status

#### Hiring Drive Service Health
```http
GET {{hiring_url}}/health
```
**Expected:** 200 OK with service status

---

## Role-Based Access Control Matrix

| Endpoint Category | MIS_MANAGER | ACCOUNT_MANAGER | COE_LAB_HEAD | COE_COORDINATOR | HEAD_OF_ENGINEERING |
|------------------|-------------|-----------------|--------------|-----------------|---------------------|
| Users (CRUD) | ✅ Full | ❌ | ❌ | ❌ | ❌ |
| COEs (CRUD) | ✅ Full | ❌ | ❌ | ❌ | ❌ |
| Clients (CRUD) | ✅ Full | ✅ Create/Update | ❌ | ❌ | ❌ |
| Mandates (CRUD) | ✅ Full | ✅ Create/Update | ❌ | ❌ | ❌ |
| Requirements (CRUD) | ✅ Full | ✅ Create/Update | ✅ Create/Update | ❌ | ❌ |
| Mappings (CRUD) | ✅ Full | ✅ Create/Update | ✅ Create/Update | ✅ Read | ❌ |
| Approvals | ✅ Create | ❌ | ❌ | ❌ | ✅ Create |
| LOIs (CRUD) | ✅ Full | ✅ Create/Update | ❌ | ❌ | ❌ |
| Notifications (CRUD) | ✅ Full | ❌ | ❌ | ❌ | ❌ |
| Discussion Logs | ✅ Delete | ❌ | ✅ Create | ✅ Create | ❌ |
| Hiring Drives (CRUD) | ✅ Full | ❌ | ✅ Create/Update | ✅ Create/Update | ❌ |
| CFP Enrollments (CRUD) | ✅ Full | ❌ | ✅ Create/Update | ✅ Create | ❌ |
| Candidates (CRUD) | ✅ Full | ✅ Full | ✅ Full | ✅ Full | ❌ |

---

## Test Data Setup

### Create Test User (Admin)
```json
{
  "name": "Admin User",
  "email": "admin@test.com",
  "password": "Admin@123",
  "role": "MIS_MANAGER"
}
```

### Create Test COE
```json
{
  "name": "COE Test Center",
  "location": "Test City",
  "description": "Test COE for API testing"
}
```

### Create Test Client
```json
{
  "name": "Test Client Corp",
  "industry": "Technology",
  "contactPerson": "Test Contact",
  "contactEmail": "test@client.com",
  "contactPhone": "+91-9999999999",
  "address": "Test Address"
}
```

---

## Error Response Format

All endpoints return errors in the following format:
```json
{
  "success": false,
  "error": "Error type",
  "message": "Detailed error message"
}
```

### Common Error Codes
- `400` - Bad Request (validation error)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate entry)
- `500` - Internal Server Error

---

## Notes for Testing

1. **Authentication First**: Always start by registering/logging in to get a valid `auth_token`
2. **Token Expiry**: JWT tokens expire in 15 minutes; use refresh token to get new access token
3. **Role Permissions**: Test with appropriate user roles for role-restricted endpoints
4. **Cross-Service Data**: Create candidates in Hiring Drive Service before creating LOIs in Mandate Service
5. **Internal Endpoints**: Use `X-Service-Auth: internal-service-auth-token` header for internal endpoints
6. **Data Cleanup**: After testing, delete created records in reverse order of dependencies