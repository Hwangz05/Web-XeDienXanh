// products.model.js (giả sử cấu trúc như này)
const db = require("../config/database");

module.exports = {
  getAll: async () => {
    const [rows] = await db.query("SELECT * FROM products");
    return rows;
  },

  getById: async (id) => {
    const [rows] = await db.query("SELECT * FROM products WHERE id = ?", [id]);
    return rows;
  },

  create: async (data) => {
    const [result] = await db.query(
      "INSERT INTO products (name, brand_id, category_id, price, stock, description, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)",
      data
    );
    return result;
  },

  update: async (id, data) => {
    const [result] = await db.query(
      "UPDATE products SET name=?, brand_id=?, category_id=?, price=?, stock=?, description=?, image_url=? WHERE id=?",
      [...data, id]
    );
    return result;
  },

  // ✅ THÊM METHOD MỚI
  updateMainImage: async (id, imageUrl) => {
    const [result] = await db.query(
      "UPDATE products SET image_url = ? WHERE id = ?",
      [imageUrl, id]
    );
    return result;
  },

  delete: async (id) => {
    const [result] = await db.query("DELETE FROM products WHERE id = ?", [id]);
    return result;
  }
};