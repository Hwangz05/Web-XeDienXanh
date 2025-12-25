avascriptconst bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/users.model");

// ----- CREATE ACCESS TOKEN -----
const generateAccessToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "15m" });
};

// ----- CREATE REFRESH TOKEN -----
const generateRefreshToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.REFRESH_SECRET, { expiresIn: "7d" });
};

// ----- REGISTER -----
exports.register = async (req, res) => {
    try {
        const { fullname, email, password } = req.body;

        const existing = await User.findByEmail(email);
        if (existing) return res.status(400).json({ message: "Email đã tồn tại!" });

        const hashed = await bcrypt.hash(password, 10);

        const result = await User.create({
            fullname,
            email,
            password: hashed,
            google_id: null,
        });

        res.json({ message: "Đăng ký thành công!", userId: result.insertId });
    } catch (error) {
        console.error('❌ [Register] Error:', error);
        res.status(500).json({ message: "Lỗi server", error: error.message });
    }
};

// ----- LOGIN -----
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findByEmail(email);
        if (!user) return res.status(400).json({ message: "Email không tồn tại" });

        if (!user.password || user.google_id) {
            return res.status(400).json({ 
                message: "Tài khoản này đăng ký bằng Google. Vui lòng đăng nhập bằng Google!" 
            });
        }

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ message: "Sai mật khẩu" });

        const accessToken = generateAccessToken(user.id);
        const refreshToken = generateRefreshToken(user.id);

        res.json({
            message: "Đăng nhập thành công!",
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                fullname: user.fullname,
                email: user.email,
            }
        });
    } catch (error) {
        console.error('❌ [Login] Error:', error);
        res.status(500).json({ message: "Lỗi server", error: error.message });
    }
};

// ----- REFRESH TOKEN -----
exports.refreshToken = (req, res) => {
    const { token } = req.body;
    if (!token) return res.status(401).json({ message: "Không có refresh token!" });

    jwt.verify(token, process.env.REFRESH_SECRET, (err, decoded) => {
        if (err) return res.status(403).json({ message: "Refresh token không hợp lệ!" });

        const newAccessToken = generateAccessToken(decoded.id);
        res.json({ accessToken: newAccessToken });
    });
};

// ----- PROFILE -----
exports.profile = async (req, res) => {
    try {
        console.log('📥 [Profile] Request from userId:', req.userId);
        
        if (!req.userId) {
            return res.status(401).json({ message: "Không có userId trong token" });
        }
        
        const user = await User.findById(req.userId);
        
        console.log('👤 [Profile] User from DB:', user);
        
        if (!user) {
            return res.status(404).json({ message: "User không tồn tại" });
        }
        
        res.json({
            id: user.id,
            fullname: user.fullname,
            email: user.email,
            avatar: user.avatar || null,
            google_id: user.google_id || null
        });
        
    } catch (error) {
        console.error('❌ [Profile] Error:', error);
        res.status(500).json({ 
            message: "Lỗi server",
            error: error.message
        });
    }
};

// ----- GOOGLE CALLBACK -----
exports.googleCallback = async (req, res) => {
    try {
        const googleUser = req.user;
        
        console.log('🔐 [Google Callback] User:', googleUser);

        const accessToken = generateAccessToken(googleUser.id);
        const refreshToken = generateRefreshToken(googleUser.id);

        res.redirect(`http://localhost:5500/FrontEnd/Html/HomePage.html?accessToken=${accessToken}&refreshToken=${refreshToken}&userId=${googleUser.id}`);
        
    } catch (error) {
        console.error('❌ [Google Callback] Error:', error);
        res.redirect(`http://localhost:5500/FrontEnd/Html/HomePage.html?error=login_failed`);
    }
};