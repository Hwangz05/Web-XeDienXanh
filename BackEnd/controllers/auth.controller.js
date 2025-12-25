const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
const User = require("../models/users.model");

// Lưu OTP tạm thời (production nên dùng Redis)
const otpStore = new Map();

// Cấu hình email transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

// ----- CREATE ACCESS TOKEN -----
const generateAccessToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "15m" });
};

// ----- CREATE REFRESH TOKEN -----
const generateRefreshToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.REFRESH_SECRET, { expiresIn: "7d" });
};

// ----- GỬI OTP -----
exports.sendOTP = async (req, res) => {
    try {
        const { email } = req.body;

        // Validate email
        const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Email không hợp lệ!"
            });
        }

        // Kiểm tra email đã tồn tại
        const existing = await User.findByEmail(email);
        if (existing) {
            return res.status(400).json({
                success: false,
                message: "Email này đã được đăng ký!"
            });
        }

        // Tạo OTP 6 số
        const otp = crypto.randomInt(100000, 999999).toString();

        // Lưu OTP với thời gian hết hạn 5 phút
        otpStore.set(email, {
            otp: otp,
            expires: Date.now() + 5 * 60 * 1000,
            attempts: 0
        });

        // Gửi email
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Mã xác thực đăng ký - XeDienXanh',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #4a90e2;">Xác thực Email</h2>
                    <p>Mã OTP của bạn là:</p>
                    <div style="background: #f5f5f5; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #4a90e2;">
                        ${otp}
                    </div>
                    <p style="color: #666; margin-top: 20px;">Mã này có hiệu lực trong <strong>5 phút</strong>.</p>
                    <p style="color: #999; font-size: 12px;">Nếu bạn không yêu cầu mã này, vui lòng bỏ qua email này.</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);

        console.log('✅ [OTP] Sent to:', email, '- Code:', otp);

        res.json({
            success: true,
            message: "Mã OTP đã được gửi đến email của bạn!",
            expiresIn: 300
        });

    } catch (error) {
        console.error('❌ [Send OTP] Error:', error);
        res.status(500).json({
            success: false,
            message: "Không thể gửi email. Vui lòng kiểm tra cấu hình email!",
            error: error.message
        });
    }
};

// ----- XÁC THỰC OTP VÀ ĐĂNG KÝ -----
exports.verifyAndRegister = async (req, res) => {
    try {
        const { fullname, email, password, otp } = req.body;

        // Kiểm tra đầu vào
        if (!fullname || !email || !password || !otp) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập đầy đủ thông tin!"
            });
        }

        // Lấy OTP từ store
        const otpData = otpStore.get(email);

        if (!otpData) {
            return res.status(400).json({
                success: false,
                message: "Mã OTP không tồn tại hoặc đã hết hạn!"
            });
        }

        // Kiểm tra hết hạn
        if (Date.now() > otpData.expires) {
            otpStore.delete(email);
            return res.status(400).json({
                success: false,
                message: "Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới!"
            });
        }

        // Kiểm tra số lần thử
        if (otpData.attempts >= 3) {
            otpStore.delete(email);
            return res.status(400).json({
                success: false,
                message: "Bạn đã nhập sai quá 3 lần. Vui lòng yêu cầu mã mới!"
            });
        }

        // Kiểm tra OTP
        if (otp !== otpData.otp) {
            otpData.attempts++;
            otpStore.set(email, otpData);

            return res.status(400).json({
                success: false,
                message: `Mã OTP không đúng! (Còn ${3 - otpData.attempts} lần thử)`
            });
        }

        // OTP đúng - Xóa khỏi store
        otpStore.delete(email);

        // Kiểm tra email đã tồn tại (double check)
        const existing = await User.findByEmail(email);
        if (existing) {
            return res.status(400).json({
                success: false,
                message: "Email này đã được đăng ký!"
            });
        }

        // Validate password
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Mật khẩu phải có ít nhất 8 ký tự!"
            });
        }

        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/;
        if (!passwordRegex.test(password)) {
            return res.status(400).json({
                success: false,
                message: "Mật khẩu phải chứa ít nhất 1 chữ hoa, 1 chữ thường và 1 số!"
            });
        }

        // Mã hóa mật khẩu
        const hashed = await bcrypt.hash(password, 10);

        // Tạo user
        const result = await User.create({
            fullname: fullname.trim(),
            email: email.toLowerCase().trim(),
            password: hashed,
            google_id: null,
            avatar: null
        });

        console.log('✅ [Register] User created with verified email:', email);

        res.status(201).json({
            success: true,
            message: "Đăng ký thành công!",
            userId: result.insertId
        });

    } catch (error) {
        console.error('❌ [Verify & Register] Error:', error);
        res.status(500).json({
            success: false,
            message: "Có lỗi xảy ra khi đăng ký!",
            error: error.message
        });
    }
};

