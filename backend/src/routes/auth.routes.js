import { Router } from 'express';
import * as ctrl from '../controllers/auth.controller.js';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.post('/register', validate(ctrl.registerSchema), ctrl.register);
router.post('/login', validate(ctrl.loginSchema), ctrl.login);
router.get('/me', authenticate, ctrl.me);

export default router;
