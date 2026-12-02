import { Router } from 'express';
import { AuthController } from '../controllers/authController.js';
import { UserController } from '../controllers/userController.js';

const router = Router();

router.post('/register', UserController.register);
router.post('/login', AuthController.login);
router.post('/refresh', AuthController.refresh);
router.post('/logout', AuthController.logout);

export default router;
