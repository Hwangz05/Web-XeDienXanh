const express = require("express");
const router = express.Router();

const productController = require("../controllers/products.controller");
const upload = require("../middlewares/upload");

router.get("/search", productController.search);
// GET
router.get("/", productController.getAll);
router.get("/:id", productController.getById);

// POST
router.post("/", upload.single("image"), productController.create);

// // âœ… THÃŠM ROUTE UPLOAD MAIN IMAGE
// router.post("/:id/main-image", upload.single("image"), productController.uploadMainImage);

// PUT
router.put("/:id", upload.single("image"), productController.update);

// DELETE
router.delete("/:id", productController.delete);

module.exports = router;