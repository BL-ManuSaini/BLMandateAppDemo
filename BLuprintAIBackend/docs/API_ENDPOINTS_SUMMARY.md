# API Endpoints Summary

## Mandate Service (Port 3001)

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login user |
| POST | `/api/auth/google` | ❌ | Google OAuth |
| POST | `/api/auth/refresh` | ❌ | Refresh access token |
| GET | `/api/auth/me` | ✅ | Get current user profile |
| POST | `/api/auth/logout` | ✅ | Logout user |

### Users
| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/api/users/me` | ✅ | - | Get current user |
| GET | `/api/users` | ✅ | MIS_MANAGER | List all users |
| GET | `/api/users/:id` | ✅ | - | Get user by ID |
| POST | `/api/users` | ✅ | MIS_MANAGER | Create user |
| PATCH | `/api/users/:id` | ✅ | MIS_MANAGER | Update user |
| DELETE | `/api/users/:id` | ✅ | MIS_MANAGER | Delete user |

### COEs (Centers of Excellence)
| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/api/coes` | ✅ | - | List all COEs |
| GET | `/api/coes/:id` | ✅ | - | Get COE by ID |
| POST | `/api/coes` | ✅ | MIS_MANAGER | Create COE |
| PATCH | `/api/coes/:id` | ✅ | MIS_MANAGER | Update COE |
| DELETE | `/api/coes/:id` | ✅ | MIS_MANAGER | Delete COE |

### Clients
| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/api/clients` | ✅ | - | List all clients |
| GET | `/api/clients/:id` | ✅ | - | Get client by ID |
| POST | `/api/clients` | ✅ | MIS_MANAGER, ACCOUNT_MANAGER | Create client |
| PATCH | `/api/clients/:id` | ✅ | MIS_MANAGER, ACCOUNT_MANAGER | Update client |
| DELETE | `/api/clients/:id` | ✅ | MIS_MANAGER | Delete client |

### Mandates
| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/api/mandates/stats` | ✅ | - | Get mandate statistics |
| GET | `/api/mandates` | ✅ | - | List all mandates |
| GET | `/api/mandates/client/:clientId` | ✅ | - | Get mandates by client |
| GET | `/api/mandates/:id` | ✅ | - | Get mandate by ID |
| POST | `/api/mandates` | ✅ | MIS_MANAGER, ACCOUNT_MANAGER | Create mandate |
| PATCH | `/api/mandates/:id` | ✅ | MIS_MANAGER, ACCOUNT_MANAGER | Update mandate |
| DELETE | `/api/mandates/:id` | ✅ | MIS_MANAGER | Delete mandate |

### Requirements
| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/api/requirements/stats` | ✅ | - | Get requirement statistics |
| GET | `/api/requirements` | ✅ | - | List all requirements |
| GET | `/api/requirements/mandate/:mandateId` | ✅ | - | Get requirements by mandate |
| GET | `/api/requirements/:id` | ✅ | - | Get requirement by ID |
| POST | `/api/requirements` | ✅ | MIS_MANAGER, ACCOUNT_MANAGER, COE_LAB_HEAD | Create requirement |
| PATCH | `/api/requirements/:id` | ✅ | MIS_MANAGER, ACCOUNT_MANAGER, COE_LAB_HEAD | Update requirement |
| DELETE | `/api/requirements/:id` | ✅ | MIS_MANAGER | Delete requirement |

### Mappings
| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/api/mappings/stats` | ✅ | - | Get mapping statistics |
| GET | `/api/mappings` | ✅ | - | List all mappings |
| GET | `/api/mappings/requirement/:requirementId` | ✅ | - | Get mappings by requirement |
| GET | `/api/mappings/:id` | ✅ | - | Get mapping by ID |
| POST | `/api/mappings` | ✅ | MIS_MANAGER, ACCOUNT_MANAGER, COE_LAB_HEAD | Create mapping |
| PATCH | `/api/mappings/:id` | ✅ | MIS_MANAGER, ACCOUNT_MANAGER, COE_LAB_HEAD | Update mapping |
| DELETE | `/api/mappings/:id` | ✅ | MIS_MANAGER | Delete mapping |
| POST | `/api/mappings/:id/line-items` | ✅ | MIS_MANAGER, ACCOUNT_MANAGER, COE_LAB_HEAD, COE_COORDINATOR | Add line item |
| DELETE | `/api/mappings/:id/line-items/:lineItemId` | ✅ | MIS_MANAGER, ACCOUNT_MANAGER, COE_LAB_HEAD | Remove line item |

