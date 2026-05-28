import { Router } from 'express';
import * as ctrl from '../controllers/aiModel.controller.js';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

router.get('/', ctrl.list);
router.post('/', validate(ctrl.aiModelSchema), ctrl.create);
router.put('/:id', validate(ctrl.aiModelSchema.partial()), ctrl.update);
router.delete('/:id', ctrl.remove);

export default router;
