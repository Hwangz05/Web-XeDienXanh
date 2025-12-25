const mysql = require('mysql2/promise');
require('dotenv').config();

// ✅ Sửa: Dùng createPool thay vì createConnection
const db = mysql.createPool({
    host: 'localhost',
    user: 'group11',    
    password: '112005',
    database: 'database',
    charset: 'utf8mb4',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = db;