import { Router } from 'express';
import * as coletaController from '../controllers/coletaController.js';
import * as resultadoParametroController from '../controllers/resultadoParametroController.js';

const r = Router();
r.get('/', coletaController.listColetas);
r.get('/:id/resultados', resultadoParametroController.listByColeta);
r.get('/:id', coletaController.getColeta);
export default r;

