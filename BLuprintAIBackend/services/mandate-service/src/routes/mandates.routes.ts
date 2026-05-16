import { Router } from 'express';
import mandatesController from '../controllers/mandates.controller';
import { authenticate, requireRoles } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /mandates/stats - Get mandate statistics
router.get('/stats', mandatesController.getStats);

// GET /mandates - List all mandates
router.get('/', ...mandatesController.list);

// GET /mandates/client/:clientId - Get mandates by client
router.get('/client/:clientId', mandatesController.getByClient);

// GET /mandates/:id - Get mandate by ID
router.get('/:id', mandatesController.get);

// POST /mandates - Create mandate (MIS Manager, Account Manager)
router.post('/', requireRoles('MIS_MANAGER', 'ACCOUNT_MANAGER'), ...mandatesController.create);

// PATCH /mandates/:id - Update mandate (MIS Manager, Account Manager)
router.patch('/:id', requireRoles('MIS_MANAGER', 'ACCOUNT_MANAGER'), ...mandatesController.update);

// DELETE /mandates/:id - Delete mandate (MIS Manager only)
router.delete('/:id', requireRoles('MIS_MANAGER'), mandatesController.delete);

export default router;