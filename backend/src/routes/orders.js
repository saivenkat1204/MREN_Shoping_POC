import express from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { sendOrderConfirmationEmail } from '../services/mailer.js';

const router = express.Router();

// POST /api/orders (user places order)
router.post('/', authenticate, async (req, res, next) => {
	try {
		const { productId, quantity = 1 } = req.body;

		if (!productId) {
			return res.status(400).json({
				success: false,
				message: 'productId is required',
			});
		}

		const numericQuantity = Number(quantity);
		if (!Number.isInteger(numericQuantity) || numericQuantity <= 0) {
			return res.status(400).json({
				success: false,
				message: 'quantity must be a whole number greater than 0',
			});
		}

		const productQuery = mongoose.Types.ObjectId.isValid(productId)
			? { _id: productId }
			: { productId: String(productId).toUpperCase() };

		const product = await Product.findOne(productQuery);

		if (!product) {
			return res.status(404).json({ success: false, message: 'Product not found' });
		}

		if (!product.isActive) {
			return res.status(400).json({ success: false, message: 'Product is inactive' });
		}

		if ((product.stockQuantity || 0) < numericQuantity) {
			return res.status(400).json({ success: false, message: 'Insufficient stock' });
		}

		const user = await User.findById(req.user.userId);
		if (!user) {
			return res.status(404).json({ success: false, message: 'User not found' });
		}

		const orderItem = {
			productId: product.productId,
			productName: product.productName,
			price: Number(product.price),
			quantity: numericQuantity,
			image: product.image,
		};

		const totalAmount = Number(product.price) * numericQuantity;

		const order = await Order.create({
			userId: user._id,
			userName: user.name,
			userEmail: user.email,
			items: [orderItem],
			totalAmount,
			status: 'pending',
		});

		product.stockQuantity = Math.max(0, (product.stockQuantity || 0) - numericQuantity);
		await product.save();

		await sendOrderConfirmationEmail({
			to: user.email,
			order,
		});

		return res.status(201).json({
			success: true,
			message: 'Order placed successfully',
			data: order,
		});
	} catch (error) {
		return next(error);
	}
});

// GET /api/orders/my (logged-in user's orders)
router.get('/my', authenticate, async (req, res, next) => {
	try {
		const orders = await Order.find({ userId: req.user.userId }).sort({ createdAt: -1 });
		return res.status(200).json({ success: true, count: orders.length, data: orders });
	} catch (error) {
		return next(error);
	}
});

// GET /api/orders/admin (admin only)
router.get('/admin', authenticate, authorize(['admin']), async (req, res, next) => {
	try {
		const orders = await Order.find({}).sort({ createdAt: -1 });
		return res.status(200).json({ success: true, count: orders.length, data: orders });
	} catch (error) {
		return next(error);
	}
});

// GET /api/orders/admin/summary (admin only)
router.get('/admin/summary', authenticate, authorize(['admin']), async (req, res, next) => {
	try {
		const startOfDay = new Date();
		startOfDay.setHours(0, 0, 0, 0);
		const endOfDay = new Date();
		endOfDay.setHours(23, 59, 59, 999);

		const [totalOrders, pendingOrders, confirmedOrders, shippedOrders, deliveredOrders, cancelledOrders] =
			await Promise.all([
				Order.countDocuments({}),
				Order.countDocuments({ status: 'pending' }),
				Order.countDocuments({ status: 'confirmed' }),
				Order.countDocuments({ status: 'shipped' }),
				Order.countDocuments({ status: 'delivered' }),
				Order.countDocuments({ status: 'cancelled' }),
			]);

		const todayOrders = await Order.find({ createdAt: { $gte: startOfDay, $lte: endOfDay } }, 'totalAmount status');
		const todayTotalOrders = todayOrders.length;
		const todaySuccessfulOrders = todayOrders.filter((item) => item.status !== 'cancelled').length;
		const todayPaymentsAmount = todayOrders
			.filter((item) => item.status !== 'cancelled')
			.reduce((sum, item) => sum + Number(item.totalAmount || 0), 0);
		const todayPaymentSuccessRate =
			todayTotalOrders > 0 ? Number(((todaySuccessfulOrders / todayTotalOrders) * 100).toFixed(2)) : 0;

		return res.status(200).json({
			success: true,
			data: {
				totalOrders,
				pendingOrders,
				confirmedOrders,
				shippedOrders,
				deliveredOrders,
				cancelledOrders,
				todayTotalOrders,
				todaySuccessfulOrders,
				todayPaymentsAmount,
				todayPaymentSuccessRate,
			},
		});
	} catch (error) {
		return next(error);
	}
});

// PATCH /api/orders/:id/status (admin only)
router.patch('/:id/status', authenticate, authorize(['admin']), async (req, res, next) => {
	try {
		const { id } = req.params;
		const { status } = req.body;

		if (!['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].includes(status)) {
			return res.status(400).json({ success: false, message: 'Invalid order status' });
		}

		const order = await Order.findByIdAndUpdate(
			id,
			{ status },
			{ new: true, runValidators: true }
		);

		if (!order) {
			return res.status(404).json({ success: false, message: 'Order not found' });
		}

		return res.status(200).json({ success: true, message: 'Order status updated', data: order });
	} catch (error) {
		return next(error);
	}
});

export default router;
