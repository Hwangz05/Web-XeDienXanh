const express = require("express");
const router = express.Router();
const authCtrl = require("../controllers/auth.controller");
const passport = require("../config/passport");
const authJwt = require("../middlewares/authJwt");

// OTP routes
router.post("/send-otp", authCtrl.sendOTP);
router.post("/verify-register", authCtrl.verifyAndRegister);
router.post("/resend-otp", authCtrl.resendOTP);

// Đăng ký + Đăng nhập thường
// router.post("/register", authCtrl.register);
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


// Facebook Login - Bắt đầu đăng nhập
router.get("/facebook",
    passport.authenticate("facebook", { scope: ["email"] })
);

// Facebook Callback
router.get(
    "/facebook/callback",
    passport.authenticate("facebook", { failureRedirect: "/" }),
    authCtrl.facebookCallback
);


module.exports = router;