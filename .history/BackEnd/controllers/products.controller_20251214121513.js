const Product = require("../models/products.model");

module.exports = {
  // ==================== GET ALL PRODUCTS ====================
  async getAll(req, res) {
    try {
      const [rows] = await Product.getAll();
      console.log(`✅ getAll: Found ${rows.length} products`);
      res.json(rows);
    } catch (error) {
      console.error('❌ getAll error:', error);
      res.status(500).json({ error: "Failed to fetch products" });
    }
  },

  // ==================== GET PRODUCT BY ID ====================
  async getById(req, res) {
    try {
      const id = req.params.id;
      const [rows] = await Product.getById(id);

      if (rows.length === 0) {
        return res.status(404).json({ error: "Product not found" });
      }

      console.log(`✅ getById(${id}): Found product`);
      res.json(rows[0]);
    } catch (error) {
      console.error(`❌ getById error:`, error);
      res.status(500).json({ error: "Failed to fetch product" });
    }
  },

  // ==================== CREATE NEW PRODUCT ====================
  async create(req, res) {
    try {
      const { name, brand_id, category_id, price, stock, description, specifications } = req.body;

      // Xử lý image từ upload
      const image_url = req.file ? `/uploads/${req.file.filename}` : null;

      const data = [
        name,
        brand_id,
        category_id,
        price,
        stock,
        description || null,
        image_url,
        specifications || null
      ];

      const [result] = await Product.create(data);
      console.log(`✅ create: Product created with ID ${result.insertId}`);

      // Lấy lại product vừa tạo
      const [created] = await Product.getById(result.insertId);

      res.status(201).json({
        data: {
          id: created[0].id,
          name: created[0].name,
          brand_id: created[0].brand_id,
          category_id: created[0].category_id,
          price: created[0].price,
          stock: created[0].stock,
          description: created[0].description,
          image: created[0].image_url,
          specifications: created[0].specifications
        }
      });
    } catch (error) {
      console.error('❌ create error:', error);
      res.status(500).json({ error: "Failed to create product" });
    }
  },

  // ==================== UPDATE PRODUCT ====================
  async update(req, res) {
    try {
      const id = req.params.id;
      const { name, brand_id, category_id, price, stock, description, image, specifications } = req.body;

      // Kiểm tra product có tồn tại không
      const [existing] = await Product.getById(id);
      if (existing.length === 0) {
        return res.status(404).json({ error: "Product not found" });
      }

      // Xử lý image: nếu có file mới thì dùng file mới, không thì giữ nguyên
      let image_url = existing[0].image_url;
      if (req.file) {
        image_url = `/uploads/${req.file.filename}`;
      } else if (image) {
        image_url = image;
      }

      const data = [
        name,
        brand_id,
        category_id,
        price,
        stock,
        description || null,
        image_url,
        specifications || null
      ];

      const [result] = await Product.update(id, data);
      console.log(`✅ update: Product ${id} updated`);

      // Lấy lại product sau khi update
      const [updated] = await Product.getById(id);

      res.json({
        data: {
          id: updated[0].id,
          name: updated[0].name,
          brand_id: updated[0].brand_id,
          category_id: updated[0].category_id,
          price: updated[0].price,
          stock: updated[0].stock,
          description: updated[0].description,
          image: updated[0].image_url,
          specifications: updated[0].specifications
        }
      });
    } catch (error) {
      console.error(`❌ update error:`, error);
      res.status(500).json({ error: "Failed to update product" });
    }
  },

  // ==================== DELETE PRODUCT ====================
  async delete(req, res) {
    try {
      const id = req.params.id;

      // Kiểm tra product có tồn tại không
      const [existing] = await Product.getById(id);
      if (existing.length === 0) {
        return res.status(404).json({ error: "Product not found" });
      }

      await Product.delete(id);
      console.log(`✅ delete: Product ${id} deleted`);

      res.json({ message: "Product deleted successfully" });
    } catch (error) {
      console.error(`❌ delete error:`, error);
      res.status(500).json({ error: "Failed to delete product" });
    }
  },

  // ==================== UPLOAD MAIN IMAGE ====================
  async uploadMainImage(req, res) {
    try {
      const id = req.params.id;

      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const imageUrl = `/uploads/${req.file.filename}`;

      await Product.updateMainImage(id, imageUrl);

      const [updated] = await Product.getById(id);

      if (updated.length === 0) {
        return res.status(404).json({ error: "Product not found" });
      }

      res.json({
        data: {
          id: updated[0].id,
          name: updated[0].name,
          brand_id: updated[0].brand_id,
          category_id: updated[0].category_id,
          price: updated[0].price,
          stock: updated[0].stock,
          description: updated[0].description,
          image: updated[0].image_url,
          specifications: updated[0].specifications || null
        }
      });
    } catch (error) {
      console.error("Error uploading main image:", error);
      res.status(500).json({ error: "Failed to upload main image" });
    }
  }
};