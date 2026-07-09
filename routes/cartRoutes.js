const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { requireLogin } = require('../middleware/auth');

// Tất cả route giỏ hàng đều yêu cầu đăng nhập
router.use(requireLogin);

// Xem giỏ hàng
router.get('/', cartController.viewCart);

// Thêm vào giỏ
router.post('/add', cartController.addToCart);

// Cập nhật số lượng
router.post('/update', cartController.updateCart);

// Xoá sản phẩm
router.post('/remove/:productId', cartController.removeFromCart);

module.exports = router;
