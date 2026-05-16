import { Router } from 'express';
import coesController from '../controllers/coes.controller';
import { authenticate, requireRoles } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /coes - List all COEs
router.get('/', coesController.list);

// GET /coes/:id - Get COE by ID
router.get('/:id', coesController.get);

// POST /coes - Create COE (MIS Manager only)
router.post('/', requireRoles('MIS_MANAGER'), ...coesController.create);

// PATCH /coes/:id - Update COE (MIS Manager only)
router.patch('/:id', requireRoles('MIS_MANAGER'), ...coesController.update);

// DELETE /coes/:id - Delete COE (MIS Manager only)
router.delete('/:id', requireRoles('MIS_MANAGER'), coesController.delete);

export default router;