### Approvals
| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/api/approvals/stats` | ✅ | - | Get approval statistics |
| GET | `/api/approvals` | ✅ | - | List all approvals |
| GET | `/api/approvals/mapping/:mappingId` | ✅ | - | Get approvals by mapping |
| GET | `/api/approvals/:id` | ✅ | - | Get approval by ID |
| POST | `/api/approvals` | ✅ | MIS_MANAGER, HEAD_OF_ENGINEERING | Create approval |

### LOIs (Letters of Intent)
| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/api/lois/stats` | ✅ | - | Get LOI statistics |
| GET | `/api/lois` | ✅ | - | List all LOIs |
| GET | `/api/lois/candidate/:candidateId` | ✅ | - | Get LOIs by candidate |
| GET | `/api/lois/requirement/:requirementId` | ✅ | - | Get LOIs by requirement |
| GET | `/api/lois/:id` | ✅ | - | Get LOI by ID |
| POST | `/api/lois` | ✅ | MIS_MANAGER, ACCOUNT_MANAGER | Create LOI |
| PATCH | `/api/lois/:id` | ✅ | MIS_MANAGER, ACCOUNT_MANAGER | Update LOI |
| POST | `/api/lois/:id/sign` | ✅ | MIS_MANAGER, ACCOUNT_MANAGER | Mark LOI as signed |
| DELETE | `/api/lois/:id` | ✅ | MIS_MANAGER | Delete LOI |

### Notifications
| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/api/notifications/stats` | ✅ | - | Get notification statistics |
| GET | `/api/notifications` | ✅ | - | List all notifications |
| GET | `/api/notifications/user/:userId` | ✅ | - | Get notifications by user |
| GET | `/api/notifications/user/:userId/unread-count` | ✅ | - | Get unread count |
| PATCH | `/api/notifications/user/:userId/read-all` | ✅ | - | Mark all as read |
| GET | `/api/notifications/:id` | ✅ | - | Get notification by ID |
| POST | `/api/notifications` | ✅ | MIS_MANAGER | Create notification |
| PATCH | `/api/notifications/:id/read` | ✅ | - | Mark as read |
| DELETE | `/api/notifications/:id` | ✅ | MIS_MANAGER | Delete notification |

### Discussion Logs
| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/api/discussion-logs/stats` | ✅ | - | Get discussion log statistics |
| GET | `/api/discussion-logs/follow-ups/today` | ✅ | - | Get follow-ups due today |
| GET | `/api/discussion-logs` | ✅ | - | List all discussion logs |
| GET | `/api/discussion-logs/line-item/:mappingLineItemId` | ✅ | - | Get logs by line item |
| GET | `/api/discussion-logs/:id` | ✅ | - | Get discussion log by ID |
| POST | `/api/discussion-logs` | ✅ | COE_COORDINATOR, COE_LAB_HEAD | Create discussion log |
| DELETE | `/api/discussion-logs/:id` | ✅ | MIS_MANAGER | Delete discussion log |

### Dashboard
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/dashboard/stats` | ✅ | Get overview statistics (includes cross-service candidate data) |
| GET | `/api/dashboard/loi-insights` | ✅ | Get LOI insights |
| GET | `/api/dashboard/mandates-by-client` | ✅ | Get mandates by client |
| GET | `/api/dashboard/requirements-by-tech` | ✅ | Get requirements by tech stack |
| GET | `/api/dashboard/mapping-pipeline` | ✅ | Get mapping pipeline summary |

### Health Check
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/health` | ❌ | Service health check |

---

## Hiring Drive Service (Port 3002)

