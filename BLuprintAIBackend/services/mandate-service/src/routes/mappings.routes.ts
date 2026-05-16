import { Router } from 'express';
import mappingsController from '../controllers/mappings.controller';
import { authenticate, requireRoles } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /mappings/stats - Get mapping statistics
router.get('/stats', mappingsController.getStats);

// GET /mappings - List all mappings
router.get('/', ...mappingsController.list);

// GET /mappings/requirement/:requirementId - Get mappings by requirement
router.get('/requirement/:requirementId', mappingsController.getByRequirement);

// GET /mappings/:id - Get mapping by ID
router.get('/:id', mappingsController.get);

// POST /mappings - Create mapping (MIS Manager, Account Manager, COE Lab Head)
router.post(
  '/',
  requireRoles('MIS_MANAGER', 'ACCOUNT_MANAGER', 'COE_LAB_HEAD'),
  ...mappingsController.create
);

// PATCH /mappings/:id - Update mapping (MIS Manager, Account Manager, COE Lab Head)
router.patch(
  '/:id',
  requireRoles('MIS_MANAGER', 'ACCOUNT_MANAGER', 'COE_LAB_HEAD'),
  ...mappingsController.update
);

// DELETE /mappings/:id - Delete mapping (MIS Manager only)
router.delete('/:id', requireRoles('MIS_MANAGER'), mappingsController.delete);

// POST /mappings/:id/line-items - Add line item to mapping
router.post(
  '/:id/line-items',
  requireRoles('MIS_MANAGER', 'ACCOUNT_MANAGER', 'COE_LAB_HEAD', 'COE_COORDINATOR'),
  ...mappingsController.addLineItem
);

// DELETE /mappings/:id/line-items/:lineItemId - Remove line item from mapping
router.delete(
  '/:id/line-items/:lineItemId',
  requireRoles('MIS_MANAGER', 'ACCOUNT_MANAGER', 'COE_LAB_HEAD'),
  mappingsController.removeLineItem
);

export default router;