import { Router } from 'express';
import * as indicadorController from '../controllers/indicadorController.js';

const r = Router();
r.get('/indicadores/iqa', indicadorController.getIqa);
r.get('/indicadores/mapa', indicadorController.getMapa);
r.get('/indicadores', indicadorController.getIndicadores);
r.get('/mapa', indicadorController.getMapa);
export default r;

