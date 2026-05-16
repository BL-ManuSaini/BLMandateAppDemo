import { Router } from 'express';
import hiringDrivesController from '../controllers/hiring-drives.controller';
import { authenticate, requireRoles } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /hiring-drives/stats - Get hiring drive statistics
router.get('/stats', hiringDrivesController.getStats);

// GET /hiring-drives/upcoming - Get upcoming drives
router.get('/upcoming', hiringDrivesController.getUpcoming);

// GET /hiring-drives - List all hiring drives
router.get('/', ...hiringDrivesController.list);

// GET /hiring-drives/coe/:coeId - Get hiring drives by COE
router.get('/coe/:coeId', hiringDrivesController.getByCoe);

// GET /hiring-drives/:id - Get hiring drive by ID
router.get('/:id', hiringDrivesController.get);

// POST /hiring-drives - Create hiring drive (MIS Manager, COE Lab Head, COE Coordinator)
router.post(
  '/',
  requireRoles('MIS_MANAGER', 'COE_LAB_HEAD', 'COE_COORDINATOR'),
  ...hiringDrivesController.create
);

// PATCH /hiring-drives/:id - Update hiring drive (MIS Manager, COE Lab Head, COE Coordinator)
router.patch(
  '/:id',
  requireRoles('MIS_MANAGER', 'COE_LAB_HEAD', 'COE_COORDINATOR'),
  ...hiringDrivesController.update
);

// DELETE /hiring-drives/:id - Delete hiring drive (MIS Manager only)
router.delete('/:id', requireRoles('MIS_MANAGER'), hiringDrivesController.delete);

export default router;