import { Router } from 'express';
import * as relatorioController from '../controllers/relatorioController.js';
import { authorize } from '../middlewares/authorize.js';

const r = Router();
r.get('/preview', authorize('admin', 'engineer', 'analyst'), relatorioController.preview);
r.post('/export', authorize('admin', 'engineer', 'analyst'), relatorioController.exportar);
export default r;
