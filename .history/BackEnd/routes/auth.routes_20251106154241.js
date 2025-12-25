const express = require("express");
const router = express.Router();
const authCtrl = require("../controllers/auth.controller");
const passport = require("../config/passport");
const authJwt = require("../middlewares/authJwt");

// Bắt đầu đăng nhập Google
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));
router.get(
    "/google/callback",
    passport.authenticate("google", { failureRedirect: "/login-fail" }),
    (req, res) => {
        // login thành công → redirect về giao diện
        res.redirect("http://localhost:5500/HomePage.html"); 
    }
);
// Đăng ký + Đăng nhập
router.post("/register", authCtrl.register);
router.post("/login", authCtrl.login);

// Refresh Token
router.post("/refresh", authCtrl.refreshToken);

// Lấy hồ sơ
router.get("/profile", authJwt, authCtrl.profile);

// Google Login
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));

router.get(
    "/google/callback",
    passport.authenticate("google", { failureRedirect: "/" }),
    authCtrl.googleCallback
);

module.exports = router;
