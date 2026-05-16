import { Router } from 'express';
import candidateController from '../controllers/candidate.controller';
import hiringDriveController from '../controllers/hiring-drives.controller';
import { serviceAuth } from '../middleware/auth.middleware';

const router = Router();

// All internal routes require service authentication
router.use(serviceAuth);

// Candidate internal routes
router.get('/candidates/stats', candidateController.getStats);
router.post('/candidates/bulk', candidateController.bulkGet);
router.patch('/candidates/:id/status', candidateController.updateStatusInternal);

// Hiring drive internal routes
router.get('/hiring-drives/:id', hiringDriveController.get);

export default router;