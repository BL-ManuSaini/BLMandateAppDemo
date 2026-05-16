import { Router } from 'express';
import clientsController from '../controllers/clients.controller';
import { authenticate, requireRoles } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /clients - List all clients
router.get('/', ...clientsController.list);

// GET /clients/:id - Get client by ID
router.get('/:id', clientsController.get);

// POST /clients - Create client (MIS Manager, Account Manager)
router.post('/', requireRoles('MIS_MANAGER', 'ACCOUNT_MANAGER'), ...clientsController.create);

// PATCH /clients/:id - Update client (MIS Manager, Account Manager)
router.patch('/:id', requireRoles('MIS_MANAGER', 'ACCOUNT_MANAGER'), ...clientsController.update);

// DELETE /clients/:id - Delete client (MIS Manager only)
router.delete('/:id', requireRoles('MIS_MANAGER'), clientsController.delete);

export default router;