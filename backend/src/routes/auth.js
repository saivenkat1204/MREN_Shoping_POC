import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
	try {
		const { email, password } = req.body;

		if (!email || !password) {
			return res.status(400).json({
				success: false,
				message: 'Email and password are required',
			});
		}

		const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');

		if (!user) {
			return res.status(401).json({
				success: false,
				message: 'Invalid email or password',
			});
		}

		if (!user.isActive) {
			return res.status(403).json({
				success: false,
				message: 'User is disabled',
			});
		}

		const isPasswordValid = await user.comparePassword(password);
		if (!isPasswordValid) {
			return res.status(401).json({
				success: false,
				message: 'Invalid email or password',
			});
		}

		const token = jwt.sign(
			{
				userId: user._id,
				email: user.email,
				role: user.role,
			},
			process.env.JWT_SECRET || 'dev_jwt_secret',
			{ expiresIn: process.env.JWT_EXPIRES_IN || process.env.JWT_EXPIRE || '1d' }
		);

		return res.status(200).json({
			success: true,
			message: 'Login successful',
			data: {
				token,
				user: {
					id: user._id,
					name: user.name,
					email: user.email,
					role: user.role,
				},
			},
		});
	} catch (error) {
		return next(error);
	}
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res, next) => {
	try {
		const user = await User.findById(req.user.userId);
		if (!user) {
			return res.status(404).json({
				success: false,
				message: 'User not found',
			});
		}

		return res.status(200).json({
			success: true,
			data: {
				id: user._id,
				name: user.name,
				email: user.email,
				role: user.role,
			},
		});
	} catch (error) {
		return next(error);
	}
});

export default router;
