const express = require("express");
const router = express.Router();
const newsController = require("../controllers/news.controller");

// CREATE
router.post("/news", newsController.createNews);

// READ ALL
router.get("/news", newsController.getAllNews);

// READ ONE
router.get("/news/:id", newsController.getNewsById);

// UPDATE
router.put("/news/:id", newsController.updateNews);

// DELETE
router.delete("/news/:id", newsController.deleteNews);

module.exports = router;
