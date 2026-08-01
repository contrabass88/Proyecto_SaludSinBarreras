import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import filtrosRoutes from './routes/filtros.routes';
import reportesRoutes from './routes/reportes.routes';
import authRoutes from './routes/auth.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Servir archivos estáticos del frontend
app.use(express.static(path.join(__dirname, '../../frontend')));

// Rutas API
app.use('/api/auth', authRoutes);
app.use('/api/filtros', filtrosRoutes);
app.use('/api/reportes', reportesRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  });
}

export default app;

