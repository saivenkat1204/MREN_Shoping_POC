import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5004);

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(morgan('dev'));
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ service: 'notification-service', status: 'UP', timestamp: new Date().toISOString() });
});

app.post('/api/notifications/email', (req, res) => {
  const { to, subject, message } = req.body;
  if (!to || !subject || !message) {
    return res.status(400).json({ success: false, message: 'to, subject, message are required' });
  }

  // Placeholder: integrate nodemailer/provider in next phase.
  console.log('📧 Email notification queued:', { to, subject });

  return res.status(202).json({
    success: true,
    message: 'Email notification accepted',
    data: { to, subject, status: 'queued' },
  });
});

app.listen(PORT, () => {
  console.log(`✅ Notification service running on http://localhost:${PORT}`);
});
