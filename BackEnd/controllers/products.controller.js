const Product = require("../models/products.model");

// ==================== GET ALL PRODUCTS ====================
exports.getAll = async (req, res) => {
  try {
    const [rows] = await Product.getAll();
    console.log(`✅ getAll: Found ${rows.length} products`);

    // ✅ MAP image_url thành image cho frontend
    const products = rows.map(product => ({
      ...product,
      image: product.image_url
    }));

    res.json(products);
  } catch (error) {
    console.error('❌ getAll error:', error);
    res.status(500).json({ message: "Server error" });
  }
};

// ==================== GET PRODUCT BY ID ====================
exports.getById = async (req, res) => {
  try {
    const id = req.params.id;
    const [rows] = await Product.getById(id);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    console.log(`✅ getById(${id}): Found product`);

    // ✅ MAP image_url thành image cho frontend
    const product = {
      ...rows[0],
      image: rows[0].image_url
    };

    res.json(product);
  } catch (error) {
    console.error(`❌ getById error:`, error);
    res.status(500).json({ message: "Server error" });
  }
};

// ==================== CREATE NEW PRODUCT ====================
exports.create = async (req, res) => {
  try {
    const { name, brand_id, category_id, price, stock, description, specifications } = req.body;

    if (!name) return res.status(400).json({ message: "Name is required" });
    if (!brand_id) return res.status(400).json({ message: "Brand is required" });
    if (!category_id) return res.status(400).json({ message: "Category is required" });
    if (!price) return res.status(400).json({ message: "Price is required" });

    // ✅ XỬ LÝ UPLOAD ẢNH
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    const data = [
      name,
      brand_id,
      category_id,
      price,
      stock || 0,
      description || null,
      image_url,
      specifications || null
    ];

    const [result] = await Product.create(data);
    console.log(`✅ create: Product created with ID ${result.insertId}`);

    // Lấy lại product vừa tạo
    const [created] = await Product.getById(result.insertId);

    res.json({
      data: {
        id: created[0].id,
        name: created[0].name,
        brand_id: created[0].brand_id,
        category_id: created[0].category_id,
        price: created[0].price,
        stock: created[0].stock,
        description: created[0].description,
        image: created[0].image_url,  // ✅ Trả về "image" cho React Admin
        specifications: created[0].specifications
      }
    });
  } catch (error) {
    console.error('❌ create error:', error);
    res.status(500).json({
      message: "Server error",
      error: error.sqlMessage || error.message
    });
  }
};

// ==================== UPDATE PRODUCT ====================
exports.update = async (req, res) => {
  try {
    const id = req.params.id;
    const { name, brand_id, category_id, price, stock, description, image, specifications } = req.body;

    if (!name) return res.status(400).json({ message: "Name is required" });
    if (!brand_id) return res.status(400).json({ message: "Brand is required" });
    if (!category_id) return res.status(400).json({ message: "Category is required" });
    if (!price) return res.status(400).json({ message: "Price is required" });

    // Kiểm tra product có tồn tại không
    const [existing] = await Product.getById(id);
    if (existing.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    // ✅ XỬ LÝ ẢNH: Ưu tiên file mới upload, không thì giữ ảnh cũ
    let image_url = existing[0].image_url;

    if (req.file) {
      // Có file mới được upload
      image_url = `/uploads/${req.file.filename}`;
      console.log("🆕 New image uploaded:", image_url);
    } else if (image) {
      // Giữ ảnh cũ từ request body
      image_url = image;
      console.log("♻️ Keeping existing image:", image_url);
    }

    const data = [
      name,
      brand_id,
      category_id,
      price,
      stock || 0,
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
        image: updated[0].image_url,  // ✅ Trả về "image" cho React Admin
        specifications: updated[0].specifications
      }
    });
  } catch (error) {
    console.error(`❌ update error:`, error);
    res.status(500).json({
      message: "Server error",
      error: error.sqlMessage || error.message
    });
  }
};

// ==================== DELETE PRODUCT ====================
exports.delete = async (req, res) => {
  try {
    const id = req.params.id;

    // Kiểm tra product có tồn tại không
    const [existing] = await Product.getById(id);
    if (existing.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    await Product.delete(id);
    console.log(`✅ delete: Product ${id} deleted`);

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error(`❌ delete error:`, error);
    res.status(500).json({ message: "Server error" });
  }
};

// ==================== SEARCH PRODUCTS ====================
exports.search = async (req, res) => {
  try {
    const keyword = req.query.q;

    if (!keyword) {
      return res.status(400).json({ message: "Search keyword is required" });
    }

    console.log('🔍 Search keyword:', keyword);

    const [rows] = await Product.search(keyword);
    console.log(`✅ Found ${rows.length} products for keyword: "${keyword}"`);

    // ✅ MAP image_url thành image cho frontend
    const products = rows.map(product => ({
      ...product,
      image: product.image_url
    }));

    res.json(products);
  } catch (error) {
    console.error('❌ search error:', error);
    res.status(500).json({ message: "Server error" });
  }
};

// ==================== UPLOAD MAIN IMAGE ====================
exports.uploadMainImage = async (req, res) => {
  try {
    const id = req.params.id;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const imageUrl = `/uploads/${req.file.filename}`;

    await Product.updateMainImage(id, imageUrl);

    const [updated] = await Product.getById(id);

    if (updated.length === 0) {
      return res.status(404).json({ message: "Product not found" });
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
    console.error("❌ uploadMainImage error:", error);
    res.status(500).json({ message: "Failed to upload main image" });
  }
};