import express from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';

const router = express.Router();

// GET /api/products/stats/summary
router.get('/stats/summary', async (req, res, next) => {
	try {
		const validFilter = {
			productName: { $exists: true, $ne: '' },
			productId: { $exists: true, $ne: '' },
			category: { $exists: true, $ne: '' },
			companyName: { $exists: true, $ne: '' },
			image: { $exists: true, $ne: '' },
			price: { $gt: 0 },
		};

		const activeValidFilter = {
			...validFilter,
			$or: [{ isActive: true }, { isActive: { $exists: false } }],
		};

		const [totalProducts, totalValidProducts, totalActiveProducts] = await Promise.all([
			Product.countDocuments({}),
			Product.countDocuments(validFilter),
			Product.countDocuments(activeValidFilter),
		]);

		return res.status(200).json({
			success: true,
			data: {
				totalProducts,
				totalValidProducts,
				totalActiveProducts,
			},
		});
	} catch (error) {
		return next(error);
	}
});

// GET /api/products/inventory
router.get('/inventory', async (req, res, next) => {
	try {
		const products = await Product.find({}, 'productId productName category companyName stockQuantity lowStockThreshold isActive updatedAt').sort({ updatedAt: -1 });

		const data = products.map((product) => ({
			_id: product._id,
			productId: product.productId,
			productName: product.productName,
			category: product.category,
			companyName: product.companyName,
			stockQuantity: product.stockQuantity,
			lowStockThreshold: product.lowStockThreshold,
			isActive: product.isActive,
			status:
				!product.isActive
					? 'inactive'
					: product.stockQuantity === 0
						? 'out_of_stock'
						: product.stockQuantity <= product.lowStockThreshold
							? 'low_stock'
							: 'in_stock',
			updatedAt: product.updatedAt,
		}));

		return res.status(200).json({
			success: true,
			count: data.length,
			data,
		});
	} catch (error) {
		return next(error);
	}
});

// GET /api/products/inventory/summary
router.get('/inventory/summary', async (req, res, next) => {
	try {
		const products = await Product.find({}, 'stockQuantity lowStockThreshold isActive');

		const summary = products.reduce(
			(acc, item) => {
				acc.totalProducts += 1;
				acc.totalStockUnits += item.stockQuantity || 0;

				if (item.isActive) {
					acc.activeProducts += 1;
				} else {
					acc.inactiveProducts += 1;
				}

				if ((item.stockQuantity || 0) === 0) {
					acc.outOfStock += 1;
				} else if ((item.stockQuantity || 0) <= (item.lowStockThreshold || 0)) {
					acc.lowStock += 1;
				} else {
					acc.inStock += 1;
				}

				return acc;
			},
			{ totalProducts: 0, activeProducts: 0, inactiveProducts: 0, inStock: 0, lowStock: 0, outOfStock: 0, totalStockUnits: 0 }
		);

		return res.status(200).json({
			success: true,
			data: summary,
		});
	} catch (error) {
		return next(error);
	}
});

// GET /api/products
router.get('/', async (req, res, next) => {
	try {
		const { admin } = req.query;
		const filter =
			admin === 'true'
				? {}
				: {
					isActive: true,
					$or: [{ stockQuantity: { $gt: 0 } }, { stockQuantity: { $exists: false } }],
				};
		const products = await Product.find(filter).sort({ createdAt: -1 });

		res.status(200).json({
			success: true,
			count: products.length,
			data: products,
		});
	} catch (error) {
		next(error);
	}
});

// GET /api/products/:id
router.get('/:id', async (req, res, next) => {
	try {
		const { id } = req.params;
		const { admin } = req.query;

		const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { productId: id.toUpperCase() };
		const product = await Product.findOne(query);

		if (!product) {
			return res.status(404).json({
				success: false,
				message: 'Product not found',
			});
		}

		const hasPositiveStock =
			typeof product.stockQuantity === 'number' ? product.stockQuantity > 0 : true;

		if (admin !== 'true' && (!product.isActive || !hasPositiveStock)) {
			return res.status(404).json({
				success: false,
				message: 'Product not available',
			});
		}

		return res.status(200).json({
			success: true,
			data: product,
		});
	} catch (error) {
		return next(error);
	}
});

// POST /api/products
router.post('/', async (req, res, next) => {
	try {
		const { productName, productId, category, price, companyName, image, stockQuantity, lowStockThreshold, isActive } = req.body;

		if (!productName || !productId || !category || !price || !companyName || !image) {
			return res.status(400).json({
				success: false,
				message: 'productName, productId, category, price, companyName and image are required',
			});
		}

		const normalizedProductId = String(productId).trim().toUpperCase();
		const existingProduct = await Product.findOne({ productId: normalizedProductId });

		if (existingProduct) {
			return res.status(409).json({
				success: false,
				message: 'Product ID already exists',
			});
		}

		const numericPrice = Number(price);
		if (Number.isNaN(numericPrice) || numericPrice <= 0) {
			return res.status(400).json({
				success: false,
				message: 'Price must be a valid number greater than 0',
			});
		}

		const numericStockQuantity = stockQuantity === undefined ? 10 : Number(stockQuantity);
		if (!Number.isInteger(numericStockQuantity) || numericStockQuantity < 0) {
			return res.status(400).json({
				success: false,
				message: 'stockQuantity must be a whole number greater than or equal to 0',
			});
		}

		const numericLowStockThreshold = lowStockThreshold === undefined ? 10 : Number(lowStockThreshold);
		if (!Number.isInteger(numericLowStockThreshold) || numericLowStockThreshold < 0) {
			return res.status(400).json({
				success: false,
				message: 'lowStockThreshold must be a whole number greater than or equal to 0',
			});
		}

		const normalizedIsActive = isActive === undefined ? true : Boolean(isActive);

		const product = await Product.create({
			productName: String(productName).trim(),
			productId: normalizedProductId,
			category: String(category).trim(),
			price: numericPrice,
			companyName: String(companyName).trim(),
			image: String(image),
			stockQuantity: numericStockQuantity,
			lowStockThreshold: numericLowStockThreshold,
			isActive: normalizedIsActive,
		});

		return res.status(201).json({
			success: true,
			message: 'Product created successfully',
			data: product,
		});
	} catch (error) {
		return next(error);
	}
});

