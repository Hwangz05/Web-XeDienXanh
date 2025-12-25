const express = require("express");
const cors = require("cors");
const session = require("express-session");
const productImageRoutes = require("./routes/productImage.routes");
const cartRoutes = require("./routes/categories.routes");
const orderRoutes = require("./routes/orders.routes");
const newsRoutes = require("./routes/news.routes");
const bannerRoutes = require("./routes/banners.routes");
require("dotenv").config();
const passport = require("./config/passport");

const uploadRoute = require("./routes/upload.route");



const app = express();
app.use(cors());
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
        'http://127.0.0.1:5500'
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));

app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use("/auth", require("./routes/auth.routes"));
app.use("/users", require("./routes/users.routes"));
app.use("/uploads", express.static("uploads"));
app.use("/", cartRoutes);
app.use("/", orderRoutes);
app.use("/", newsRoutes);
app.use("/", bannerRoutes);
app.use("/", uploadRoute);
app.use("/uploads", express.static("uploads"));
const productRoutes = require("./routes/products.routes");
app.use("/products", productRoutes);



// fix lỗi 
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
    console.log(` Server đang chạy tại: http://localhost:${PORT}`);
    console.log(`✅ Google OAuth callback: http://localhost:${PORT}/auth/google/callback`);
    console.log(`✅ Frontend URL: http://127.0.0.1:5500`);
});
