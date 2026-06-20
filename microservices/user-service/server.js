import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5001);
const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret';

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(morgan('dev'));
app.use(express.json());

const users = [
  { id: 'u-admin', name: 'Admin User', email: 'admin@test.com', passwordHash: bcrypt.hashSync('Admin@123', 10), role: 'admin', isActive: true },
  { id: 'u-1', name: 'Test User One', email: 'user1@test.com', passwordHash: bcrypt.hashSync('User@123', 10), role: 'user', isActive: true },
  { id: 'u-2', name: 'Test User Two', email: 'user2@test.com', passwordHash: bcrypt.hashSync('User@123', 10), role: 'user', isActive: true },
];

const auth = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, message: 'No token provided' });
    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

app.get('/health', (req, res) => {
  res.status(200).json({ service: 'user-service', status: 'UP', timestamp: new Date().toISOString() });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password are required' });

  const user = users.find((u) => u.email === String(email).toLowerCase().trim());
  if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ success: false, message: 'Invalid email or password' });

  const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });

  return res.status(200).json({
    success: true,
    data: { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } },
  });
});

app.get('/api/users/me', auth, (req, res) => {
  const user = users.find((u) => u.id === req.user.userId);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  return res.status(200).json({ success: true, data: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

app.listen(PORT, () => {
  console.log(`✅ User service running on http://localhost:${PORT}`);
});
