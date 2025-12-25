const News = require("../models/news.model");

exports.createNews = async (req, res) => {
    try {
        const { title, content, image, author } = req.body;

        if (!title || !content) {
            return res.status(400).json({ message: "Missing fields" });
        }

        const result = await News.create({ title, content, image, author });

        res.json({
            message: "News created successfully",
            id: result[0].insertId
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
};

exports.getAllNews = async (req, res) => {
    try {
        const [rows] = await News.getAll();
        res.json(rows);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
};

exports.getNewsById = async (req, res) => {
    try {
        const id = req.params.id;

        const [rows] = await News.getById(id);

        if (rows.length === 0) {
            return res.status(404).json({ message: "News not found" });
        }

        res.json(rows[0]);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
};

exports.updateNews = async (req, res) => {
    try {
        const id = req.params.id;
        const { title, content, image, author } = req.body;

        await News.update(id, { title, content, image, author });

        res.json({
            message: "News updated successfully",
            id: id
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
};

exports.deleteNews = async (req, res) => {
    try {
        const id = req.params.id;

        await News.delete(id);

        res.json({
            message: "News deleted successfully"
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
};
