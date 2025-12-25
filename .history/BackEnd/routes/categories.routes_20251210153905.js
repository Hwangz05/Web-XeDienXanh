const express = require("express");
const router = express.Router();
const cartController = require("../controllers/categories.controller");

router.get("/carts", cartController.getAllCart);
router.get("/carts/:id", cartController.getCartById);
router.post("/carts", cartController.createCart);
router.put("/carts/:id", cartController.updateCart);
router.delete("/carts/:id", cartController.deleteCart);


module.exports = router;
