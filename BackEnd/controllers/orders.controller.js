const Order = require("../models/orders.model");

exports.createOrder = async (req, res) => {
    try {
        const { user_id, total_price, address, phone } = req.body;

        if (!user_id || !total_price || !address || !phone) {
            return res.status(400).json({ message: "Missing fields" });
        }

        const status = "pending"; // trạng thái mặc định

        const result = await Order.create({
            user_id,
            total_price,
            status,
            address,
            phone
        });

        res.json({
            message: "Order created successfully",
            order_id: result[0].insertId
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.getOrderById = async (req, res) => {
    try {
        const id = req.params.id;

        const [rows] = await Order.findById(id);

        if (rows.length === 0) {
            return res.status(404).json({ message: "Order not found" });
        }

        res.json(rows[0]);

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.getOrdersByUser = async (req, res) => {
    try {
        const user_id = req.params.user_id;

        const [rows] = await Order.findByUser(user_id);

        res.json(rows);

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.updateOrderStatus = async (req, res) => {
    try {
        const id = req.params.id;
        const { status } = req.body;

        await Order.updateStatus(id, status);

        res.json({
            message: "Order status updated",
            order_id: id,
            status
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};
