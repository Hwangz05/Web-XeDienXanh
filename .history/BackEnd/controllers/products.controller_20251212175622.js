const Product = require("../models/products.model");

module.exports = {
  async getAll(req, res) {
    try {
      const results = await Product.getAll();

      console.log("📦 Raw DB Results:", results); // ✅ DEBUG LOG

      // ✅ Map tất cả các field
      const products = results.map(product => ({
        id: product.id,
        name: product.name,
        brand_id: product.brand_id,
        category_id: product.category_id,
        price: product.price,
        stock: product.stock,
        description: product.description,
        image: product.image_url,
        specifications: product.specifications || null
      }));

      console.log("📤 Mapped Products:", products); // ✅ DEBUG LOG

      res.json(products);
    } catch (err) {
      console.error("❌ getAll Error:", err);
      res.status(500).json({ error: err.message });
    }
  },

  async getById(req, res) {
    try {
      const id = req.params.id;
      console.log("🔥 GET BY ID:", id);

      const results = await Product.getById(id);
      console.log("📦 Query results:", results);

      if (results.length === 0) {
        return res.status(404).json({ message: "Sản phẩm không tồn tại" });
      }

      const responseData = {
        id: results[0].id,
        name: results[0].name,
        brand_id: results[0].brand_id,
        category_id: results[0].category_id,
        price: results[0].price,
        stock: results[0].stock,
        description: results[0].description,
        image: results[0].image_url,
        specifications: results[0].specifications || null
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
      console.log("🔥 CREATE - Received body:", req.body);

      const { name, brand_id, category_id, price, stock, description, image, specifications } = req.body;

      const imageUrl = image || null;

      // ✅ Convert specifications to JSON string if it's an object
      const specsJson = specifications ?
        (typeof specifications === 'string' ? specifications : JSON.stringify(specifications))
        : null;

      const data = [name, brand_id, category_id, price, stock, description, imageUrl, specsJson];

      console.log("💾 Data to insert:", data);

      const result = await Product.create(data);
      console.log("✅ Insert result:", result);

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
          image: created[0].image_url,
          specifications: created[0].specifications || null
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

      const { name, brand_id, category_id, price, stock, description, image, specifications } = req.body;

      const imageUrl = req.file ? `/uploads/${req.file.filename}` : (image || null);

      // ✅ Convert specifications to JSON string if it's an object
      const specsJson = specifications ?
        (typeof specifications === 'string' ? specifications : JSON.stringify(specifications))
        : null;

      const data = [name, brand_id, category_id, price, stock, description, imageUrl, specsJson];

      const result = await Product.update(id, data);
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Sản phẩm không tồn tại" });
      }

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
          image: updated[0].image_url,
          specifications: updated[0].specifications || null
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

      res.json({
        data: { id: parseInt(id) }
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async uploadMainImage(req, res) {
    try {
      const id = req.params.id;

      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const imageUrl = `/uploads/${req.file.filename}`;

      await Product.updateMainImage(id, imageUrl);

      const updated = await Product.getById(id);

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

      async search(req, res) {
        try {
          const keyword = req.query.q;

          if (!keyword) {
            return res.status(400).json({ error: "Vui lòng nhập từ khóa tìm kiếm" });
          }

          console.log("🔍 Tìm kiếm với từ khóa:", keyword);

          const results = await Product.search(keyword);

          const products = results.map(product => ({
            id: product.id,
            name: product.name,
            brand_id: product.brand_id,
            category_id: product.category_id,
            price: product.price,
            stock: product.stock,
            description: product.description,
            image: product.image_url,
            specifications: product.specifications || null
          }));

          console.log(`✅ Tìm thấy ${products.length} sản phẩm`);
          res.json(products);

        } catch (err) {
          console.error("❌ Search Error:", err);
          res.status(500).json({ error: err.message });
        }
      }

    } catch (error) {
      console.error("Error uploading main image:", error);
      res.status(500).json({ error: "Failed to upload main image" });
    }
  }
};