// PUT /api/products/:id
router.put('/:id', async (req, res, next) => {
	try {
		const { id } = req.params;
		const { productName, productId, category, price, companyName, image, stockQuantity, lowStockThreshold, isActive } = req.body;

		const findQuery = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { productId: id.toUpperCase() };
		const existingProduct = await Product.findOne(findQuery);

		if (!existingProduct) {
			return res.status(404).json({
				success: false,
				message: 'Product not found',
			});
		}

		const updateData = {};

		if (productName !== undefined) {
			if (!String(productName).trim()) {
				return res.status(400).json({ success: false, message: 'productName cannot be empty' });
			}
			updateData.productName = String(productName).trim();
		}

		if (category !== undefined) {
			if (!String(category).trim()) {
				return res.status(400).json({ success: false, message: 'category cannot be empty' });
			}
			updateData.category = String(category).trim();
		}

		if (companyName !== undefined) {
			if (!String(companyName).trim()) {
				return res.status(400).json({ success: false, message: 'companyName cannot be empty' });
			}
			updateData.companyName = String(companyName).trim();
		}

		if (image !== undefined) {
			if (!String(image).trim()) {
				return res.status(400).json({ success: false, message: 'image cannot be empty' });
			}
			updateData.image = String(image);
		}

		if (price !== undefined) {
			const numericPrice = Number(price);
			if (Number.isNaN(numericPrice) || numericPrice <= 0) {
				return res.status(400).json({
					success: false,
					message: 'Price must be a valid number greater than 0',
				});
			}
			updateData.price = numericPrice;
		}

		if (productId !== undefined) {
			const normalizedProductId = String(productId).trim().toUpperCase();
			if (!normalizedProductId) {
				return res.status(400).json({ success: false, message: 'productId cannot be empty' });
			}

			const duplicateProduct = await Product.findOne({
				productId: normalizedProductId,
				_id: { $ne: existingProduct._id },
			});

			if (duplicateProduct) {
				return res.status(409).json({
					success: false,
					message: 'Product ID already exists',
				});
			}

			updateData.productId = normalizedProductId;
		}

		if (stockQuantity !== undefined) {
			const numericStockQuantity = Number(stockQuantity);
			if (!Number.isInteger(numericStockQuantity) || numericStockQuantity < 0) {
				return res.status(400).json({
					success: false,
					message: 'stockQuantity must be a whole number greater than or equal to 0',
				});
			}
			updateData.stockQuantity = numericStockQuantity;
		}

		if (lowStockThreshold !== undefined) {
			const numericLowStockThreshold = Number(lowStockThreshold);
			if (!Number.isInteger(numericLowStockThreshold) || numericLowStockThreshold < 0) {
				return res.status(400).json({
					success: false,
					message: 'lowStockThreshold must be a whole number greater than or equal to 0',
				});
			}
			updateData.lowStockThreshold = numericLowStockThreshold;
		}

		if (isActive !== undefined) {
			updateData.isActive = Boolean(isActive);
		}

		const updatedProduct = await Product.findByIdAndUpdate(existingProduct._id, updateData, {
			new: true,
			runValidators: true,
		});

		return res.status(200).json({
			success: true,
			message: 'Product updated successfully',
			data: updatedProduct,
		});
	} catch (error) {
		return next(error);
	}
});

// PATCH /api/products/:id/inventory
router.patch('/:id/inventory', async (req, res, next) => {
	try {
		const { id } = req.params;
		const { stockQuantity, lowStockThreshold, isActive } = req.body;

		if (stockQuantity === undefined && lowStockThreshold === undefined && isActive === undefined) {
			return res.status(400).json({
				success: false,
				message: 'Provide stockQuantity and/or lowStockThreshold and/or isActive',
			});
		}

		const findQuery = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { productId: id.toUpperCase() };
		const product = await Product.findOne(findQuery);

		if (!product) {
			return res.status(404).json({
				success: false,
				message: 'Product not found',
			});
		}

		if (stockQuantity !== undefined) {
			const numericStockQuantity = Number(stockQuantity);
			if (!Number.isInteger(numericStockQuantity) || numericStockQuantity < 0) {
				return res.status(400).json({
					success: false,
					message: 'stockQuantity must be a whole number greater than or equal to 0',
				});
			}
			product.stockQuantity = numericStockQuantity;
		}

		if (lowStockThreshold !== undefined) {
			const numericLowStockThreshold = Number(lowStockThreshold);
			if (!Number.isInteger(numericLowStockThreshold) || numericLowStockThreshold < 0) {
				return res.status(400).json({
					success: false,
					message: 'lowStockThreshold must be a whole number greater than or equal to 0',
				});
			}
			product.lowStockThreshold = numericLowStockThreshold;
		}

		if (isActive !== undefined) {
			product.isActive = Boolean(isActive);
		}

		await product.save();

		return res.status(200).json({
			success: true,
			message: 'Inventory updated successfully',
			data: product,
		});
	} catch (error) {
		return next(error);
	}
});

export default router;
