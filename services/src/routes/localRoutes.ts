import { Router } from 'express';
import * as localController from '../controllers/localController.js';

const r = Router();
r.get('/home', localController.getHome);
r.get('/locais/:coordKey', localController.getLocal);
export default r;
