const Product = require("../models/products.model");

module.exports = {
  async getAll(req, res) {
    try {
      const results = await Product.getAll();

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

      return res.json(products);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  async getById(req, res) {
    try {
      const id = req.params.id;
      const results = await Product.getById(id);

      if (results.length === 0) {
        return res.status(404).json({ message: "Sản phẩm không tồn tại" });
      }

      const p = results[0];

      return res.json({
        id: p.id,
        name: p.name,
        brand_id: p.brand_id,
        category_id: p.category_id,
        price: p.price,
        stock: p.stock,
        description: p.description,
        image: p.image_url
      });

    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  async create(req, res) {
    try {
      const { name, brand_id, category_id, price, stock, description, image } = req.body;

      const imageUrl = image || null;

      const data = [name, brand_id, category_id, price, stock, description, imageUrl];

      const result = await Product.create(data);

      const created = await Product.getById(result.insertId);
      const p = created[0];

      return res.json({
        data: {
          id: p.id,
          name: p.name,
          brand_id: p.brand_id,
          category_id: p.category_id,
          price: p.price,
          stock: p.stock,
          description: p.description,
          image: p.image_url
        }
      });

    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  async update(req, res) {
    try {
      const id = req.params.id;

      const { name, brand_id, category_id, price, stock, description, image } = req.body;

      const imageUrl = req.file ? `/uploads/${req.file.filename}` : (image || null);

      const data = [name, brand_id, category_id, price, stock, description, imageUrl];

      const result = await Product.update(id, data);

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Sản phẩm không tồn tại" });
      }

      const updated = await Product.getById(id);
      const p = updated[0];

      return res.json({
        data: {
          id: p.id,
          name: p.name,
          brand_id: p.brand_id,
          category_id: p.category_id,
          price: p.price,
          stock: p.stock,
          description: p.description,
          image: p.image_url
        }
      });

    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  async delete(req, res) {
    try {
      const id = req.params.id;

      const result = await Product.delete(id);

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Sản phẩm không tồn tại" });
      }

      return res.json({
        data: { id: parseInt(id) }
      });

    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
};
