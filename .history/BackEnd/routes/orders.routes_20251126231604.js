const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orders.controller");

// CREATE ORDER
router.post("/orders", orderController.createOrder);

// GET ORDER BY ID
router.get("/orders/:id", orderController.getOrderById);

// GET ORDERS BY USER
router.get("/orders/user/:user_id", orderController.getOrdersByUser);

// UPDATE ORDER STATUS
router.put("/orders/:id", orderController.updateOrderStatus);

module.exports = router;
