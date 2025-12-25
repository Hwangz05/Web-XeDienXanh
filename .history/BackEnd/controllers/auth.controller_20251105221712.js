const User = require("../models/users.model");

exports.register = async (req, res) => {
    const { fullname, email, password, sdt } = req.body;

    const [exist] = await User.findByEmail(email);
    if (exist.length > 0)
        return res.status(400).json({ message: "Email đã tồn tại!" });

    await User.create(fullname, email, password, sdt);

    res.json({ message: "Đăng ký thành công!" });
};

exports.login = async (req, res) => {
    const { email, password } = req.body;

    const [rows] = await User.login(email, password);
    if (rows.length === 0)
        return res.status(401).json({ message: "Sai email hoặc mật khẩu!" });

    res.json({ message: "Đăng nhập thành công!", user: rows[0] });
};

// Khi Google login redirect về
exports.googleCallback = (req, res) => {
    res.redirect("http://127.0.0.1:5501/FrontEnd/Html/HomePage.html");
};
