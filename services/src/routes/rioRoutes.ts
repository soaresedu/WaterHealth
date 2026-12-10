import { Router } from 'express';
import * as rioController from '../controllers/rioController.js';
import * as pontoController from '../controllers/pontoController.js';

const r = Router();
r.get('/', rioController.listRios);
r.get('/:id/pontos', pontoController.listPontosByRio);
r.get('/:id', rioController.getRio);
export default r;

