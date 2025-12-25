const db = require("../database/connection");

module.exports = {
  async getAll() {
    // ✅ SELECT * sẽ lấy TẤT CẢ các cột, không chỉ specifications
    const [rows] = await db.query("SELECT * FROM products");
    return rows;
  },

  async getById(id) {
    const [rows] = await db.query("SELECT * FROM products WHERE id = ?", [id]);
    return rows;
  },

  async create(data) {
    // ✅ Chỉ thêm specifications nếu có 8 params
    const sql = `
      INSERT INTO products (name, brand_id, category_id, price, stock, description, image_url, specifications)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.query(sql, data);
    return result;
  },

  async update(id, data) {
    // ✅ Chỉ update specifications nếu có 8 params
    const sql = `
      UPDATE products
      SET name=?, brand_id=?, category_id=?, price=?, stock=?, description=?, image_url=?, specifications=?
      WHERE id=?
    `;
    const [result] = await db.query(sql, [...data, id]);
    return result;
  },

  updateMainImage: async (id, imageUrl) => {
    const [result] = await db.query(
      "UPDATE products SET image_url = ? WHERE id = ?",
      [imageUrl, id]
    );
    return result;
  },

  async delete(id) {
    const [result] = await db.query("DELETE FROM products WHERE id=?", [id]);
    return result;
  }
};