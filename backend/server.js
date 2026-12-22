import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { ensureSeeded } from './db/seed.js';
import { optionalAuth } from './middleware/auth.js';
import { createPublicRouter } from './routes/publicRoutes.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { createTiketRouter } from './routes/tiketRoutes.js';
import { createMemberRouter } from './routes/memberRoutes.js';
import { createAdminRouter } from './routes/adminRoutes.js';
import { createDemoRouter } from './routes/demoRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use(optionalAuth);

  // Pastikan data awal tersedia saat pertama kali API diakses
  app.use('/api', async (_req, res, next) => {
    try {
      await ensureSeeded();
      next();
    } catch (error) {
      console.error('Database initialization error:', error);
      res.status(503).json({ error: 'Database belum siap. Silakan coba lagi sebentar.' });
    }
  });

  // Pasang router modular per fitur
  app.use('/api', createPublicRouter());
  app.use('/api/auth', createAuthRouter());
  app.use('/api/tiket', createTiketRouter());
  app.use('/api/member', createMemberRouter());
  app.use('/api/admin', createAdminRouter());
  app.use('/api/demo', createDemoRouter());

  // Sajikan Frontend (Vite dev middleware atau static dist saat produksi)
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      configFile: path.resolve(ROOT_DIR, 'vite.config.ts'),
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ParkirAja backend running on http://localhost:${PORT}`);
  });
}

startServer();
