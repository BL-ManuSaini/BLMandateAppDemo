// ─── User Roles ────────────────────────────────────────────────────────────────

export const UserRole = {
  MIS_MANAGER: 'MIS_MANAGER',
  ACCOUNT_MANAGER: 'ACCOUNT_MANAGER',
  COE_LAB_HEAD: 'COE_LAB_HEAD',
  HEAD_OF_ENGINEERING: 'HEAD_OF_ENGINEERING',
  COE_COORDINATOR: 'COE_COORDINATOR',
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];

export const UserRoleLabels: Record<UserRole, string> = {
  MIS_MANAGER: 'MIS Manager',
  ACCOUNT_MANAGER: 'Account Manager',
  COE_LAB_HEAD: 'COE Lab Head',
  HEAD_OF_ENGINEERING: 'Head of Engineering',
  COE_COORDINATOR: 'COE Coordinator',
};

// ─── Mandate Status ────────────────────────────────────────────────────────────

export const MandateStatus = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  CLOSED: 'closed',
} as const;

export type MandateStatus = typeof MandateStatus[keyof typeof MandateStatus];

// ─── Requirement Status ──────────────────────────────────────────────────────────

export const RequirementStatus = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  FULFILLED: 'fulfilled',
  CANCELLED: 'cancelled',
} as const;

export type RequirementStatus = typeof RequirementStatus[keyof typeof RequirementStatus];

// ─── Candidate Status ────────────────────────────────────────────────────────────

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

export type CandidateStatus = typeof CandidateStatus[keyof typeof CandidateStatus];

// ─── Mapping Status ──────────────────────────────────────────────────────────────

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

export type MappingStatus = typeof MappingStatus[keyof typeof MappingStatus];

// ─── Discussion Outcome ──────────────────────────────────────────────────────────

export const DiscussionOutcome = {
  ACCEPTED: 'Accepted',
  DECLINED: 'Declined',
  RESCHEDULE: 'Reschedule',
} as const;

export type DiscussionOutcome = typeof DiscussionOutcome[keyof typeof DiscussionOutcome];

// ─── LOI Status ──────────────────────────────────────────────────────────────────

export const LOIStatus = {
  PENDING: 'Pending',
  SENT: 'Sent',
  SIGNED: 'Signed',
  ACKNOWLEDGED: 'Acknowledged',
} as const;

export type LOIStatus = typeof LOIStatus[keyof typeof LOIStatus];

// ─── Approval Decision ──────────────────────────────────────────────────────────

export const ApprovalDecision = {
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  PENDING: 'Pending',
  REVISION_REQUESTED: 'Revision Requested',
} as const;

export type ApprovalDecision = typeof ApprovalDecision[keyof typeof ApprovalDecision];

// ─── Drive Status ────────────────────────────────────────────────────────────────

export const DriveStatus = {
  PLANNED: 'planned',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;

export type DriveStatus = typeof DriveStatus[keyof typeof DriveStatus];

// ─── Notification Type ──────────────────────────────────────────────────────────

export const NotificationType = {
  MAPPING_SUBMITTED: 'MAPPING_SUBMITTED',
  ENGINEERING_APPROVED: 'ENGINEERING_APPROVED',
  ENGINEERING_REJECTED: 'ENGINEERING_REJECTED',
  MAPPING_CONFIRMED: 'MAPPING_CONFIRMED',
  LOI_SIGNED: 'LOI_SIGNED',
  DISCUSSION_DUE: 'DISCUSSION_DUE',
  CFP_STARTED: 'CFP_STARTED',
} as const;

export type NotificationType = typeof NotificationType[keyof typeof NotificationType];

// ─── Allocation Type ─────────────────────────────────────────────────────────────

export const AllocationType = {
  PRIMARY: 'Primary',
  SECONDARY: 'Secondary',
} as const;

export type AllocationType = typeof AllocationType[keyof typeof AllocationType];

// ─── User Status ─────────────────────────────────────────────────────────────────

export const UserStatus = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
} as const;

export type UserStatus = typeof UserStatus[keyof typeof UserStatus];