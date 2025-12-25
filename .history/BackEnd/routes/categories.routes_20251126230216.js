const express = require("express");
const router = express.Router();
const cartController = require("../controllers/categories.controller");

// CREATE
router.post("/cart", cartController.addToCart);

// GET CART BY USER
router.get("/cart/:user_id", cartController.getCartByUser);

// UPDATE
router.put("/cart/:id", cartController.updateCart);

// DELETE
router.delete("/cart/:id", cartController.deleteCartItem);

module.exports = router;
