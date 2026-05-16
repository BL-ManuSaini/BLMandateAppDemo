import { Router } from 'express';
import candidateController from '../controllers/candidate.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Public endpoints (require authentication)
router.get('/', authenticate, ...candidateController.list);
router.get('/stats', authenticate, candidateController.getStats);
router.get('/:id', authenticate, candidateController.get);
router.post('/', authenticate, ...candidateController.create);
router.patch('/:id', authenticate, ...candidateController.update);
router.delete('/:id', authenticate, candidateController.delete);
router.post('/import', authenticate, candidateController.import);

export default router;