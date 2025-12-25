const ProductImage = require("../models/productImage.model"); // Sửa tên model
const fs = require("fs");
const path = require("path");

exports.uploadProductImage = async (req, res) => {
    try {
        const productId = req.params.id;

        if (!req.file) {
            return res.status(400).json({ message: "No image uploaded" });
        }

        const filename = "/uploads/" + req.file.filename;

        const result = await ProductImage.create(productId, filename);

        // ✅ Trả về đúng format React Admin cần
        res.json({
            id: result.insertId,
            product_id: parseInt(productId),
            url: filename
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
};

exports.deleteProductImage = async (req, res) => {
    try {
        const imageId = req.params.id;

        const image = await ProductImage.findById(imageId);

        if (!image || image.length === 0) {
            return res.status(404).json({ message: "Image not found" });
        }

        // Xóa file
        const filePath = path.join(__dirname, "..", image[0].image_url);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

        // Xóa DB
        await ProductImage.delete(imageId);

        res.json({
            success: true,
            message: "Image deleted successfully"
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
};

// ✅ THÊM FUNCTION LẤY DANH SÁCH ẢNH CỦA 1 PRODUCT
exports.getProductImages = async (req, res) => {
    try {
        const productId = req.params.id;
        const images = await ProductImage.getByProductId(productId);

        res.json(images);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
};