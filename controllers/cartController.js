const Cart = require('../models/cartModel');

exports.viewCart = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const cartItems = await Cart.getCartByUserId(userId);
        
        // Tính tổng tiền
        const cartTotal = cartItems.reduce((total, item) => total + (item.quantity * (item.SalesPrice || 0)), 0);

        res.render('cart', {
            title: 'Giỏ hàng của bạn',
            cartItems,
            cartTotal
        });
    } catch (error) {
        console.error('Lỗi khi tải giỏ hàng:', error);
        req.flash('error', 'Không thể tải giỏ hàng, vui lòng thử lại.');
        res.redirect('back');
    }
};

exports.addToCart = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { productId, quantity } = req.body;
        
        if (!productId) {
            req.flash('error', 'Sản phẩm không hợp lệ.');
            return res.redirect('back');
        }

        const qty = parseInt(quantity, 10) || 1;
        await Cart.addItem(userId, productId, qty);

        // Cập nhật session cartCount
        req.session.cartCount = await Cart.countItems(userId);

        req.flash('success', 'Đã thêm sản phẩm vào giỏ hàng.');
        res.redirect(req.get('Referrer') || '/cart');
    } catch (error) {
        console.error('Lỗi khi thêm vào giỏ hàng:', error);
        req.flash('error', 'Không thể thêm sản phẩm vào giỏ hàng.');
        res.redirect('back');
    }
};

exports.updateCart = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { productId, action } = req.body;
        
        // Cần biết số lượng hiện tại hoặc tăng/giảm 1
        const cartItems = await Cart.getCartByUserId(userId);
        const item = cartItems.find(i => i.product_id == productId);
        
        if (!item) {
            return res.redirect('/cart');
        }

        let newQuantity = item.quantity;
        if (action === 'increase') newQuantity += 1;
        else if (action === 'decrease') newQuantity -= 1;
        
        await Cart.updateQuantity(userId, productId, newQuantity);
        
        // Nếu quantity = 0, item đã bị xoá, cần cập nhật cartCount
        req.session.cartCount = await Cart.countItems(userId);

        res.redirect('/cart');
    } catch (error) {
        console.error('Lỗi khi cập nhật giỏ hàng:', error);
        req.flash('error', 'Lỗi khi cập nhật giỏ hàng.');
        res.redirect('/cart');
    }
};

exports.removeFromCart = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { productId } = req.params;

        await Cart.removeItem(userId, productId);
        req.session.cartCount = await Cart.countItems(userId);

        req.flash('success', 'Đã xoá sản phẩm khỏi giỏ hàng.');
        res.redirect('/cart');
    } catch (error) {
        console.error('Lỗi khi xoá sản phẩm:', error);
        req.flash('error', 'Không thể xoá sản phẩm khỏi giỏ hàng.');
        res.redirect('/cart');
    }
};
