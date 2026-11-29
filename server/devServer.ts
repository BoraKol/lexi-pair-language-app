import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import healthHandler from '../api/health.js';
import tutorReplyHandler from '../api/tutor/reply.js';
import tutorFeedbackHandler from '../api/tutor/feedback.js';
import storageSignedUrlHandler from '../api/storage/signed-url.js';
import { getServerEnv } from './config/env.js';

async function startDevServer(): Promise<void> {
  const { port, isProduction } = getServerEnv();
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '128kb' }));

  app.all('/api/health', (req: Request, res: Response) => {
    void healthHandler(req, res);
  });
  app.all('/api/tutor/reply', (req: Request, res: Response) => {
    void tutorReplyHandler(req, res);
  });
  app.all('/api/tutor/feedback', (req: Request, res: Response) => {
    void tutorFeedbackHandler(req, res);
  });
  app.all('/api/storage/signed-url', (req: Request, res: Response) => {
    void storageSignedUrlHandler(req, res);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir, { maxAge: '1y', immutable: true }));
      app.get('*', (_req: Request, res: Response) => {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`LexiPair server listening on http://localhost:${port}`);
  });
}

void startDevServer();
