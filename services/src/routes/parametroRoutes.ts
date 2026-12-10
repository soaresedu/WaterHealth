import { Router } from 'express';
import * as parametroController from '../controllers/parametroController.js';

const r = Router();
r.get('/', parametroController.listParametros);
export default r;