// ----- RESEND OTP -----
exports.resendOTP = async (req, res) => {
    try {
        const { email } = req.body;

        const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Email không hợp lệ!"
            });
        }

        // Xóa OTP cũ
        otpStore.delete(email);

        // Tạo OTP mới
        const otp = crypto.randomInt(100000, 999999).toString();

        otpStore.set(email, {
            otp: otp,
            expires: Date.now() + 5 * 60 * 1000,
            attempts: 0
        });

        // Gửi email
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Mã xác thực mới - XeDienXanh',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #4a90e2;">Mã Xác Thực Mới</h2>
                    <p>Mã OTP mới của bạn là:</p>
                    <div style="background: #f5f5f5; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #4a90e2;">
                        ${otp}
                    </div>
                    <p style="color: #666; margin-top: 20px;">Mã này có hiệu lực trong <strong>5 phút</strong>.</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);

        console.log('✅ [OTP Resent] to:', email, '- Code:', otp);

        res.json({
            success: true,
            message: "Mã OTP mới đã được gửi!",
            expiresIn: 300
        });

    } catch (error) {
        console.error('❌ [Resend OTP] Error:', error);
        res.status(500).json({
            success: false,
            message: "Không thể gửi email. Vui lòng thử lại!"
        });
    }
};

// ----- LOGIN (GIỮ NGUYÊN) -----
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập email và mật khẩu!"
            });
        }

        const user = await User.findByEmail(email);
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Email không tồn tại"
            });
        }

        if (!user.password || user.google_id) {
            return res.status(400).json({
                success: false,
                message: "Tài khoản này đăng ký bằng Google. Vui lòng đăng nhập bằng Google!"
            });
        }

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(400).json({
                success: false,
                message: "Sai mật khẩu"
            });
        }

        const accessToken = generateAccessToken(user.id);
        const refreshToken = generateRefreshToken(user.id);

        console.log('✅ [Login] User logged in:', user.id);

        res.json({
            success: true,
            message: "Đăng nhập thành công!",
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                fullname: user.fullname,
                email: user.email,
                avatar: user.avatar
            }
        });
    } catch (error) {
        console.error('❌ [Login] Error:', error);
        res.status(500).json({
            success: false,
            message: "Lỗi server",
            error: error.message
        });
    }
};

// ----- REFRESH TOKEN -----
exports.refreshToken = (req, res) => {
    const { token } = req.body;
    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Không có refresh token!"
        });
    }

    jwt.verify(token, process.env.REFRESH_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).json({
                success: false,
                message: "Refresh token không hợp lệ!"
            });
        }

        const newAccessToken = generateAccessToken(decoded.id);
        res.json({
            success: true,
            accessToken: newAccessToken
        });
    });
};

// ----- PROFILE -----
exports.profile = async (req, res) => {
    try {
        console.log('🔥 [Profile] Request from userId:', req.userId);

        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: "Không có userId trong token"
            });
        }

        const user = await User.findById(req.userId);

        console.log('👤 [Profile] User from DB:', user);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User không tồn tại"
            });
        }

        res.json({
            success: true,
            id: user.id,
            fullname: user.fullname,
            email: user.email,
            avatar: user.avatar || null,
            google_id: user.google_id || null
        });

    } catch (error) {
        console.error('❌ [Profile] Error:', error);
        res.status(500).json({
            success: false,
            message: "Lỗi server",
            error: error.message
        });
    }
};

// ----- GOOGLE CALLBACK -----
exports.googleCallback = async (req, res) => {
    try {
        const googleUser = req.user;

        console.log('🔍 [Google Callback] User:', googleUser);

        const accessToken = generateAccessToken(googleUser.id);
        const refreshToken = generateRefreshToken(googleUser.id);

        res.redirect(`http://localhost:5500/FrontEnd/Html/HomePage.html?accessToken=${accessToken}&refreshToken=${refreshToken}&userId=${googleUser.id}`);

    } catch (error) {
        console.error('❌ [Google Callback] Error:', error);
        res.redirect(`http://localhost:5500/FrontEnd/Html/HomePage.html?error=login_failed`);
    }
};


// Facebook
exports.facebookCallback = async (req, res) => {
    try {
        const fbUser = req.user; // Passport gán user sau khi xác thực

        const accessToken = jwt.sign(
            { id: fbUser.id },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        );

        const refreshToken = jwt.sign(
            { id: fbUser.id },
            process.env.REFRESH_SECRET,
            { expiresIn: "7d" }
        );

        // Trả về giống Google Login
        res.redirect(
            `http://localhost:5500/FrontEnd/Html/HomePage.html?` +
            `accessToken=${accessToken}&refreshToken=${refreshToken}&userId=${fbUser.id}`
        );

    } catch (err) {
        console.error("❌ [Facebook Callback] Error:", err);
        res.redirect(`http://localhost:5500/FrontEnd/Html/HomePage.html?error=facebook_login_failed`);
    }
};
