const db = require("../database/connection");

const Cart = {

    // 🟢 CREATE CART (tự động update nếu trùng)
    async create(cart) {
        // 1. Kiểm tra xem cart đã có dòng user_id + product_id chưa
        const [rows] = await db.execute(
            `SELECT * FROM cart WHERE user_id = ? AND product_id = ?`,
            [cart.user_id, cart.product_id]
        );

        if (rows.length > 0) {
            // 2. Nếu có rồi → tăng số lượng
            return db.execute(
                `UPDATE cart 
                 SET quantity = quantity + ? 
                 WHERE user_id = ? AND product_id = ?`,
                [cart.quantity, cart.user_id, cart.product_id]
            );
        }

        // 3. Nếu CHƯA có → tạo dòng mới
        return db.execute(
            `INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)`,
            [cart.user_id, cart.product_id, cart.quantity]
        );
    },

    // 🟢 Lấy toàn bộ cart
    getAll() {
        return db.execute("SELECT * FROM cart");
    },

    // 🟢 Lấy 1 dòng cart theo id
    getOne(id) {
        return db.execute("SELECT * FROM cart WHERE id = ?", [id]);
    },

    // 🟢 Lấy cart theo user
    getByUserId(user_id) {
        return db.execute(
            `SELECT * FROM cart WHERE user_id = ?`,
            [user_id]
        );
    },
    getByUserIdAndProduct(user_id, product_id) {
        return db.execute(
            `SELECT * FROM cart WHERE user_id = ? AND product_id = ?`,
            [user_id, product_id]
        );
    },
    getUserCartDetail(user_id) {
        return db.execute(`
        SELECT 
            cart.id AS cart_id,
            cart.quantity,
            products.id AS product_id,
            products.name,
            products.price,
            products.image_url
        FROM cart
        INNER JOIN products 
            ON cart.product_id = products.id
        WHERE cart.user_id = ?
    `, [user_id]);
    },
    getCartCount(user_id) {
        return db.execute(
            `SELECT SUM(quantity) AS count 
         FROM cart 
         WHERE user_id = ?`,
            [user_id]
        );
    },

    // 🟢 Cập nhật quantity
    update(id, quantity) {
        return db.execute(
            `UPDATE cart SET quantity = ? WHERE id = ?`,
            [quantity, id]
        );
    },

    // 🟢 Xoá 1 dòng cart
    delete(id) {
        return db.execute(
            `DELETE FROM cart WHERE id = ?`,
            [id]
        );
    }
};

module.exports = Cart;
