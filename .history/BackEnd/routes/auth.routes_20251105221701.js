const express = require("express");
const router = express.Router();
const passport = require("../config/passport");
const controller = require("../controllers/auth.controller");

// Login thường
router.post("/login", controller.login);

// Register
router.post("/register", controller.register);

// Google
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));

router.get(
    "/google/callback",
    passport.authenticate("google", { failureRedirect: "/auth/login" }),
    controller.googleCallback
);

module.exports = router;
