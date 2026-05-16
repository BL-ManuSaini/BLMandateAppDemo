import { Router } from 'express';
import dashboardController from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /dashboard/stats - Get dashboard overview statistics
router.get('/stats', dashboardController.getStats);

// GET /dashboard/loi-insights - Get LOI insights
router.get('/loi-insights', dashboardController.getLOIInsights);

// GET /dashboard/mandates-by-client - Get mandates by client
router.get('/mandates-by-client', dashboardController.getMandatesByClient);

// GET /dashboard/requirements-by-tech - Get requirements by tech stack
router.get('/requirements-by-tech', dashboardController.getRequirementsByTechStack);

// GET /dashboard/mapping-pipeline - Get mapping pipeline summary
router.get('/mapping-pipeline', dashboardController.getMappingPipelineSummary);

export default router;