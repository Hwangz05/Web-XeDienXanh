const express = require("express");
const router = express.Router();
const userCtrl = require("../controllers/users.controller");
const authJwt = require("../middlewares/authJwt");

// Lấy danh sách user
router.get("/", userCtrl.getAllUsers);

// Lấy 1 user theo ID
router.get("/:id", userCtrl.getUserById);

// Cập nhật user
router.put("/:id", userCtrl.updateUser);

// Xóa user
router.delete("/:id", userCtrl.deleteUser);

// Đổi mật khẩu
router.post("/:id/change-password", authJwt.verifyToken, userCtrl.changePassword);


module.exports = router;