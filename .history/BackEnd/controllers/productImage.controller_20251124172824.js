const ProductImage = require("../models/products.model");
const fs = require("fs");
const path = require("path");

exports.uploadProductImage = async (req, res) => {
    try {
        const productId = req.params.id;

        if (!req.file) {
            return res.status(400).json({ message: "No image uploaded" });
        }

        const filename = "/uploads/" + req.file.filename;

        await ProductImage.create(productId, filename);

        res.json({
            message: "Image uploaded successfully",
            image_url: filename
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
};

exports.deleteProductImage = async (req, res) => {
    try {
        const imageId = req.params.id;

        const [[image]] = await ProductImage.findById(imageId);

        if (!image) {
            return res.status(404).json({ message: "Image not found" });
        }

        // Xóa file
        const filePath = path.join(__dirname, "..", image.image_url);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

        // Xóa DB
        await ProductImage.delete(imageId);

        res.json({ message: "Image deleted successfully" });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
};
