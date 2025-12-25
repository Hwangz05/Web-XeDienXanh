// const mysql = require("mysql2");

// const db = mysql.createConnection({
//     host: "localhost",
//     user: "root",
//     password: "",
//     database: "xedienxanh"
// });

// db.connect(err => {
//     if (err) throw err;
//     console.log("✅ MySQL connected!");
// });

// module.exports = db;
const express = require('express');
const mysql = require('mysql2');

const cors = require('cors');
const app = express();

app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
    origin: ['http://127.0.0.1:5500', 'http://localhost:5500'],
    credentials: true
}));


//  Kết nối Database
const db = mysql.createConnection({
    host: 'localhost',
    user: 'group11',
    password: '112005',
    database: 'database',
    charset: 'utf8mb4'
});

db.connect(err => {
    if (err) {
        console.error(' Lỗi kết nối MySQL:', err.message);
    } else {
        console.log(' Đã kết nối thành công MySQL!');
    }
});

module.exports = db;
