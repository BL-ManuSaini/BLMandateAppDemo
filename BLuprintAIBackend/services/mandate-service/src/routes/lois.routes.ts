import { Router } from 'express';
import loisController from '../controllers/lois.controller';
import { authenticate, requireRoles } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /lois/stats - Get LOI statistics
router.get('/stats', loisController.getStats);

// GET /lois - List all LOIs
router.get('/', ...loisController.list);

// GET /lois/candidate/:candidateId - Get LOIs by candidate
router.get('/candidate/:candidateId', loisController.getByCandidate);

// GET /lois/requirement/:requirementId - Get LOIs by requirement
router.get('/requirement/:requirementId', loisController.getByRequirement);

// GET /lois/:id - Get LOI by ID
router.get('/:id', loisController.get);

// POST /lois - Create LOI (MIS Manager, Account Manager)
router.post(
  '/',
  requireRoles('MIS_MANAGER', 'ACCOUNT_MANAGER'),
  ...loisController.create
);

// PATCH /lois/:id - Update LOI (MIS Manager, Account Manager)
router.patch(
  '/:id',
  requireRoles('MIS_MANAGER', 'ACCOUNT_MANAGER'),
  ...loisController.update
);

// POST /lois/:id/sign - Mark LOI as signed (MIS Manager, Account Manager)
router.post(
  '/:id/sign',
  requireRoles('MIS_MANAGER', 'ACCOUNT_MANAGER'),
  ...loisController.markSigned
);

// DELETE /lois/:id - Delete LOI (MIS Manager only)
router.delete('/:id', requireRoles('MIS_MANAGER'), loisController.delete);

export default router;