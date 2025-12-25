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

  async search(keyword) {
    console.log('🔍 Searching for:', keyword);

    const searchPattern = `%${keyword}%`;

    const sql = `
      SELECT 
        p.*,
        p.image_url,
        b.name AS brand_name,
        c.name AS category_name
      FROM products p
      LEFT JOIN brands b ON p.brand_id = b.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 
        p.name LIKE ? OR 
        p.description LIKE ? OR
        b.name LIKE ? OR
        c.name LIKE ?
      ORDER BY 
        CASE 
          WHEN p.name LIKE ? THEN 1
          WHEN p.description LIKE ? THEN 2
          ELSE 3
        END,
        p.name ASC
    `;

    const [rows] = await db.query(sql, [
      searchPattern,
      searchPattern,
      searchPattern,
      searchPattern,
      searchPattern,
      searchPattern
    ]);

    console.log(`✅ Found ${rows.length} products`);
    return rows;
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