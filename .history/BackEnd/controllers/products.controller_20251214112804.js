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
    console.log('🔍 Model search called with keyword:', keyword);

    const searchPattern = `%${keyword}%`;

    // ⭐ FIX: Thêm LOWER() và COLLATE utf8mb4_unicode_ci để đảm bảo tìm kiếm không phân biệt hoa thường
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
        LOWER(p.name) LIKE LOWER(?) COLLATE utf8mb4_unicode_ci OR 
        LOWER(p.description) LIKE LOWER(?) COLLATE utf8mb4_unicode_ci OR
        LOWER(b.name) LIKE LOWER(?) COLLATE utf8mb4_unicode_ci OR
        LOWER(c.name) LIKE LOWER(?) COLLATE utf8mb4_unicode_ci
      ORDER BY 
        CASE 
          WHEN LOWER(p.name) LIKE LOWER(?) THEN 1
          WHEN LOWER(p.description) LIKE LOWER(?) THEN 2
          WHEN LOWER(b.name) LIKE LOWER(?) THEN 3
          ELSE 4
        END,
        p.name ASC
    `;

    console.log('📝 Search pattern:', searchPattern);

    const [rows] = await db.query(sql, [
      searchPattern,  // WHERE p.name
      searchPattern,  // OR p.description
      searchPattern,  // OR b.name
      searchPattern,  // OR c.name
      searchPattern,  // ORDER BY p.name exact
      searchPattern,  // ORDER BY p.description
      searchPattern   // ORDER BY b.name
    ]);

    console.log(`✅ Model found ${rows.length} products`);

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