const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { requireLogin } = require('../middleware/auth');

// Yêu cầu đăng nhập cho tất cả routes liên quan đến order/checkout
router.use(requireLogin);

// Xem trang thanh toán
router.get('/checkout', orderController.viewCheckout);

// Xử lý thanh toán
router.post('/checkout', orderController.processCheckout);

// Danh sách đơn hàng
router.get('/orders', orderController.viewOrders);

module.exports = router;
