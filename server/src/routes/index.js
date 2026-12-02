const router = require('express').Router();
const { protect, restrictTo } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimit');
const auth = require('../controllers/auth');
const products = require('../controllers/products');
const categories = require('../controllers/categories');
const reviews = require('../controllers/reviews');
const users = require('../controllers/users');

router.get('/health', (_req, res) => res.json({ ok: true }));

// Xác thực
router.post('/auth/register', authLimiter, auth.register);
router.post('/auth/login', authLimiter, auth.login);
router.get('/auth/me', protect, auth.me);
router.patch('/auth/me', protect, auth.updateMe);

// Danh mục
router.get('/categories', categories.list);
router.post('/categories', protect, restrictTo('admin'), categories.create);
router.put('/categories/:id', protect, restrictTo('admin'), categories.update);
router.delete('/categories/:id', protect, restrictTo('admin'), categories.remove);

// Sản phẩm
router.get('/products', products.list);
router.get('/products/featured', products.featured);
router.get('/products/brands', products.brands);
router.get('/products/:id', products.detail);
router.post('/products', protect, restrictTo('admin'), products.create);
router.put('/products/:id', protect, restrictTo('admin'), products.update);
router.delete('/products/:id', protect, restrictTo('admin'), products.remove);

// Đánh giá
router.get('/products/:productId/reviews', reviews.list);
router.post('/products/:productId/reviews', protect, reviews.create);
router.delete('/reviews/:id', protect, reviews.remove);

// Người dùng (admin)
router.get('/users', protect, restrictTo('admin'), users.list);
router.patch('/users/:id/role', protect, restrictTo('admin'), users.setRole);

module.exports = router;
