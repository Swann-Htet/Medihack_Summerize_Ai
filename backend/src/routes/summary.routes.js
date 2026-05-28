import { Router } from 'express';
import * as ctrl from '../controllers/summary.controller.js';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

router.post('/run/:id', validate(ctrl.runSchema), ctrl.run);
router.get('/records/:id', ctrl.records);
router.post('/summarize/:id', validate(ctrl.summarizeSchema), ctrl.summarizeOne);
router.get('/logs', ctrl.logs);
router.get('/logs/:id', ctrl.logById);

export default router;
