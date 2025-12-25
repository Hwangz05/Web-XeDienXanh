const express = require("express");
const router = express.Router();
const bannerController = require("../controllers/banners.controller");

// CREATE
router.post("/banners", bannerController.createBanner);

// READ ALL
router.get("/banners", bannerController.getAllBanners);

// READ ONE
router.get("/banners/:id", bannerController.getBannerById);

// UPDATE
router.put("/banners/:id", bannerController.updateBanner);

// DELETE
router.delete("/banners/:id", bannerController.deleteBanner);

module.exports = router;
