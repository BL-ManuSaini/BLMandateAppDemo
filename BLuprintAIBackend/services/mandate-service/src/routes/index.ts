import { Router } from 'express';
import authRoutes from './auth.routes';
import usersRoutes from './users.routes';
import coesRoutes from './coes.routes';
import clientsRoutes from './clients.routes';
import mandatesRoutes from './mandates.routes';
import requirementsRoutes from './requirements.routes';
import mappingsRoutes from './mappings.routes';
import approvalsRoutes from './approvals.routes';
import discussionLogsRoutes from './discussion-logs.routes';
import loisRoutes from './lois.routes';
import notificationsRoutes from './notifications.routes';
import dashboardRoutes from './dashboard.routes';

const router = Router();

// Health check
router.get('/health', (_req, res) => {
  res.json({
    service: 'mandate-service',
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/coes', coesRoutes);
router.use('/clients', clientsRoutes);
router.use('/mandates', mandatesRoutes);
router.use('/requirements', requirementsRoutes);
router.use('/mappings', mappingsRoutes);
router.use('/approvals', approvalsRoutes);
router.use('/discussion-logs', discussionLogsRoutes);
router.use('/lois', loisRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;