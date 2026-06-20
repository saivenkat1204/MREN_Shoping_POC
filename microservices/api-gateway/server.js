import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { createProxyMiddleware } from 'http-proxy-middleware';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 8080);

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:3000', credentials: true }));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));

app.get('/health', (req, res) => {
  res.status(200).json({
    service: 'api-gateway',
    status: 'UP',
    timestamp: new Date().toISOString(),
  });
});

const withBase = (target) =>
  createProxyMiddleware({
    target,
    changeOrigin: true,
    logLevel: 'warn',
  });

app.use('/api/auth', withBase(process.env.USER_SERVICE_URL || 'http://localhost:5001'));
app.use('/api/users', withBase(process.env.USER_SERVICE_URL || 'http://localhost:5001'));
app.use('/api/products', withBase(process.env.PRODUCT_SERVICE_URL || 'http://localhost:5002'));
app.use('/api/orders', withBase(process.env.ORDER_SERVICE_URL || 'http://localhost:5003'));
app.use('/api/notifications', withBase(process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:5004'));

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found', path: req.originalUrl });
});

app.listen(PORT, () => {
  console.log(`✅ API Gateway running on http://localhost:${PORT}`);
});
