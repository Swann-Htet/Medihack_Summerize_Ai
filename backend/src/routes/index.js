import { Router } from 'express';
import authRoutes from './auth.routes.js';
import endpointRoutes from './endpoint.routes.js';
import aiModelRoutes from './aiModel.routes.js';
import summaryRoutes from './summary.routes.js';

const router = Router();

router.get('/health', (req, res) =>
  res.json({ success: true, status: 'ok', time: new Date().toISOString() })
);

router.use('/auth', authRoutes);
router.use('/endpoints', endpointRoutes);
router.use('/ai-models', aiModelRoutes);
router.use('/summary', summaryRoutes);

export default router;
