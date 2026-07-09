const Order = require('../models/orderModel');
const Cart = require('../models/cartModel');

exports.viewCheckout = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const cartItems = await Cart.getCartByUserId(userId);

        if (!cartItems || cartItems.length === 0) {
            req.flash('error', 'Giỏ hàng của bạn đang trống.');
            return res.redirect('/cart');
        }

        const cartTotal = cartItems.reduce((total, item) => total + (item.quantity * (item.SalesPrice || 0)), 0);

        res.render('checkout', {
            title: 'Thanh toán',
            cartItems,
            cartTotal,
            user: req.session.user
        });
    } catch (error) {
        console.error('Lỗi tải trang thanh toán:', error);
        req.flash('error', 'Không thể tải trang thanh toán.');
        res.redirect('/cart');
    }
};

const vnpayService = require('../services/vnpayService');
const momoService = require('../services/momoService');

// ...
exports.processCheckout = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { full_name, phone, address, note, payment_method } = req.body;

        // 1. Lấy giỏ hàng
        const cartItems = await Cart.getCartByUserId(userId);
        if (!cartItems || cartItems.length === 0) {
            req.flash('error', 'Giỏ hàng của bạn đang trống.');
            return res.redirect('/cart');
        }

        const total_amount = cartItems.reduce((total, item) => total + (item.quantity * (item.SalesPrice || 0)), 0);

        // 2. Tạo Order với trạng thái pending
        const orderId = await Order.createOrder({
            user_id: userId,
            full_name,
            phone,
            address,
            note: note || '',
            total_amount,
            payment_method: payment_method || 'cod'
        });

        // 3. Thêm Order Items
        await Order.createOrderItems(orderId, cartItems);

        // 4. Xoá giỏ hàng
        await Cart.clearCart(userId);
        req.session.cartCount = 0;

        // 5. Xử lý chuyển hướng theo phương thức thanh toán
        if (payment_method === 'cod') {
            req.flash('success', 'Đặt hàng thành công! Chúng tôi sẽ liên hệ để giao hàng.');
            res.redirect('/orders'); // Tạm thời redirect về danh sách đơn hàng
        } else if (payment_method === 'vnpay') {
            const vnpUrl = vnpayService.createPaymentUrl(req, orderId, total_amount, 'Thanh toan don hang ' + orderId);
            res.redirect(vnpUrl);
        } else if (payment_method === 'momo') {
            const momoUrl = await momoService.createPaymentUrl(orderId, total_amount, 'Thanh toan don hang ' + orderId);
            res.redirect(momoUrl);
        } else {
            req.flash('error', 'Phương thức thanh toán không hợp lệ.');
            res.redirect('/orders');
        }

    } catch (error) {
        console.error('Lỗi khi xử lý thanh toán:', error);
        req.flash('error', 'Đã xảy ra lỗi khi tạo đơn hàng. Vui lòng thử lại.');
        res.redirect('/checkout');
    }
};

exports.viewOrders = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const orders = await Order.getOrdersByUserId(userId);
        
        // Trong dự án thực tế, có thể cần lấy chi tiết từng đơn hàng,
        // hoặc gọi AJAX khi click vào đơn hàng. Ở đây trả về danh sách orders cơ bản.
        // Tạm thời render ra 1 trang hoặc tái sử dụng index/products nếu chưa có giao diện
        // Sẽ xây dựng views/orders.ejs ở phần sau.
        res.send("Danh sách đơn hàng sẽ được hiển thị ở đây. (Phase sau)");
    } catch (error) {
        console.error('Lỗi khi lấy danh sách đơn hàng:', error);
        req.flash('error', 'Đã xảy ra lỗi.');
        res.redirect('/');
    }
};
