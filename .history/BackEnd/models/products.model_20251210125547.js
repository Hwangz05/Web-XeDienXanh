const db = require("../database/connection");

module.exports = {
  // Lấy tất cả sản phẩm
  getAll() {
    return db.query(`
      SELECT 
        id, 
        name, 
        brand_id, 
        category_id, 
        price, 
        stock, 
        description, 
        image_url,
        specifications,
        created_at
      FROM products
      ORDER BY created_at DESC
    `);
  },

  // Lấy sản phẩm theo ID
  getById(id) {
    return db.query(`
      SELECT 
        id, 
        name, 
        brand_id, 
        category_id, 
        price, 
        stock, 
        description, 
        image_url,
        specifications,
        created_at
      FROM products 
      WHERE id = ?
    `, [id]);
  },

  // Tạo sản phẩm mới
  create(data) {
    // data = [name, brand_id, category_id, price, stock, description, image_url, specifications]
    return db.query(`
      INSERT INTO products 
      (name, brand_id, category_id, price, stock, description, image_url, specifications) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, data);
  },

  // Cập nhật sản phẩm
  update(id, data) {
    // data = [name, brand_id, category_id, price, stock, description, image_url, specifications]
    return db.query(`
      UPDATE products 
      SET 
        name = ?, 
        brand_id = ?, 
        category_id = ?, 
        price = ?, 
        stock = ?, 
        description = ?, 
        image_url = ?,
        specifications = ?
      WHERE id = ?
    `, [...data, id]);
  },

  // Xóa sản phẩm
  delete(id) {
    return db.query("DELETE FROM products WHERE id = ?", [id]);
  },

  // Cập nhật ảnh chính
  updateMainImage(id, imageUrl) {
    return db.query(`
      UPDATE products 
      SET image_url = ? 
      WHERE id = ?
    `, [imageUrl, id]);
  }
};