import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import imageStudioRouter from './routes/imageStudio.js';
import { isRemoveBgConfigured } from './services/removeBackground.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;

const allowedOrigins = new Set(
  [
    'http://localhost:5173',
    'http://localhost:5174',
    process.env.FRONTEND_ORIGIN,
  ].filter(Boolean)
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error('Origin not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
  })
);

app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'kalasangam-server',
    removeBgConfigured: isRemoveBgConfigured(),
  });
});

app.use('/api/image-studio', imageStudioRouter);

app.use((_req, res) => {
  res.status(404).json({
    ok: false,
    code: 'NOT_FOUND',
    error: 'API route not found',
  });
});

app.use((err, _req, res, _next) => {
  console.error('[server error]', err?.message || err);
  res.status(500).json({
    ok: false,
    code: 'SERVER_ERROR',
    error: err?.message || 'Internal server error',
  });
});

app.listen(PORT, () => {
  console.log(`KalaSangam server running on http://localhost:${PORT}`);
  console.log(
    `remove.bg API configured: ${isRemoveBgConfigured() ? 'YES' : 'NO (set REMOVE_BG_API_KEY in server/.env)'}`
  );
});
