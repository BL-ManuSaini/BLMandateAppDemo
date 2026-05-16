import { Request, Response, NextFunction } from 'express';
import { sendForbidden } from '../utils/response';
import type { UserRole } from 'shared';

/**
 * Role-Based Access Control middleware
 * Checks if the authenticated user has one of the allowed roles
 */
export const requireRoles = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendForbidden(res, 'Authentication required');
      return;
    }

    const userRole = req.user.role as UserRole;

    if (!allowedRoles.includes(userRole)) {
      sendForbidden(res, `Access denied. Required roles: ${allowedRoles.join(', ')}`);
      return;
    }

    next();
  };
};

/**
 * Permission definitions based on frontend permissions
 */
export const can = {
  createMandate: (role: UserRole): boolean =>
    ['MIS_MANAGER', 'ACCOUNT_MANAGER'].includes(role),

  createRequirement: (role: UserRole): boolean =>
    ['MIS_MANAGER', 'ACCOUNT_MANAGER'].includes(role),

  createHiringDrive: (role: UserRole): boolean =>
    ['MIS_MANAGER', 'COE_LAB_HEAD'].includes(role),

  importCandidates: (role: UserRole): boolean =>
    ['MIS_MANAGER', 'COE_LAB_HEAD'].includes(role),

  createMapping: (role: UserRole): boolean =>
    ['MIS_MANAGER', 'COE_LAB_HEAD'].includes(role),

  submitMapping: (role: UserRole): boolean =>
    ['MIS_MANAGER', 'COE_LAB_HEAD'].includes(role),

  engineeringApprove: (role: UserRole): boolean =>
    role === 'HEAD_OF_ENGINEERING',

  misConfirm: (role: UserRole): boolean =>
    role === 'MIS_MANAGER',

  updateDiscussion: (role: UserRole): boolean =>
    ['MIS_MANAGER', 'COE_COORDINATOR'].includes(role),

  issueLOI: (role: UserRole): boolean =>
    ['MIS_MANAGER', 'COE_LAB_HEAD'].includes(role),

  adminUsers: (role: UserRole): boolean =>
    role === 'MIS_MANAGER',

  isCOEScoped: (role: UserRole): boolean =>
    ['COE_LAB_HEAD', 'COE_COORDINATOR'].includes(role),
};

/**
 * Check specific permission
 */
export const checkPermission = (permissionFn: (role: UserRole) => boolean) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendForbidden(res, 'Authentication required');
      return;
    }

    const userRole = req.user.role as UserRole;

    if (!permissionFn(userRole)) {
      sendForbidden(res, 'You do not have permission to perform this action');
      return;
    }

    next();
  };
};