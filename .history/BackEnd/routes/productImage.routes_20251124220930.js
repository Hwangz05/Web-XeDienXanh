const express = require("express");
const router = express.Router();
const multer = require("multer");
const productImageController = require("../controllers/productImage.controller");

// setup storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage: storage });

// ✅ GET danh sách ảnh của product
router.get("/products/:id/images", productImageController.getProductImages);

// POST upload ảnh
router.post("/products/:id/images", upload.single("image"), productImageController.uploadProductImage);

// DELETE ảnh
router.delete("/product-images/:id", productImageController.deleteProductImage);

module.exports = router; 