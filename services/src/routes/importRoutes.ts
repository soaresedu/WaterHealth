import { Router } from 'express';
import * as importController from '../controllers/importController.js';
import { uploadSpreadsheet } from '../middlewares/upload.js';
import { authorize } from '../middlewares/authorize.js';

const r = Router();
r.post('/validate', authorize('admin'), uploadSpreadsheet.single('file'), importController.validate);
r.post('/upload', authorize('admin'), uploadSpreadsheet.single('file'), importController.upload);
export default r;
