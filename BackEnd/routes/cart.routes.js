const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cart.controller");

router.get("/cart", cartController.getAllCart);
router.get("/cart/:id", cartController.getCartById);

// ⭐ Thêm route mới lấy cart theo user_id
router.get("/cart/user/:user_id", cartController.getCartByUser);
router.get("/cart/user/:user_id/count", cartController.getCartCount);


router.post("/cart", cartController.createCart);
router.put("/cart/:id", cartController.updateCart);
router.delete("/cart/:id", cartController.deleteCart);

module.exports = router;
