import { Router } from 'express';
import notificationsController from '../controllers/notifications.controller';
import { authenticate, requireRoles } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /notifications/stats - Get notification statistics
router.get('/stats', notificationsController.getStats);

// GET /notifications - List all notifications
router.get('/', ...notificationsController.list);

// GET /notifications/user/:userId - Get notifications by user
router.get('/user/:userId', notificationsController.getByUser);

// GET /notifications/user/:userId/unread-count - Get unread count
router.get('/user/:userId/unread-count', notificationsController.getUnreadCount);

// PATCH /notifications/user/:userId/read-all - Mark all as read for user
router.patch('/user/:userId/read-all', notificationsController.markAllAsRead);

// GET /notifications/:id - Get notification by ID
router.get('/:id', notificationsController.get);

// POST /notifications - Create notification (System/Internal - MIS Manager)
router.post('/', requireRoles('MIS_MANAGER'), ...notificationsController.create);

// PATCH /notifications/:id/read - Mark notification as read
router.patch('/:id/read', notificationsController.markAsRead);

// DELETE /notifications/:id - Delete notification (MIS Manager only)
router.delete('/:id', requireRoles('MIS_MANAGER'), notificationsController.delete);

export default router;