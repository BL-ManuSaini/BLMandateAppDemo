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
 * Generate a requirement ID based on frontend logic
 * Format: CLIENT-MANDATETYPE-TECH-ENGAGEMENT-DATE-SEQ
 * Example: APEX-NEW-JavaStack-FresherISA-Nov15-101
 */
export const generateRequirementId = (
  clientShort: string,
  mandateType: string,
  techTag: string,
  intakeTag: string,
  date: string,
  seq: number
): string => {
  const d = new Date(date);
  const mon = d.toLocaleString('en-US', { month: 'short' });
  const day = String(d.getDate()).padStart(2, '0');
  const cleanTechTag = techTag.replace(/\s+/g, '');
  const cleanIntakeTag = intakeTag.replace(/\s+/g, '');

  return `${clientShort}-${mandateType}-${cleanTechTag}-${cleanIntakeTag}-${mon}${day}-${seq}`;
};

/**
 * Generate an external key for candidates
 */
export const generateExternalKey = (prefix: string = 'IMP'): string => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${timestamp}-${random}`.toUpperCase();
};