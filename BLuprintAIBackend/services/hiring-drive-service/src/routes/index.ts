import { Router } from 'express';
import candidatesRoutes from './candidates.routes';
import hiringDrivesRoutes from './hiring-drives.routes';
import cfpEnrollmentsRoutes from './cfp-enrollments.routes';
import dashboardRoutes from './dashboard.routes';
import internalRoutes from './internal.routes';

const router = Router();

// Health check
router.get('/health', (_req, res) => {
  res.json({
    service: 'hiring-drive-service',
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

// Mount routes
router.use('/candidates', candidatesRoutes);
router.use('/hiring-drives', hiringDrivesRoutes);
router.use('/cfp-enrollments', cfpEnrollmentsRoutes);
router.use('/dashboard', dashboardRoutes);

// Internal routes (for service-to-service calls) - uses service auth instead of JWT
router.use('/internal', internalRoutes);

export default router;