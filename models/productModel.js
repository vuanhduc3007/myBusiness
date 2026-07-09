const db = require('./db'); // import pool.promise() từ db.js

const Product = {
    // Lấy toàn bộ sản phẩm
    getAll: async () => {
        const [rows] = await db.query('SELECT * FROM products WHERE is_active = 1');
        return rows;
    },

    // Lấy sản phẩm theo ID
    getById: async (id) => {
        const [rows] = await db.query('SELECT * FROM products WHERE id = ? AND is_active = 1', [id]);
        return rows[0] || null;
    },

    // Lấy sản phẩm nổi bật cho trang chủ
    getFeatured: async (limit = 10) => {
        const [rows] = await db.query(
            'SELECT * FROM products WHERE is_featured = 1 AND is_active = 1 ORDER BY created_at DESC LIMIT ?',
            [limit]
        );
        return rows;
    },

    // Lấy sản phẩm có filter, sort, search, pagination
    getFiltered: async ({ category, sort, search, page = 1, limit = 20 }) => {
        let sql = 'SELECT p.* FROM products p';
        let countSql = 'SELECT COUNT(*) as total FROM products p';
        const params = [];
        const countParams = [];
        const conditions = ['p.is_active = 1'];

        // Join categories nếu filter theo category
        if (category) {
            sql += ' LEFT JOIN categories c ON p.category_id = c.id';
            countSql += ' LEFT JOIN categories c ON p.category_id = c.id';
            conditions.push('c.slug = ?');
            params.push(category);
            countParams.push(category);
        }

        // Search
        if (search) {
            conditions.push('(p.ProductName LIKE ? OR p.description LIKE ?)');
            const searchTerm = `%${search}%`;
            params.push(searchTerm, searchTerm);
            countParams.push(searchTerm, searchTerm);
        }

        // Build WHERE clause
        if (conditions.length > 0) {
            const whereClause = ' WHERE ' + conditions.join(' AND ');
            sql += whereClause;
            countSql += whereClause;
        }

        // Sort
        switch (sort) {
            case 'price_asc':
                sql += ' ORDER BY p.SalesPrice ASC';
                break;
            case 'price_desc':
                sql += ' ORDER BY p.SalesPrice DESC';
                break;
            case 'newest':
                sql += ' ORDER BY p.created_at DESC';
                break;
            case 'bestselling':
                sql += ' ORDER BY p.sold_count DESC';
                break;
            case 'popular':
            default:
                sql += ' ORDER BY p.sold_count DESC, p.rating DESC';
                break;
        }

        // Pagination
        const offset = (page - 1) * limit;
        sql += ' LIMIT ? OFFSET ?';
        params.push(limit, offset);

        // Execute queries
        const [products] = await db.query(sql, params);
        const [countResult] = await db.query(countSql, countParams);
        const total = countResult[0].total;
        const totalPages = Math.ceil(total / limit);

        return {
            products,
            currentPage: page,
            totalPages,
            total
        };
    },

    // Lấy sản phẩm liên quan (cùng category)
    getRelated: async (categoryId, excludeId, limit = 5) => {
        const [rows] = await db.query(
            'SELECT * FROM products WHERE category_id = ? AND id != ? AND is_active = 1 ORDER BY RAND() LIMIT ?',
            [categoryId, excludeId, limit]
        );
        return rows;
    },

    // Tìm kiếm sản phẩm (API)
    search: async (keyword, limit = 10) => {
        const [rows] = await db.query(
            'SELECT id, ProductName, SalesPrice, product_image FROM products WHERE ProductName LIKE ? AND is_active = 1 LIMIT ?',
            [`%${keyword}%`, limit]
        );
        return rows;
    },

    // --- ADMIN METHODS ---
    
    // Thêm sản phẩm mới
    addProduct: async (productData) => {
        const { ProductName, SalesPrice, category_id, description, brand, origin, stock, product_image, is_featured } = productData;
        const [result] = await db.query(
            `INSERT INTO products (ProductName, SalesPrice, category_id, description, brand, origin, stock, product_image, is_featured) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [ProductName, SalesPrice, category_id, description, brand, origin, stock, product_image, is_featured || 0]
        );
        return result.insertId;
    },

    // Cập nhật sản phẩm
    updateProduct: async (id, productData) => {
        // Tự động generate câu query SET dựa vào các trường truyền vào
        const keys = Object.keys(productData);
        if (keys.length === 0) return false;
        
        const setString = keys.map(key => `${key} = ?`).join(', ');
        const values = Object.values(productData);
        values.push(id); // push id vào cuối cho mệnh đề WHERE

        const [result] = await db.query(
            `UPDATE products SET ${setString} WHERE id = ?`,
            values
        );
        return result.affectedRows > 0;
    },

    // Xoá (ẩn) sản phẩm
    deleteProduct: async (id) => {
        // Soft delete
        const [result] = await db.query(
            'UPDATE products SET is_active = 0 WHERE id = ?',
            [id]
        );
        return result.affectedRows > 0;
    }
};

module.exports = Product;
