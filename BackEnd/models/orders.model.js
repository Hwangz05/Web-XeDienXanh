const db = require("../database/connection");

const Order = {
    create(order) {
        return db.execute(
            `INSERT INTO orders (user_id, total_price, status, address, phone)
             VALUES (?, ?, ?, ?, ?)`,
            [order.user_id, order.total_price, order.status, order.address, order.phone]
        );
    },

    findById(id) {
        return db.execute(
            `SELECT * FROM orders WHERE id = ?`,
            [id]
        );
    },

    findByUser(user_id) {
        return db.execute(
            `SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC`,
            [user_id]
        );
    },

    updateStatus(id, status) {
        return db.execute(
            `UPDATE orders SET status = ? WHERE id = ?`,
            [status, id]
        );
    }
};

module.exports = Order;
