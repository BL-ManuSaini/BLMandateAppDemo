import { Router } from 'express';
import approvalsController from '../controllers/approvals.controller';
import { authenticate, requireRoles } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /approvals/stats - Get approval statistics
router.get('/stats', approvalsController.getStats);

// GET /approvals - List all approvals
router.get('/', ...approvalsController.list);

// GET /approvals/mapping/:mappingId - Get approvals by mapping
router.get('/mapping/:mappingId', approvalsController.getByMapping);

// GET /approvals/:id - Get approval by ID
router.get('/:id', approvalsController.get);

// POST /approvals - Create approval (MIS Manager, Head of Engineering)
router.post(
  '/',
  requireRoles('MIS_MANAGER', 'HEAD_OF_ENGINEERING'),
  ...approvalsController.create
);

export default router;