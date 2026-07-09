const vnpayService = require('../services/vnpayService');
const momoService = require('../services/momoService');
const Order = require('../models/orderModel');

exports.vnpayReturn = async (req, res) => {
    let vnp_Params = req.query;
    let isSuccess = vnpayService.verifyReturnUrl(vnp_Params);
    let orderId = vnp_Params['vnp_TxnRef'];

    if (isSuccess && vnp_Params['vnp_ResponseCode'] === '00') {
        // Cập nhật trạng thái thành công
        await Order.updateOrderStatus(orderId, 'processing', 'paid');
        res.render('payment-result', { 
            title: 'Thanh toán thành công',
            success: true, 
            message: 'Đơn hàng của bạn đã được thanh toán thành công qua VNPay.',
            orderId 
        });
    } else {
        // Cập nhật trạng thái thất bại
        await Order.updateOrderStatus(orderId, 'pending', 'failed');
        res.render('payment-result', { 
            title: 'Thanh toán thất bại',
            success: false, 
            message: 'Giao dịch VNPay thất bại hoặc bị huỷ.',
            orderId 
        });
    }
};

exports.vnpayIpn = async (req, res) => {
    let vnp_Params = req.query;
    let isSuccess = vnpayService.verifyReturnUrl(vnp_Params);
    
    if (isSuccess) {
        let orderId = vnp_Params['vnp_TxnRef'];
        let rspCode = vnp_Params['vnp_ResponseCode'];
        
        if (rspCode === '00') {
            await Order.updateOrderStatus(orderId, 'processing', 'paid');
        } else {
            await Order.updateOrderStatus(orderId, 'pending', 'failed');
        }
        res.status(200).json({ RspCode: '00', Message: 'Confirm Success' });
    } else {
        res.status(200).json({ RspCode: '97', Message: 'Checksum failed' });
    }
};

exports.momoReturn = async (req, res) => {
    let isSuccess = momoService.verifyReturnUrl(req.query);
    let orderId = req.query.orderId;

    if (isSuccess) {
        await Order.updateOrderStatus(orderId, 'processing', 'paid');
        res.render('payment-result', { 
            title: 'Thanh toán thành công',
            success: true, 
            message: 'Đơn hàng của bạn đã được thanh toán thành công qua MoMo.',
            orderId 
        });
    } else {
        await Order.updateOrderStatus(orderId, 'pending', 'failed');
        res.render('payment-result', { 
            title: 'Thanh toán thất bại',
            success: false, 
            message: 'Giao dịch MoMo thất bại hoặc bị huỷ.',
            orderId 
        });
    }
};

exports.momoIpn = async (req, res) => {
    let isSuccess = momoService.verifyReturnUrl(req.body); // MoMo IPN uses POST body
    if (isSuccess) {
        let orderId = req.body.orderId;
        await Order.updateOrderStatus(orderId, 'processing', 'paid');
        res.status(204).send();
    } else {
        res.status(400).send();
    }
};
