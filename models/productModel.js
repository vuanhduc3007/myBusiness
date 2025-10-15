const db = require('./db'); // import từ file db.js

const Product = {
    // Hàm lấy toàn bộ sản phẩm
    getAll: (callback) => {
        const sql = 'SELECT * FROM products';
        db.query(sql, (err, results) => {
            if (err) throw err;
            callback(results);
        });
    }
};

module.exports = Product;
