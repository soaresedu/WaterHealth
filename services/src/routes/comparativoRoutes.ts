import { Router } from 'express';
import * as comparativoController from '../controllers/comparativoController.js';
import { authorize } from '../middlewares/authorize.js';

const r = Router();
r.get('/opcoes', authorize('admin', 'engineer', 'analyst'), comparativoController.listOpcoes);
r.get('/', authorize('admin', 'engineer', 'analyst'), comparativoController.get);
export default r;
