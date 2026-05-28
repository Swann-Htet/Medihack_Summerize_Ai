import { Router } from 'express';
import * as ctrl from '../controllers/endpoint.controller.js';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.get('/', ctrl.list);
router.get('/:id', ctrl.get);
router.post('/', validate(ctrl.endpointSchema), ctrl.create);
router.put('/:id', validate(ctrl.endpointUpdateSchema), ctrl.update);
router.delete('/:id', ctrl.remove);

export default router;
