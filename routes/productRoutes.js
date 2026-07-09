const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// Trang chủ
router.get('/', productController.getIndex);

// Trang sản phẩm (với filter, sort, search, pagination)
router.get('/products', productController.getProducts);

// Chi tiết sản phẩm
router.get('/products/:id', productController.getProductDetail);

// API: Tìm kiếm sản phẩm (AJAX)
router.get('/api/products/search', productController.searchProducts);

module.exports = router;
