// models/productImage.model.js
const db = require("../config/database");

module.exports = {
    create: async (productId, imageUrl) => {
        const [result] = await db.query(
            "INSERT INTO product_images (product_id, image_url) VALUES (?, ?)",
            [productId, imageUrl]
        );
        return result;
    },

    findById: async (id) => {
        const [rows] = await db.query("SELECT * FROM product_images WHERE id = ?", [id]);
        return rows;
    },

    getByProductId: async (productId) => {
        const [rows] = await db.query(
            "SELECT id, product_id, image_url as url FROM product_images WHERE product_id = ?",
            [productId]
        );
        return rows;
    },

    delete: async (id) => {
        const [result] = await db.query("DELETE FROM product_images WHERE id = ?", [id]);
        return result;
    }
};