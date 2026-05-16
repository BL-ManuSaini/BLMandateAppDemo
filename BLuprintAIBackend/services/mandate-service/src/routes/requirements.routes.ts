import { Router } from 'express';
import requirementsController from '../controllers/requirements.controller';
import { authenticate, requireRoles } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /requirements/stats - Get requirement statistics
router.get('/stats', requirementsController.getStats);

// GET /requirements - List all requirements
router.get('/', ...requirementsController.list);

// GET /requirements/mandate/:mandateId - Get requirements by mandate
router.get('/mandate/:mandateId', requirementsController.getByMandate);

// GET /requirements/:id - Get requirement by ID
router.get('/:id', requirementsController.get);

// POST /requirements - Create requirement (MIS Manager, Account Manager, COE Lab Head)
router.post(
  '/',
  requireRoles('MIS_MANAGER', 'ACCOUNT_MANAGER', 'COE_LAB_HEAD'),
  ...requirementsController.create
);

// PATCH /requirements/:id - Update requirement (MIS Manager, Account Manager, COE Lab Head)
router.patch(
  '/:id',
  requireRoles('MIS_MANAGER', 'ACCOUNT_MANAGER', 'COE_LAB_HEAD'),
  ...requirementsController.update
);

// DELETE /requirements/:id - Delete requirement (MIS Manager only)
router.delete('/:id', requireRoles('MIS_MANAGER'), requirementsController.delete);

export default router;