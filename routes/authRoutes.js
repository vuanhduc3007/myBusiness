const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Xử lý Đăng ký
router.post('/register', authController.register);

// Xử lý Đăng nhập
router.post('/login', authController.login);

// Xử lý Đăng xuất
router.get('/logout', authController.logout);

module.exports = router;
