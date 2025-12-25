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
  search(keyword) {
    return new Promise((resolve, reject) => {
      const searchPattern = `%${keyword}%`;

      const sql = `
      SELECT 
        p.*,
        p.image_url,
        b.name as brand_name,
        c.name as category_name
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

      db.query(
        sql,
        [searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern],
        (err, results) => {
          if (err) reject(err);
          else resolve(results);
        }
      );
    });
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