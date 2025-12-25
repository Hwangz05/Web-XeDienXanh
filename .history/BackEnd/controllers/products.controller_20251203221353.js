const Product = require("../models/products.model");

module.exports = {
  async getAll(req, res) {
    try {
      const results = await Product.getAll();

      // ✅ Map từng field rõ ràng thay vì spread operator
      const products = results.map(product => ({
        id: product.id,
        name: product.name,
        brand_id: product.brand_id,
        category_id: product.category_id,
        price: product.price,
        stock: product.stock,
        description: product.description,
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
      console.log("📥 GET BY ID:", id);

      const results = await Product.getById(id);
      console.log("📦 Query results:", results);

      if (results.length === 0) {
        return res.status(404).json({ message: "Sản phẩm không tồn tại" });
      }

      // ✅ Đảm bảo có đầy đủ fields và id không bị undefined
      const responseData = {
        data: {
          id: results[0].id,
          name: results[0].name,
          brand_id: results[0].brand_id,
          category_id: results[0].category_id,
          price: results[0].price,
          stock: results[0].stock,
          description: results[0].description,
          image: results[0].image_url
        }
      };

      console.log("📤 GET BY ID Response:", responseData);
      res.json(responseData);
    } catch (err) {
      console.error("❌ GET BY ID Error:", err);
      res.status(500).json({ error: err.message });
    }
  },

  async create(req, res) {
    try {
      console.log("📥 CREATE - Received body:", req.body);

      // ✅ THAY ĐỔI: Nhận image từ body (đã được upload bởi dataProvider)
      const { name, brand_id, category_id, price, stock, description, image } = req.body;

      // ✅ Image đã là URL string từ dataProvider
      const imageUrl = image || null;

      const data = [name, brand_id, category_id, price, stock, description, imageUrl];

      console.log("💾 Data to insert:", data);

      const result = await Product.create(data);
      console.log("✅ Insert result:", result);

      // ✅ Trả về product đã tạo với format { data: ... }
      const created = await Product.getById(result.insertId);
      console.log("✅ Created product:", created);

      if (!created || created.length === 0) {
        console.error("❌ Failed to retrieve created product");
        return res.status(500).json({
          error: "Failed to retrieve created product"
        });
      }

      const responseData = {
        data: {
          id: created[0].id,
          name: created[0].name,
          brand_id: created[0].brand_id,
          category_id: created[0].category_id,
          price: created[0].price,
          stock: created[0].stock,
          description: created[0].description,
          image: created[0].image_url
        }
      };

      console.log("📤 Sending response:", responseData);
      res.json(responseData);

    } catch (err) {
      console.error("❌ Create error:", err);
      res.status(500).json({ error: err.message });
    }
  },

  async update(req, res) {
    try {
      const id = req.params.id;

      // ✅ THAY ĐỔI: Nhận image từ body (đã được upload bởi dataProvider)
      const { name, brand_id, category_id, price, stock, description, image } = req.body;

      // ✅ Nếu có req.file (upload trực tiếp qua multer) thì dùng, không thì dùng image từ body
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : (image || null);

      const data = [name, brand_id, category_id, price, stock, description, imageUrl];

      const result = await Product.update(id, data);
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Sản phẩm không tồn tại" });
      }

      // ✅ Trả về product đã update với format { data: ... }
      const updated = await Product.getById(id);
      res.json({
        data: {
          id: updated[0].id,
          name: updated[0].name,
          brand_id: updated[0].brand_id,
          category_id: updated[0].category_id,
          price: updated[0].price,
          stock: updated[0].stock,
          description: updated[0].description,
          image: updated[0].image_url
        }
      });
    } catch (err) {
      console.error("❌ Update error:", err);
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

  // ✅ THÊM FUNCTION MỚI - Upload Main Image (cho ProductImageUploader component)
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
          id: updated[0].id,
          name: updated[0].name,
          brand_id: updated[0].brand_id,
          category_id: updated[0].category_id,
          price: updated[0].price,
          stock: updated[0].stock,
          description: updated[0].description,
          image: updated[0].image_url
        }
      });

    } catch (error) {
      console.error("Error uploading main image:", error);
      res.status(500).json({ error: "Failed to upload main image" });
    }
  }
};