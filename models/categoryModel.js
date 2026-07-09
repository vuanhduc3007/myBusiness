const db = require('./db');

const Category = {
    // Lấy tất cả categories
    getAll: async () => {
        const [rows] = await db.query('SELECT * FROM categories ORDER BY id ASC');
        return rows;
    },

    // Lấy category theo ID
    getById: async (id) => {
        const [rows] = await db.query('SELECT * FROM categories WHERE id = ?', [id]);
        return rows[0] || null;
    },

    // Lấy category theo slug
    getBySlug: async (slug) => {
        const [rows] = await db.query('SELECT * FROM categories WHERE slug = ?', [slug]);
        return rows[0] || null;
    }
};

module.exports = Category;
