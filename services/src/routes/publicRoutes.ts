import { Router } from 'express';
import * as publicController from '../controllers/publicController.js';

const r = Router();
r.get('/qualidade', publicController.qualidade);
r.get('/mapa', publicController.mapa);
export default r;
