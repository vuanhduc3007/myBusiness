const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// Trang chủ
router.get('/', productController.getIndex);

// Trang sản phẩm
router.get('/products', productController.getProducts);

module.exports = router;
