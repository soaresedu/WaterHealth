import { Router } from 'express';
import * as pontoController from '../controllers/pontoController.js';
import * as coletaController from '../controllers/coletaController.js';

const r = Router();
r.get('/', pontoController.listPontos);
r.get('/:id/historico', pontoController.getHistorico);
r.get('/:id/overview', pontoController.getOverview);
r.get('/:id/coletas', coletaController.listColetasByPonto);
r.get('/:id', pontoController.getPonto);
export default r;

