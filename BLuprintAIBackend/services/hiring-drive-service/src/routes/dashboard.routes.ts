import { Router } from 'express';
import dashboardController from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /dashboard/stats - Get dashboard overview statistics
router.get('/stats', dashboardController.getStats);

// GET /dashboard/candidate-insights - Get candidate insights
router.get('/candidate-insights', dashboardController.getCandidateInsights);

// GET /dashboard/candidates-by-skills - Get candidates by skills
router.get('/candidates-by-skills', dashboardController.getCandidatesBySkills);

// GET /dashboard/drive-performance - Get hiring drive performance
router.get('/drive-performance', dashboardController.getHiringDrivePerformance);

// GET /dashboard/coe-performance - Get COE performance
router.get('/coe-performance', dashboardController.getCOEPerformance);

export default router;