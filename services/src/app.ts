import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { notFound } from './middlewares/notFound.js';
import { authenticate } from './middlewares/authenticate.js';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import rioRoutes from './routes/rioRoutes.js';
import pontoRoutes from './routes/pontoRoutes.js';
import coletaRoutes from './routes/coletaRoutes.js';
import parametroRoutes from './routes/parametroRoutes.js';
import indicadorRoutes from './routes/indicadorRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import * as dashboardController from './controllers/dashboardController.js';
import importRoutes from './routes/importRoutes.js';
import comparativoRoutes from './routes/comparativoRoutes.js';
import relatorioRoutes from './routes/relatorioRoutes.js';
import localRoutes from './routes/localRoutes.js';

const app = express();

app.use(
  cors({
    origin: env.corsOrigin || true,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '2mb' }));

app.use((req: Request, _res: Response, next: NextFunction) => {
  logger.info({ method: req.method, path: req.path });
  next();
});

app.use(healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);

app.use('/api', authenticate);

app.use('/api', localRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.get('/api/alertas', dashboardController.alertas);
app.use('/api/import', importRoutes);
app.use('/api/comparativo', comparativoRoutes);
app.use('/api/relatorios', relatorioRoutes);
app.use('/api/rios', rioRoutes);
app.use('/api/pontos', pontoRoutes);
app.use('/api/coletas', coletaRoutes);
app.use('/api/parametros', parametroRoutes);
app.use('/api', indicadorRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
