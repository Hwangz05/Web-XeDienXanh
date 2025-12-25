const User = require("../models/users.model");
const bcrypt = require("bcrypt");

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.getAll();
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getUserById = async (req, res) => {
    try {
        const user = await User.getById(req.params.id);
        if (!user) return res.status(404).json({ message: "User không tồn tại" });

        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const { fullname, email, role } = req.body;

        await User.update(req.params.id, fullname, email, role);

        res.json({ message: "Cập nhật user thành công!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        await User.delete(req.params.id);

        res.json({ message: "Xóa user thành công!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};