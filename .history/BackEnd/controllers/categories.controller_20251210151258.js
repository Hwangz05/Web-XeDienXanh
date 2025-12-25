const Cart = require("../models/categories.model");

exports.getAllCart = async (req, res) => {
    try {
        const [rows] = await Cart.getAll();
        res.json(rows); // giống getAllNews
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.getCartById = async (req, res) => {
    try {
        const id = req.params.id;
        const [rows] = await Cart.getOne(id);

        if (!rows.length) return res.status(404).json({ message: "Not found" });

        res.json(rows[0]); // giống getNewsById
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.createCart = async (req, res) => {
    try {
        const { user_id, product_id, quantity } = req.body;

        const [result] = await Cart.create({ user_id, product_id, quantity });

        res.json({
            message: "Cart created successfully",
            data: {
                id: result.insertId,
                user_id,
                product_id,
                quantity
            }
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.updateCart = async (req, res) => {
    try {
        const id = req.params.id;
        const { quantity } = req.body;

        await Cart.update(id, quantity);

        res.json({
            message: "Cart updated successfully",
            data: { id, quantity }
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.deleteCart = async (req, res) => {
    try {
        const id = req.params.id;
        await Cart.delete(id);

        res.json({ message: "Cart deleted successfully" });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};
