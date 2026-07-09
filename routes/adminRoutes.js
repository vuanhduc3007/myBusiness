const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { requireAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Bảo vệ tất cả routes admin
router.use(requireAdmin);

// Dashboard
router.get('/', adminController.getDashboard);

// Products
router.get('/products', adminController.getProducts);
router.post('/products/add', upload.single('product_image'), adminController.addProduct);
router.post('/products/delete/:id', adminController.deleteProduct);

// Orders
router.get('/orders', adminController.getOrders);
router.post('/orders/update/:id', adminController.updateOrderStatus);

module.exports = router;
