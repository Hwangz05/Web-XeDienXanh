const express = require("express");
const router = express.Router();
const authCtrl = require("../controllers/auth.controller");
const passport = require("../config/passport");
const authJwt = require("../middlewares/authJwt");
const authController = require("../controllers/auth.controller");

// OTP routes
router.post("/send-otp", authController.sendOTP);
router.post("/verify-register", authController.verifyAndRegister);
router.post("/resend-otp", authController.resendOTP);

// Đăng ký + Đăng nhập thường
router.post("/register", authCtrl.register);
router.post("/login", authCtrl.login);

// Refresh Token
router.post("/refresh", authCtrl.refreshToken);

// Lấy hồ sơ (cần token)
router.get("/profile", authJwt, authCtrl.profile);

// Google Login - Bắt đầu đăng nhập
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));

// Google Callback - Sau khi Google xác thực
router.get(
    "/google/callback",
    passport.authenticate("google", { failureRedirect: "/" }),
    authCtrl.googleCallback
);

module.exports = router;