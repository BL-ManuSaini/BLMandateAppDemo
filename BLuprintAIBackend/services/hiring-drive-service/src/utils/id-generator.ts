import { v4 as uuidv4 } from 'uuid';

/**
 * Generate a unique ID
 */
export const generateId = (): string => {
  return uuidv4();
};

/**
 * Generate a short unique ID (8 characters)
 */
export const generateShortId = (): string => {
  return Math.random().toString(36).slice(2, 10);
};

/**
 * Generate an external key for candidates
 */
export const generateExternalKey = (prefix: string = 'IMP'): string => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${timestamp}-${random}`.toUpperCase();
};