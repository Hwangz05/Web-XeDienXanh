const db = require("../database/connection");
const ProductImage = {
    create(product_id, filename) {
        return db.execute(
            "INSERT INTO product_images (product_id, image_url) VALUES (?, ?)",
            [product_id, filename]
        );
    },

    delete(id) {
        return db.execute(
            "DELETE FROM product_images WHERE id = ?",
            [id]
        );
    },

    findById(id) {
        return db.execute(
            "SELECT * FROM product_images WHERE id = ?",
            [id]
        );
    }
};

module.exports = ProductImage;
