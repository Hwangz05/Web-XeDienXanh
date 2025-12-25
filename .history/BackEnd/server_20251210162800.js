const express = require("express");
const cors = require("cors");
const path = require("path");
const session = require("express-session");
const productImageRoutes = require("./routes/productImage.routes");
const cartRoutes = require("./routes/cart.routes");
const orderRoutes = require("./routes/orders.routes");
const newsRoutes = require("./routes/news.routes");
const bannerRoutes = require("./routes/banners.routes");
const brandRoutes = require("./routes/brand.routes");
require("dotenv").config();
const passport = require("./config/passport");

const uploadRoute = require("./routes/upload.route");

const app = express();
app.use(express.json());

app.use((req, res, next) => {
    res.setHeader(
        "Content-Security-Policy",
        "default-src 'self'; connect-src 'self' http://localhost:3000 https://accounts.google.com https://*.googleapis.com; script-src 'self' 'unsafe-inline' https://accounts.google.com; frame-src https://accounts.google.com"
    );
    next();
});

// Session cho Google OAuth
app.use(
    session({
        secret: "secret",
        resave: false,
        saveUninitialized: true
    })
);

app.use(cors({
    origin: [
        'http://localhost:5500',
        'http://127.0.0.1:5500',
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        'http://localhost:3001'
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));

app.use(passport.initialize());
app.use(passport.session());

// Static files
app.use("/uploads", express.static("uploads"));

// Auth routes
app.use("/auth", require("./routes/auth.routes"));
app.use("/users", require("./routes/users.routes"));
app.use("/api/users", require("./routes/users.routes"));


app.use("/uploads", express.static("uploads"));
app.use("/FrontEnd", express.static(path.join(__dirname, "../FrontEnd"))); // ✅ QUAN TRỌNG
app.use("/Access", express.static(path.join(__dirname, "../Access")));
// API routes - THÊM PREFIX /api
app.use("/api", newsRoutes);        // ✅ THAY ĐỔI TỪ "/" THÀNH "/api"
app.use("/api", cartRoutes);        // ✅ Nên thêm /api cho tất cả API routes
app.use("/api", orderRoutes);       // ✅
app.use("/api", bannerRoutes);
app.use("/api", brandRoutes);      // ✅

// Product routes
const productRoutes = require("./routes/products.routes");
app.use("/api/products", productRoutes);  // ✅ THÊM /api

// Upload route
app.use("/", uploadRoute);

// Fix lỗi
app.use((req, res, next) => {
    res.setHeader(
        "Content-Security-Policy",
        "default-src 'self'; connect-src 'self' http://localhost:3000"
    );
    next();
});

// KHỞI ĐỘNG SERVER 
const PORT = 3000;
app.listen(PORT, "0.0.0.0", () => {
    console.log(`✅ Server đang chạy tại: http://localhost:${PORT}`);
    console.log(`✅ API News: http://localhost:${PORT}/api/news`);
    console.log(`✅ API Products: http://localhost:${PORT}/api/products`);
    console.log(`✅ Google OAuth callback: http://localhost:${PORT}/auth/google/callback`);
    console.log(`✅ Frontend URL: http://127.0.0.1:5500`);
});