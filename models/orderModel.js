const db = require('./db');

const Order = {
    // Tạo đơn hàng mới
    createOrder: async (orderData) => {
        const { user_id, full_name, phone, address, note, total_amount, payment_method } = orderData;
        const [result] = await db.query(
            `INSERT INTO orders (user_id, full_name, phone, address, note, total_amount, payment_method) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [user_id, full_name, phone, address, note, total_amount, payment_method]
        );
        return result.insertId;
    },

    // Thêm chi tiết đơn hàng
    createOrderItems: async (orderId, cartItems) => {
        // cartItems là mảng các object { product_id, quantity, SalesPrice }
        if (!cartItems || cartItems.length === 0) return 0;

        const values = cartItems.map(item => [
            orderId, 
            item.product_id, 
            item.quantity, 
            item.SalesPrice
        ]);

        const [result] = await db.query(
            'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ?',
            [values]
        );
        return result.affectedRows;
    },

    // Lấy thông tin đơn hàng theo ID
    getOrderById: async (orderId, userId) => {
        const [rows] = await db.query(
            'SELECT * FROM orders WHERE id = ? AND user_id = ?',
            [orderId, userId]
        );
        return rows[0] || null;
    },

    // Lấy chi tiết các sản phẩm trong đơn hàng
    getOrderItems: async (orderId) => {
        const query = `
            SELECT oi.*, p.ProductName, p.product_image 
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = ?
        `;
        const [rows] = await db.query(query, [orderId]);
        return rows;
    },

    // Lấy danh sách đơn hàng của một user
    getOrdersByUserId: async (userId) => {
        const [rows] = await db.query(
            'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
            [userId]
        );
        return rows;
    },

    // Cập nhật trạng thái đơn hàng (cho Admin hoặc sau khi thanh toán online)
    updateOrderStatus: async (orderId, status, paymentStatus = null) => {
        let query = 'UPDATE orders SET order_status = ?';
        let params = [status];
        
        if (paymentStatus) {
            query += ', payment_status = ?';
            params.push(paymentStatus);
        }
        query += ' WHERE id = ?';
        params.push(orderId);

        const [result] = await db.query(query, params);
        return result.affectedRows > 0;
    },

    // --- ADMIN METHODS ---
    // Lấy toàn bộ đơn hàng
    getAllOrders: async () => {
        const [rows] = await db.query(
            'SELECT * FROM orders ORDER BY created_at DESC'
        );
        return rows;
    }
};

module.exports = Order;
