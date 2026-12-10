import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { authenticate } from '../middlewares/authenticate.js';

const r = Router();
r.post('/login', authController.login);
r.post('/refresh', authController.refresh);
r.post('/logout', authController.logout);
r.get('/me', authenticate, authController.me);
export default r;
