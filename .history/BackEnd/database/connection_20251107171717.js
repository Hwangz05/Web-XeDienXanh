
const mysql = require('mysql2/promise');
require('dotenv').config();
//  Kết nối Database
const db = mysql.createConnection({
    host: 'localhost',
    user: 'group11',
    password: '112005',
    database: 'database',
    charset: 'utf8mb4',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// db.connect(err => {
//     if (err) {
//         console.error(' Lỗi kết nối MySQL:', err.message);
//     } else {
//         console.log(' Đã kết nối thành công MySQL!');
//     }
// });

module.exports = db;
