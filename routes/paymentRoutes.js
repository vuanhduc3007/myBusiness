const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

// VNPay
router.get('/vnpay_return', paymentController.vnpayReturn);
router.get('/vnpay_ipn', paymentController.vnpayIpn);

// MoMo
router.get('/momo_return', paymentController.momoReturn);
router.post('/momo_ipn', paymentController.momoIpn);

module.exports = router;
