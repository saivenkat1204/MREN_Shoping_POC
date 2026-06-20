import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5003);

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(morgan('dev'));
app.use(express.json());

const orders = [];

app.get('/health', (req, res) => {
  res.status(200).json({ service: 'order-service', status: 'UP', timestamp: new Date().toISOString() });
});

app.get('/api/orders', (req, res) => {
  res.status(200).json({ success: true, count: orders.length, data: orders });
});

app.post('/api/orders', (req, res) => {
  const body = req.body;
  const order = {
    id: `ORD-${Date.now()}`,
    userId: body.userId,
    items: body.items || [],
    total: body.total || 0,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  orders.unshift(order);
  res.status(201).json({ success: true, data: order });
});

app.patch('/api/orders/:id/status', (req, res) => {
  const { id } = req.params;
  const order = orders.find((o) => o.id === id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
  order.status = req.body.status || order.status;
  res.status(200).json({ success: true, data: order });
});

app.listen(PORT, () => {
  console.log(`✅ Order service running on http://localhost:${PORT}`);
});
