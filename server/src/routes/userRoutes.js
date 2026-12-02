import { Router } from 'express';
import { UserController } from '../controllers/userController.js';

const router = Router();

router.post('/', UserController.register);

export default router;
