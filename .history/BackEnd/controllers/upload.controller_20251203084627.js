const multer = require("multer");

// Lưu file vào thư mục /uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },
    filename: function (req, file, cb) {
        const uniqueName = Date.now() + "-" + file.originalname;
        cb(null, uniqueName);
    }
});

const upload = multer({ storage: storage });

exports.uploadImage = [
    upload.single("file"),
    (req, res) => {
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded" });
        }

        // trả về URL cho React Admin
        const imageUrl = `http://localhost:3000/uploads/${req.file.filename}`;

        res.json({
            data: {
                url: imageUrl
            }
        });
    }
];
