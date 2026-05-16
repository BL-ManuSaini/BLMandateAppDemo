import { Router } from 'express';
import cfpEnrollmentsController from '../controllers/cfp-enrollments.controller';
import { authenticate, requireRoles } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /cfp-enrollments/stats - Get CFP enrollment statistics
router.get('/stats', cfpEnrollmentsController.getStats);

// GET /cfp-enrollments - List all CFP enrollments
router.get('/', ...cfpEnrollmentsController.list);

// GET /cfp-enrollments/candidate/:candidateId - Get enrollments by candidate
router.get('/candidate/:candidateId', cfpEnrollmentsController.getByCandidate);

// GET /cfp-enrollments/coe/:coeId - Get enrollments by COE
router.get('/coe/:coeId', cfpEnrollmentsController.getByCoe);

// GET /cfp-enrollments/requirement/:requirementId - Get enrollments by requirement
router.get('/requirement/:requirementId', cfpEnrollmentsController.getByRequirement);

// GET /cfp-enrollments/:id - Get CFP enrollment by ID
router.get('/:id', cfpEnrollmentsController.get);

// POST /cfp-enrollments - Create CFP enrollment (MIS Manager, COE Lab Head, COE Coordinator)
router.post(
  '/',
  requireRoles('MIS_MANAGER', 'COE_LAB_HEAD', 'COE_COORDINATOR'),
  ...cfpEnrollmentsController.create
);

// PATCH /cfp-enrollments/:id - Update CFP enrollment (MIS Manager, COE Lab Head)
router.patch(
  '/:id',
  requireRoles('MIS_MANAGER', 'COE_LAB_HEAD'),
  ...cfpEnrollmentsController.update
);

// DELETE /cfp-enrollments/:id - Delete CFP enrollment (MIS Manager only)
router.delete('/:id', requireRoles('MIS_MANAGER'), cfpEnrollmentsController.delete);

export default router;