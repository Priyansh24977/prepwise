import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import authRouter from './routes/auth.routes.js';
import interviewRouter from './routes/interview.routes.js';
import defenseRouter from './routes/defense.routes.js';
import companyPlanRouter from './routes/companyPlan.routes.js';

const app = express();
app.set('trust proxy', 1);

const configuredOrigins = [process.env.FRONTEND_URL, ...(process.env.FRONTEND_URLS || '').split(',')]
  .map((value) => value?.trim())
  .filter(Boolean);

// Same-origin production requests do not need CORS at all. Enable CORS in
// development for Vite, or in production only when explicit frontend origins
// have been configured for a separately hosted frontend.
if (process.env.NODE_ENV !== 'production' || configuredOrigins.length > 0) {
  app.use(cors({
    origin: (origin, callback) => {
      if (!origin || process.env.NODE_ENV !== 'production' || configuredOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin is not allowed by CORS.'));
    },
    credentials: true,
  }));
}
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.status(200).json({ status: 'ok', service: 'prepwise-api' }));
app.use('/api/auth', authRouter);
app.use('/api/interview', interviewRouter);
app.use('/api/defense', defenseRouter);
app.use('/api/company-plans', companyPlanRouter);

// In production the Express service also serves the built Vite app. This keeps
// the browser and API on one origin, so httpOnly auth cookies work reliably.
if (process.env.NODE_ENV === 'production') {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const frontendDist = path.resolve(currentDir, '../../frontend/dist');
  app.use(express.static(frontendDist));
  app.get(/^(?!\/api\/).*/, (req, res, next) => {
    if (req.method !== 'GET' || !req.accepts('html')) return next();
    return res.sendFile(path.join(frontendDist, 'index.html'), (error) => {
      if (error) next(error);
    });
  });
}

app.use((_req, res) => res.status(404).json({ message: 'API route not found.' }));
app.use((error, _req, res, _next) => {
  console.error('API ERROR:', error.message);
  res.status(error.status || 500).json({ message: error.message || 'Unexpected server error.' });
});

export default app;
