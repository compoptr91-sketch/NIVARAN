import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './config/env.js';
import authRouter from './apps/auth/route.js';
import complaintsRouter from './apps/complaints/route.js';
import adminRouter from './apps/admin/route.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// CORS: allow frontend origins + production domain
const allowedOrigins = [
  'http://localhost:6001',
  'http://localhost:6002',
  'http://127.0.0.1:6001',
  'http://127.0.0.1:6002',
  'https://nivaran.gov.in', // DOMAIN_PLACEHOLDER (hardcoded as per spec)
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (Postman, curl, etc.)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS policy blocked: ${origin}`));
    }
  },
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve local uploaded files as static (fallback when Supabase is unavailable)
const uploadsDir = path.join(__dirname, '..', 'uploads');
app.use('/uploads', express.static(uploadsDir));

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/complaints', complaintsRouter);
app.use('/api/admin', adminRouter);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'NIVARAN API', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ status: 'fail', message: 'Route not found' });
});

// Global error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    status: 'fail',
    message: err.message || 'Internal server error',
  });
});

app.listen(config.PORT, () => {
  console.log(`
  ███╗   ██╗██╗██╗   ██╗ █████╗ ██████╗  █████╗ ███╗   ██╗
  ████╗  ██║██║██║   ██║██╔══██╗██╔══██╗██╔══██╗████╗  ██║
  ██╔██╗ ██║██║██║   ██║███████║██████╔╝███████║██╔██╗ ██║
  ██║╚██╗██║██║╚██╗ ██╔╝██╔══██║██╔══██╗██╔══██║██║╚██╗██║
  ██║ ╚████║██║ ╚████╔╝ ██║  ██║██║  ██║██║  ██║██║ ╚████║
  ╚═╝  ╚═══╝╚═╝  ╚═══╝  ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝
  
  🚔 NIVARAN API running on http://localhost:${config.PORT}
  📋 AI-Powered Smart Grievance System for UP Police
  `);
});

export default app;
