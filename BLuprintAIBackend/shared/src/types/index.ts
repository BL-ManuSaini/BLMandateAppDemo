import type {
  UserRole,
  MandateStatus,
  RequirementStatus,
  CandidateStatus,
  MappingStatus,
  DiscussionOutcome,
  LOIStatus,
  ApprovalDecision,
  DriveStatus,
  NotificationType,
  AllocationType,
  UserStatus,
} from '../enums';

// ─── API Response Types ─────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  meta?: {
    total: number;
    page?: number;
    limit?: number;
  };
}

// ─── Pagination Types ────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page?: number;
  limit?: number;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// ─── User Types ──────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  coeScopeIds: string[];
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserInput {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  coeScopeIds?: string[];
}

export interface UpdateUserInput {
  name?: string;
  role?: UserRole;
  status?: UserStatus;
  coeScopeIds?: string[];
}

// ─── COE Types ───────────────────────────────────────────────────────────────────

export interface COE {
  id: string;
  name: string;
  location: string;
  spoc: string;
  studentsCount: number;
  createdAt: string;
  updatedAt: string;
}

// ─── Client Types ───────────────────────────────────────────────────────────────

export interface Client {
  id: string;
  name: string;
  tags: string[];
  accountOwner: string;
  shortCode: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Mandate Types ───────────────────────────────────────────────────────────────

export interface Mandate {
  id: string;
  clientId: string;
  companyName: string;
  shortName?: string;
  mandateType: string;
  contractRef?: string;
  startDate?: string;
  onboardingDate?: string;
  locations: string[];
  notes?: string;
  status: MandateStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Requirement Types ────────────────────────────────────────────────────────────

export interface Requirement {
  id: string;
  mandateId: string;
  companyName: string;
  requirementCode: string;
  techStack: string;
  intakeType: string;
  expLevel: string;
  location: string;
  onboardingDate: string;
  openPositions: number;
  filledPositions: number;
  status: RequirementStatus;
  targetCoeIds: string[];
  createdAt: string;
  updatedAt: string;
}

// ─── Hiring Drive Types ───────────────────────────────────────────────────────────

export interface HiringDrive {
  id: string;
  coeId: string;
  driveName: string;
  date: string;
  venue?: string;
  techCovered: string[];
  coordinatorId?: string;
  notes?: string;
  status: DriveStatus;
  createdAt: string;
  updatedAt: string;
}

// ─── Candidate Types (MongoDB) ────────────────────────────────────────────────────

export interface Candidate {
  id: string;
  coeId: number;
  name: string;
  email: string;
  phone: string;
  graduationYear: number;
  stream: string;
  skills: string[];
  resumeLink?: string;
  cgpa: number;
  status: CandidateStatus;
  externalKey: string;
  availabilityDate: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Candidate Selection Types ────────────────────────────────────────────────────

export interface CandidateSelection {
  id: string;
  hiringDriveId: string;
  candidateId: string;
  selectionStatus: string;
  scores: Record<string, number>;
  createdAt: string;
}

// ─── Mapping Types ────────────────────────────────────────────────────────────────

export interface Mapping {
  id: string;
  requirementId: string;
  status: MappingStatus;
  createdBy: string;
  currentOwnerRole: UserRole;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MappingLineItem {
  id: string;
  mappingId: string;
  candidateId: string;
  proposedTech: string;
  allocationType: AllocationType;
  createdAt: string;
}

// ─── Approval Types ──────────────────────────────────────────────────────────────

export interface Approval {
  id: string;
  mappingId: string;
  actorRole: UserRole;
  actorId: string;
  decision: ApprovalDecision;
  comment?: string;
  timestamp: string;
}

// ─── Discussion Log Types ─────────────────────────────────────────────────────────

export interface DiscussionLog {
  id: string;
  mappingLineItemId: string;
  coordinatorId: string;
  outcome: DiscussionOutcome;
  notes?: string;
  followUpDate?: string;
  createdAt: string;
}

// ─── LOI Types ───────────────────────────────────────────────────────────────────

export interface LOI {
  id: string;
  candidateId: string;
  requirementId: string;
  mappingId: string;
  sentAt: string;
  signedAt?: string;
  documentUrl?: string;
  status: LOIStatus;
  createdAt: string;
  updatedAt: string;
}

// ─── CFP Enrollment Types ──────────────────────────────────────────────────────────

export interface CFPEnrollment {
  id: string;
  candidateId: string;
  coeId: string;
  requirementId: string;
  startedAt: string;
  status: string;
  createdAt: string;
}

// ─── Notification Types ───────────────────────────────────────────────────────────

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  message: string;
  read: boolean;
  linkTo?: string;
  createdAt: string;
}

// ─── Audit Event Types ───────────────────────────────────────────────────────────

export interface AuditEvent {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  actorId?: string;
  before: Record<string, unknown>;
  after: Record<string, unknown>;
  timestamp: string;
}

// ─── Auth Types ──────────────────────────────────────────────────────────────────

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface GoogleAuthInput {
  credential: string;
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}