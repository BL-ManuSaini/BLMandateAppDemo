import { Router } from 'express';
import discussionLogsController from '../controllers/discussion-logs.controller';
import { authenticate, requireRoles } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /discussion-logs/stats - Get discussion log statistics
router.get('/stats', discussionLogsController.getStats);

// GET /discussion-logs/follow-ups/today - Get follow-ups due today
router.get('/follow-ups/today', discussionLogsController.getFollowUpsToday);

// GET /discussion-logs - List all discussion logs
router.get('/', ...discussionLogsController.list);

// GET /discussion-logs/line-item/:mappingLineItemId - Get logs by line item
router.get('/line-item/:mappingLineItemId', discussionLogsController.getByLineItem);

// GET /discussion-logs/:id - Get discussion log by ID
router.get('/:id', discussionLogsController.get);

// POST /discussion-logs - Create discussion log (COE Coordinator, COE Lab Head)
router.post(
  '/',
  requireRoles('COE_COORDINATOR', 'COE_LAB_HEAD'),
  ...discussionLogsController.create
);

// DELETE /discussion-logs/:id - Delete discussion log (MIS Manager only)
router.delete('/:id', requireRoles('MIS_MANAGER'), discussionLogsController.delete);

export default router;