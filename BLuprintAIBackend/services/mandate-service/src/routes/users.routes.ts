import { Router } from 'express';
import usersController from '../controllers/users.controller';
import { authenticate, requireRoles } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /users/me - Get current user profile (must be before /:id)
router.get('/me', usersController.getCurrentUser);

// GET /users - List all users (MIS Manager only)
router.get('/', requireRoles('MIS_MANAGER'), ...usersController.list);

// GET /users/:id - Get user by ID
router.get('/:id', usersController.get);

// POST /users - Create user (MIS Manager only)
router.post('/', requireRoles('MIS_MANAGER'), ...usersController.create);

// PATCH /users/:id - Update user (MIS Manager or self)
router.patch('/:id', requireRoles('MIS_MANAGER'), ...usersController.update);

// DELETE /users/:id - Delete user (MIS Manager only)
router.delete('/:id', requireRoles('MIS_MANAGER'), usersController.delete);

export default router;