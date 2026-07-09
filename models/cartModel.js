const db = require('./db');

const Cart = {
    // Lấy giỏ hàng của user
    getCartByUserId: async (userId) => {
        const query = `
            SELECT c.id, c.quantity, c.product_id, 
                   p.ProductName, p.SalesPrice, p.product_image, p.stock
            FROM cart_items c
            JOIN products p ON c.product_id = p.id
            WHERE c.user_id = ?
            ORDER BY c.created_at DESC
        `;
        const [rows] = await db.query(query, [userId]);
        return rows;
    },

    // Thêm sản phẩm vào giỏ (hoặc cập nhật số lượng nếu đã có)
    addItem: async (userId, productId, quantity = 1) => {
        // Kiểm tra xem đã có trong giỏ chưa
        const [existing] = await db.query(
            'SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?',
            [userId, productId]
        );

        if (existing.length > 0) {
            // Đã có -> tăng số lượng
            const newQuantity = existing[0].quantity + quantity;
            await db.query(
                'UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?',
                [newQuantity, userId, productId]
            );
            return { action: 'updated', quantity: newQuantity };
        } else {
            // Chưa có -> thêm mới
            const [result] = await db.query(
                'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)',
                [userId, productId, quantity]
            );
            return { action: 'added', insertId: result.insertId };
        }
    },

    // Cập nhật số lượng của một sản phẩm
    updateQuantity: async (userId, productId, quantity) => {
        if (quantity <= 0) {
            return await Cart.removeItem(userId, productId);
        }
        const [result] = await db.query(
            'UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?',
            [quantity, userId, productId]
        );
        return result.affectedRows > 0;
    },

    // Xoá một sản phẩm khỏi giỏ
    removeItem: async (userId, productId) => {
        const [result] = await db.query(
            'DELETE FROM cart_items WHERE user_id = ? AND product_id = ?',
            [userId, productId]
        );
        return result.affectedRows > 0;
    },

    // Xoá toàn bộ giỏ hàng (sau khi thanh toán)
    clearCart: async (userId) => {
        const [result] = await db.query(
            'DELETE FROM cart_items WHERE user_id = ?',
            [userId]
        );
        return result.affectedRows;
    },

    // Đếm số lượng loại sản phẩm trong giỏ (hiển thị trên icon)
    countItems: async (userId) => {
        const [rows] = await db.query(
            'SELECT COUNT(*) as count FROM cart_items WHERE user_id = ?',
            [userId]
        );
        return rows[0].count;
    }
};

module.exports = Cart;
