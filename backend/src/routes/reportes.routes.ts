import { Router } from 'express';
import { generarReporte } from '../controllers/reportes.controller';

const router = Router();

router.post('/generar', generarReporte);

export default router;
