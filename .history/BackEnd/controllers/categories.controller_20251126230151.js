const Cart = require("../models/categories.model");

exports.addToCart = async (req, res) => {
    try {
        const { user_id, product_id, quantity } = req.body;

        if (!user_id || !product_id || !quantity) {
            return res.status(400).json({ message: "Missing fields" });
        }

        await Cart.create({ user_id, product_id, quantity });

        res.json({
            message: "Added to cart successfully",
            data: { user_id, product_id, quantity }
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
};

exports.getCartByUser = async (req, res) => {
    try {
        const user_id = req.params.user_id;

        const [rows] = await Cart.getByUserId(user_id);

        res.json(rows);

    } catch (error) {
        console.log(error);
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

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
};

exports.deleteCartItem = async (req, res) => {
    try {
        const id = req.params.id;

        await Cart.delete(id);

        res.json({ message: "Cart item removed" });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
};
