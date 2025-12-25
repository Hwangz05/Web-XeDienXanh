const userModel = require("../models/users.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.login = async (req, res) => {
    const { email, password } = req.body;

    const user = await userModel.findByEmail(email);

    if (!user) return res.status(400).json({ message: "Email không tồn tại" });

    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) return res.status(400).json({ message: "Sai mật khẩu" });

    const token = jwt.sign(
        { id: user.id, role: user.role },
        "SECRET_KEY",
        { expiresIn: "2h" }
    );

    res.json({ message: "Đăng nhập thành công", token });
};
