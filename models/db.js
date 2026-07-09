require('dotenv').config();
const mysql = require('mysql2');

// Tạo connection pool để quản lý kết nối hiệu quả
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mybusiness',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Kiểm tra kết nối database
pool.getConnection((err, connection) => {
    if (err) {
        console.error('Database connection error:', err.message);
        return;
    }
    console.log('✅ Connected to MySQL database successfully');
    connection.release();
});

// Export promise-based pool để sử dụng async/await
module.exports = pool.promise();