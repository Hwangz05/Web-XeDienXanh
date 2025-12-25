const db = require("../database/connection");

module.exports = {
  // ==================== GET ALL PRODUCTS ====================
  async getAll() {
    try {
      const [rows] = await db.query("SELECT * FROM products ORDER BY id DESC");
      console.log(`✅ getAll: Found ${rows.length} products`);
      return rows;
    } catch (error) {
      console.error('❌ getAll error:', error);
      throw error;
    }
  },

  // ==================== GET PRODUCT BY ID ====================
  async getById(id) {
    try {
      const [rows] = await db.query("SELECT * FROM products WHERE id = ?", [id]);
      console.log(`✅ getById(${id}): Found ${rows.length} products`);
      return rows;
    } catch (error) {
      console.error(`❌ getById(${id}) error:`, error);
      throw error;
    }
  },

  // ==================== CREATE NEW PRODUCT ====================
  async create(data) {
    try {
      const sql = `
        INSERT INTO products (name, brand_id, category_id, price, stock, description, image_url, specifications)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;
      const [result] = await db.query(sql, data);
      console.log(`✅ create: Product created with ID ${result.insertId}`);
      return result;
    } catch (error) {
      console.error('❌ create error:', error);
      throw error;
    }
  },

  // ==================== UPDATE PRODUCT ====================
  async update(id, data) {
    try {
      const sql = `
        UPDATE products
        SET name=?, brand_id=?, category_id=?, price=?, stock=?, description=?, image_url=?, specifications=?
        WHERE id=?
      `;
      const [result] = await db.query(sql, [...data, id]);
      console.log(`✅ update: Product ${id} updated, affected rows: ${result.affectedRows}`);
      return result;
    } catch (error) {
      console.error(`❌ update(${id}) error:`, error);
      throw error;
    }
  },

  // ==================== SEARCH PRODUCTS ====================
  async search(keyword) {
    try {
      console.log('🔍 Model search called with keyword:', keyword);

      const searchPattern = `%${keyword}%`;

      // ⭐ SEARCH với LOWER() và COLLATE để tìm kiếm chính xác với tiếng Việt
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

      console.log(`✅ Model found ${rows.length} products for "${keyword}"`);

      return rows;
    } catch (error) {
      console.error('❌ search error:', error);
      throw error;
    }
  },

  // ==================== UPDATE MAIN IMAGE ====================
  async updateMainImage(id, imageUrl) {
    try {
      const [result] = await db.query(
        "UPDATE products SET image_url = ? WHERE id = ?",
        [imageUrl, id]
      );
      console.log(`✅ updateMainImage: Product ${id} image updated`);
      return result;
    } catch (error) {
      console.error(`❌ updateMainImage(${id}) error:`, error);
      throw error;
    }
  },

  // ==================== DELETE PRODUCT ====================
  async delete(id) {
    try {
      const [result] = await db.query("DELETE FROM products WHERE id=?", [id]);
      console.log(`✅ delete: Product ${id} deleted, affected rows: ${result.affectedRows}`);
      return result;
    } catch (error) {
      console.error(`❌ delete(${id}) error:`, error);
      throw error;
    }
  },

  // ==================== GET PRODUCTS BY CATEGORY ====================
  async getByCategory(categoryId) {
    try {
      const [rows] = await db.query(
        "SELECT * FROM products WHERE category_id = ? ORDER BY id DESC",
        [categoryId]
      );
      console.log(`✅ getByCategory(${categoryId}): Found ${rows.length} products`);
      return rows;
    } catch (error) {
      console.error(`❌ getByCategory(${categoryId}) error:`, error);
      throw error;
    }
  },

  // ==================== GET PRODUCTS BY BRAND ====================
  async getByBrand(brandId) {
    try {
      const [rows] = await db.query(
        "SELECT * FROM products WHERE brand_id = ? ORDER BY id DESC",
        [brandId]
      );
      console.log(`✅ getByBrand(${brandId}): Found ${rows.length} products`);
      return rows;
    } catch (error) {
      console.error(`❌ getByBrand(${brandId}) error:`, error);
      throw error;
    }
  },

  // ==================== UPDATE STOCK ====================
  async updateStock(id, quantity) {
    try {
      const [result] = await db.query(
        "UPDATE products SET stock = stock + ? WHERE id = ?",
        [quantity, id]
      );
      console.log(`✅ updateStock: Product ${id} stock updated by ${quantity}`);
      return result;
    } catch (error) {
      console.error(`❌ updateStock(${id}) error:`, error);
      throw error;
    }
  },

  // ==================== CHECK STOCK ====================
  async checkStock(id, quantity) {
    try {
      const [rows] = await db.query(
        "SELECT stock FROM products WHERE id = ?",
        [id]
      );

      if (rows.length === 0) {
        return { available: false, currentStock: 0 };
      }

      const currentStock = rows[0].stock;
      const available = currentStock >= quantity;

      console.log(`✅ checkStock: Product ${id} has ${currentStock} in stock, requested ${quantity}: ${available ? 'OK' : 'NOT ENOUGH'}`);

      return { available, currentStock };
    } catch (error) {
      console.error(`❌ checkStock(${id}) error:`, error);
      throw error;
    }
  }
};