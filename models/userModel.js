const db = require('./db');
const bcrypt = require('bcryptjs');

const User = {
    // Tìm user bằng username
    findByUsername: async (username) => {
        const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
        return rows[0] || null;
    },

    // Tìm user bằng email
    findByEmail: async (email) => {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0] || null;
    },

    // Tìm user bằng ID
    findById: async (id) => {
        const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
        return rows[0] || null;
    },

    // Tạo user mới
    create: async (userData) => {
        const { username, email, password_hash, full_name, role = 'customer' } = userData;
        const [result] = await db.query(
            'INSERT INTO users (username, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)',
            [username, email, password_hash, full_name, role]
        );
        return result.insertId;
    },

    // Cập nhật thông tin user
    updateProfile: async (id, data) => {
        const { full_name, phone, address } = data;
        const [result] = await db.query(
            'UPDATE users SET full_name = ?, phone = ?, address = ? WHERE id = ?',
            [full_name, phone, address, id]
        );
        return result.affectedRows > 0;
    }
};

module.exports = User;
