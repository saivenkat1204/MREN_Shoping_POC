import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5002);
const MONGODB_URI = process.env.MONGODB_URI;

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));

const schema = new mongoose.Schema(
  {
    productId: { type: String, required: true, unique: true, trim: true, uppercase: true },
    productName: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    companyName: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    stockQuantity: { type: Number, default: 10, min: 0 },
    lowStockThreshold: { type: Number, default: 10, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Product = mongoose.model('ProductMs', schema);

app.get('/health', (req, res) => {
  res.status(200).json({ service: 'product-service', status: 'UP', timestamp: new Date().toISOString() });
});

app.get('/api/products/stats/summary', async (req, res) => {
  const [totalProducts, totalActiveProducts] = await Promise.all([
    Product.countDocuments({}),
    Product.countDocuments({ $or: [{ isActive: true }, { isActive: { $exists: false } }] }),
  ]);
  res.status(200).json({ success: true, data: { totalProducts, totalActiveProducts } });
});

app.get('/api/products', async (req, res) => {
  const { admin } = req.query;
  const filter = admin === 'true' ? {} : { isActive: true, stockQuantity: { $gt: 0 } };
  const data = await Product.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: data.length, data });
});

app.get('/api/products/:id', async (req, res) => {
  const { id } = req.params;
  const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { productId: id.toUpperCase() };
  const item = await Product.findOne(query);
  if (!item) return res.status(404).json({ success: false, message: 'Product not found' });
  return res.status(200).json({ success: true, data: item });
});

app.post('/api/products', async (req, res) => {
  const payload = req.body;
  const created = await Product.create({
    ...payload,
    productId: String(payload.productId).toUpperCase().trim(),
  });
  res.status(201).json({ success: true, data: created });
});

app.put('/api/products/:id', async (req, res) => {
  const { id } = req.params;
  const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { productId: id.toUpperCase() };
  const updated = await Product.findOneAndUpdate(query, req.body, { new: true, runValidators: true });
  if (!updated) return res.status(404).json({ success: false, message: 'Product not found' });
  res.status(200).json({ success: true, data: updated });
});

app.patch('/api/products/:id/inventory', async (req, res) => {
  const { id } = req.params;
  const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { productId: id.toUpperCase() };
  const updated = await Product.findOneAndUpdate(query, req.body, { new: true, runValidators: true });
  if (!updated) return res.status(404).json({ success: false, message: 'Product not found' });
  res.status(200).json({ success: true, data: updated });
});

const start = async () => {
  if (MONGODB_URI) {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Product service Mongo connected');
  }
  app.listen(PORT, () => console.log(`✅ Product service running on http://localhost:${PORT}`));
};

start().catch((e) => {
  console.error('❌ Product service start failed', e.message);
  process.exit(1);
});
