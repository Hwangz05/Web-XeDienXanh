const db = require("../database/connection");

const Brand = {
    // Lấy tất cả brand
    getAll() {
        return db.execute("SELECT * FROM brands");
    },

    // Lấy 1 brand theo id
    getOne(id) {
        return db.execute("SELECT * FROM brands WHERE id = ?", [id]);
    },

    // Tạo brand mới
    create(brand) {
        return db.execute(
            `INSERT INTO brands (name, country, description) VALUES (?, ?, ?)`,
            [brand.name, brand.country, brand.description]
        );
    },

    // Cập nhật brand
    update(id, brand) {
        return db.execute(
            `UPDATE brands SET name = ?, country = ?, description = ? WHERE id = ?`,
            [brand.name, brand.country, brand.description, id]
        );
    },

    // Xóa brand
    delete(id) {
        return db.execute("DELETE FROM brands WHERE id = ?", [id]);
    }
};

module.exports = Brand;
