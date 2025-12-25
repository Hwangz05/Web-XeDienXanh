const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
    if (req.method === "OPTIONS") return next();

    try {
        const authHeader = req.headers["authorization"];

        if (!authHeader) {
            return res.status(401).json({ message: "Thiếu Authorization header" });
        }

        let token = null;

        // Hỗ trợ cả 2 kiểu:
        // 1. "Bearer TOKEN"
        // 2. "TOKEN"
        if (authHeader.startsWith("Bearer ")) {
            token = authHeader.split(" ")[1];
        } else {
            token = authHeader;
        }

        if (!token) {
            return res.status(401).json({ message: "Không tìm thấy token" });
        }

        if (!process.env.JWT_SECRET) {
            console.error("❌ Lỗi: JWT_SECRET chưa được cấu hình!");
            return res.status(500).json({ message: "Lỗi server (thiếu JWT_SECRET)" });
        }

        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) {
                if (err.name === "TokenExpiredError") {
                    return res.status(401).json({ message: "Token hết hạn! Vui lòng đăng nhập lại." });
                }
                return res.status(403).json({ message: "Token không hợp lệ!" });
            }

            req.userId = decoded.id;
            next();
        });

    } catch (error) {
        console.error("❌ Lỗi Auth Middleware:", error);
        return res.status(500).json({ message: "Lỗi xác thực" });
    }
};
