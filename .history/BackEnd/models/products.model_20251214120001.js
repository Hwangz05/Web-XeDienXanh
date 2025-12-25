const db = require("../database/connection");

const Product = {
  getAll() {
    return db.execute("SELECT * FROM products");
  },

  getById(id) {
    return db.execute("SELECT * FROM products WHERE id = ?", [id]);
  },

  create(data) {
    const sql = `
      INSERT INTO products (name, brand_id, category_id, price, stock, description, image_url, specifications)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    return db.execute(sql, data);
  },

  update(id, data) {
    const sql = `
      UPDATE products
      SET name=?, brand_id=?, category_id=?, price=?, stock=?, description=?, image_url=?, specifications=?
      WHERE id=?
    `;
    return db.execute(sql, [...data, id]);
  },

  search(keyword) {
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

    return db.execute(sql, [
      searchPattern,
      searchPattern,
      searchPattern,
      searchPattern,
      searchPattern,
      searchPattern
    ]);
  },

  updateMainImage(id, imageUrl) {
    return db.execute(
      "UPDATE products SET image_url = ? WHERE id = ?",
      [imageUrl, id]
    );
  },

  delete(id) {
    return db.execute("DELETE FROM products WHERE id=?", [id]);
  }
};

module.exports = Product;