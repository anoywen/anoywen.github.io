import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { UPLOADS_DIR } from './server/db';
import { seedDatabase } from './server/seed';
import authRoutes from './server/routes/auth';
import cartRoutes from './server/routes/cart';
import orderRoutes from './server/routes/orders';
import productRoutes from './server/routes/products';
import reviewRoutes from './server/routes/reviews';

// Ensure database is seeded on first launch with demo users, parts, orders, and reviews
seedDatabase(false);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '2mb' }));

  // Serve locally uploaded product & review images from /uploads
  app.use('/uploads', express.static(UPLOADS_DIR));

  // REST API Routes
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', store: 'MotoParts Hub' });
  });
  app.use('/api/auth', authRoutes);
  app.use('/api', productRoutes);
  app.use('/api/cart', cartRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api', reviewRoutes);

  // Multer and API error handler so invalid files return crisp 400 JSON instead of HTML stack traces
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api')) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          res.status(400).json({ error: 'Each uploaded image must be 3 MB or smaller.' });
          return;
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
          res.status(400).json({ error: 'Too many images selected.' });
          return;
        }
        res.status(400).json({ error: err.message });
        return;
      }
      if (err instanceof Error) {
        res.status(400).json({ error: err.message });
        return;
      }
    }
    next(err);
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MotoParts Hub server running on http://localhost:${PORT}`);
  });
}

startServer();
