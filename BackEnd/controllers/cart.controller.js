const Cart = require("../models/cart.model");

exports.getAllCart = async (req, res) => {
    try {
        const [rows] = await Cart.getAll();
        res.json(rows);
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

        res.json(rows[0]);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.createCart = async (req, res) => {
    try {
        const { user_id, product_id, quantity } = req.body;

        // HÀM CREATE BÊN MODEL TRẢ VỀ THÊM FIELD: affectedRows, insertId
        const result = await Cart.create({ user_id, product_id, quantity });

        let id;

        if (result.insertId) {
            // INSERT mới
            id = result.insertId;
        } else {
            // UPDATE → lấy id của dòng hiện tại
            const [rows] = await Cart.getByUserIdAndProduct(user_id, product_id);
            id = rows[0].id;
        }

        res.json({
            message: "Cart saved successfully",
            data: {
                id,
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
exports.getCartByUser = async (req, res) => {
    try {
        const user_id = req.params.user_id;

        const [rows] = await Cart.getByUserId(user_id);

        res.json(rows);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};
exports.getCartByUser = async (req, res) => {
    try {
        const user_id = req.params.user_id;

        const [rows] = await Cart.getUserCartDetail(user_id);

        res.json(rows);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};
exports.getCartCount = async (req, res) => {
    try {
        const user_id = req.params.user_id;
        const [rows] = await Cart.getCartCount(user_id);

        res.json({
            user_id,
            count: rows[0].count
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
