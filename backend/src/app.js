
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';

import authRouter from './routes/auth.routes.js';
import interviewRouter from './routes/interview.routes.js';
import defenseRouter from './routes/defense.routes.js';
import companyPlanRouter from './routes/companyPlan.routes.js';

const app = express();

app.set('trust proxy', 1);

// Frontend URLs allowed to access the backend.
const configuredOrigins = [
  process.env.FRONTEND_URL,
  ...(process.env.FRONTEND_URLS || '').split(',')
]
  .map((value) => value?.trim())
  .filter(Boolean);

// CORS configuration.
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an origin, such as server-to-server requests.
      if (!origin) {
        return callback(null, true);
      }

      // Allow all origins during local development.
      if (process.env.NODE_ENV !== 'production') {
        return callback(null, true);
      }

      // In production, allow only configured frontend URLs.
      if (configuredOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error('Origin is not allowed by CORS.'));
    },
    credentials: true,
  })
);

// Global middleware.
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// Health check.
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'prepwise-api',
  });
});

// API routes.
app.use('/api/auth', authRouter);
app.use('/api/interview', interviewRouter);
app.use('/api/defense', defenseRouter);
app.use('/api/company-plans', companyPlanRouter);

// API 404 handler.
app.use((_req, res) => {
  res.status(404).json({
    message: 'API route not found.',
  });
});

// Global error handler.
app.use((error, _req, res, _next) => {
  console.error('API ERROR:', error.message);

  res.status(error.status || 500).json({
    message: error.message || 'Unexpected server error.',
  });
});

export default app;