### Candidates
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/candidates/stats` | ✅ | Get candidate statistics |
| GET | `/api/candidates` | ✅ | List all candidates |
| GET | `/api/candidates/:id` | ✅ | Get candidate by ID |
| POST | `/api/candidates` | ✅ | Create candidate |
| PATCH | `/api/candidates/:id` | ✅ | Update candidate |
| DELETE | `/api/candidates/:id` | ✅ | Delete candidate |
| POST | `/api/candidates/import` | ✅ | Import candidates (bulk) |

### Hiring Drives
| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/api/hiring-drives/stats` | ✅ | - | Get hiring drive statistics |
| GET | `/api/hiring-drives/upcoming` | ✅ | - | Get upcoming drives |
| GET | `/api/hiring-drives` | ✅ | - | List all hiring drives |
| GET | `/api/hiring-drives/coe/:coeId` | ✅ | - | Get drives by COE |
| GET | `/api/hiring-drives/:id` | ✅ | - | Get hiring drive by ID |
| POST | `/api/hiring-drives` | ✅ | MIS_MANAGER, COE_LAB_HEAD, COE_COORDINATOR | Create hiring drive |
| PATCH | `/api/hiring-drives/:id` | ✅ | MIS_MANAGER, COE_LAB_HEAD, COE_COORDINATOR | Update hiring drive |
| DELETE | `/api/hiring-drives/:id` | ✅ | MIS_MANAGER | Delete hiring drive |

### CFP Enrollments
| Method | Endpoint | Auth | Roles | Description |
|--------|----------|------|-------|-------------|
| GET | `/api/cfp-enrollments/stats` | ✅ | - | Get CFP enrollment statistics |
| GET | `/api/cfp-enrollments` | ✅ | - | List all CFP enrollments |
| GET | `/api/cfp-enrollments/candidate/:candidateId` | ✅ | - | Get enrollments by candidate |
| GET | `/api/cfp-enrollments/coe/:coeId` | ✅ | - | Get enrollments by COE |
| GET | `/api/cfp-enrollments/requirement/:requirementId` | ✅ | - | Get enrollments by requirement |
| GET | `/api/cfp-enrollments/:id` | ✅ | - | Get CFP enrollment by ID |
| POST | `/api/cfp-enrollments` | ✅ | MIS_MANAGER, COE_LAB_HEAD, COE_COORDINATOR | Create CFP enrollment |
| PATCH | `/api/cfp-enrollments/:id` | ✅ | MIS_MANAGER, COE_LAB_HEAD | Update CFP enrollment |
| DELETE | `/api/cfp-enrollments/:id` | ✅ | MIS_MANAGER | Delete CFP enrollment |

### Dashboard
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/dashboard/stats` | ✅ | Get dashboard overview statistics |
| GET | `/api/dashboard/candidate-insights` | ✅ | Get candidate insights |
| GET | `/api/dashboard/candidates-by-skills` | ✅ | Get candidates by skills |
| GET | `/api/dashboard/drive-performance` | ✅ | Get hiring drive performance |
| GET | `/api/dashboard/coe-performance` | ✅ | Get COE performance |

### Health Check
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/health` | ❌ | Service health check |

---

## Internal Endpoints (Service-to-Service)

### Hiring Drive Service Internal Endpoints
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/internal/candidates/stats` | Service Auth | Get candidate statistics |
| POST | `/api/internal/candidates/bulk` | Service Auth | Bulk get candidates by IDs |
| PATCH | `/api/internal/candidates/:id/status` | Service Auth | Update candidate status |
| GET | `/api/internal/hiring-drives/:id` | Service Auth | Get hiring drive by ID |

**Service Auth Header:** `X-Service-Auth: internal-service-auth-token`

---

## Endpoint Count Summary

### Mandate Service (52+ endpoints)
- Authentication: 6 endpoints
- Users: 6 endpoints
- COEs: 5 endpoints
- Clients: 5 endpoints
- Mandates: 7 endpoints
- Requirements: 7 endpoints
- Mappings: 9 endpoints
- Approvals: 5 endpoints
- LOIs: 9 endpoints
- Notifications: 9 endpoints
- Discussion Logs: 7 endpoints
- Dashboard: 5 endpoints
- Health: 1 endpoint

### Hiring Drive Service (23+ endpoints)
- Candidates: 7 endpoints
- Hiring Drives: 9 endpoints
- CFP Enrollments: 10 endpoints
- Dashboard: 5 endpoints
- Health: 1 endpoint
- Internal: 4 endpoints

### Total: 75+ API Endpoints