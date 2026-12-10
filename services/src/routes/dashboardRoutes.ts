import { Router } from 'express';
import * as dashboardController from '../controllers/dashboardController.js';

const r = Router();
r.get('/rios', dashboardController.listRios);
r.get('/overview', dashboardController.overview);
r.get('/alertas', dashboardController.alertas);
export default r;
