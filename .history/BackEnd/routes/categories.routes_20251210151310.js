router.get("/cart", cart.getAllCart);
router.get("/cart/:id", cart.getCartById);
router.post("/cart", cart.createCart);
router.put("/cart/:id", cart.updateCart);
router.delete("/cart/:id", cart.deleteCart);
