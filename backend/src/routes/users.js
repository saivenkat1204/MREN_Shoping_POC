import express from 'express';
import User from '../models/User.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// GET /api/users/admin/summary (admin only)
router.get('/admin/summary', authenticate, authorize(['admin']), async (req, res, next) => {
	try {
		const startOfMonth = new Date();
		startOfMonth.setDate(1);
		startOfMonth.setHours(0, 0, 0, 0);

		const [totalUsers, activeUsers, inactiveUsers, newUsersThisMonth] = await Promise.all([
			User.countDocuments({role: 'user'}),
			User.countDocuments({ role: 'user', isActive: true }),
			User.countDocuments({ role: 'user', isActive: false }),
			User.countDocuments({ role: 'user', createdAt: { $gte: startOfMonth } }),
		]);

		return res.status(200).json({
			success: true,
			data: {
				totalUsers,
				activeUsers,
				inactiveUsers,
				newUsersThisMonth,
			},
		});
	} catch (error) {
		return next(error);
	}
});

export default router;
