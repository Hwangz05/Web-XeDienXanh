const Product = require("../models/products.model");

module.exports = {
  async getAll(req, res) {
    try {
      const results = await Product.getAll();

      // ✅ Map image_url -> image
      const products = results.map(product => ({
        ...product,
        image: product.image_url
      }));

      res.json(products);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async getById(req, res) {
    try {
      const id = req.params.id;
      const results = await Product.getById(id);
      if (results.length === 0) {
        return res.status(404).json({ message: "Sản phẩm không tồn tại" });
      }

      // ✅ Wrap trong { data: ... }
      res.json({
        data: {
          ...results[0],
          image: results[0].image_url
        }
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async create(req, res) {
    try {
      const { name, brand_id, category_id, price, stock, description } = req.body;
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
      const data = [name, brand_id, category_id, price, stock, description, imageUrl];

      const result = await Product.create(data);

      // ✅ Trả về product đã tạo với format { data: ... }
      const created = await Product.getById(result.insertId);
      res.json({
        data: {
          ...created[0],
          image: created[0].image_url
        }
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async update(req, res) {
    try {
      const id = req.params.id;
      const { name, brand_id, category_id, price, stock, description, image } = req.body;

      // Nếu có upload file mới thì dùng file, không thì dùng image từ body
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : image;
      const data = [name, brand_id, category_id, price, stock, description, imageUrl];

      const result = await Product.update(id, data);
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Sản phẩm không tồn tại" });
      }

      // ✅ Trả về product đã update với format { data: ... }
      const updated = await Product.getById(id);
      res.json({
        data: {
          ...updated[0],
          image: updated[0].image_url
        }
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async delete(req, res) {
    try {
      const id = req.params.id;
      const result = await Product.delete(id);
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Sản phẩm không tồn tại" });
      }

      // ✅ QUAN TRỌNG: Trả về đúng format { data: { id } }
      res.json({
        data: { id: parseInt(id) }
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // ✅ THÊM FUNCTION MỚI - Upload Main Image
  async uploadMainImage(req, res) {
    try {
      const id = req.params.id;

      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const imageUrl = `/uploads/${req.file.filename}`;

      // Update image_url trong database
      await Product.updateMainImage(id, imageUrl);

      // Lấy lại product đã update
      const updated = await Product.getById(id);

      if (updated.length === 0) {
        return res.status(404).json({ error: "Product not found" });
      }

      // ✅ Trả về đúng format { data: ... }
      res.json({
        data: {
          ...updated[0],
          image: updated[0].image_url
        }
      });

    } catch (error) {
      console.error("Error uploading main image:", error);
      res.status(500).json({ error: "Failed to upload main image" });
    }
  }
};