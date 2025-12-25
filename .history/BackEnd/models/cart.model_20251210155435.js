const db = require("../database/connection");

const Cart = {
    create(cart) {
        return db.execute(
            `INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)`,
            [cart.user_id, cart.product_id, cart.quantity]
        );
    },

    getByUserId(user_id) {
        return db.execute(
            `SELECT * FROM cart WHERE user_id = ?`,
            [user_id]
        );
    },

    update(id, quantity) {
        return db.execute(
            `UPDATE cart SET quantity = ? WHERE id = ?`,
            [quantity, id]
        );
    },

    delete(id) {
        return db.execute(
            `DELETE FROM cart WHERE id = ?`,
            [id]
        );
    },

    // 🟢 THÊM 2 HÀM QUAN TRỌNG BỊ THIẾU
    getAll() {
        return db.execute("SELECT * FROM cart");
    },

    getOne(id) {
        return db.execute("SELECT * FROM cart WHERE id = ?", [id]);
    },
};

module.exports = Cart;
