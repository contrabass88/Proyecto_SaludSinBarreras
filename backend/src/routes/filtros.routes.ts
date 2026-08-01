import { Router } from 'express';
import { getCentros, getProfesionales, getMotivos } from '../controllers/filtros.controller';

const router = Router();

router.get('/centros', getCentros);
router.get('/profesionales', getProfesionales);
router.get('/motivos', getMotivos);

export default router;
