const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Baytuanloc2.0",
    database: "mybusiness",
});

connection.connect((err) => {
    if (err) {
        console.error('Database connection error:', err);
        throw err;
    }
    console.log('Connected to database successfully');
});

// Test if query method exists
console.log('Connection has query method:', typeof connection.query === 'function');

module.exports = connection;