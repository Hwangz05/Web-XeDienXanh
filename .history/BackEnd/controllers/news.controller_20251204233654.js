const News = require("../models/news.model");

function slugify(text) {
    return text
        .toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // bỏ dấu tiếng Việt
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

exports.createNews = async (req, res) => {
    try {
        const { title, content, image_url, author_id, category, is_published } = req.body;

        if (!title || !content || !author_id) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const slug = slugify(title);

        const result = await News.create({
            title,
            slug,
            content,
            image_url,
            author_id,
            category,
            is_published: is_published ?? true
        });

        res.json({
            message: "News created successfully",
            data: {
                id: result[0].insertId,
                slug,
                title,
                content,
                image_url,
                author_id,
                category,
                is_published
            }
        });


    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.getAllNews = async (req, res) => {
    try {
        const [rows] = await News.getAll();
        res.json(rows);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.getNewsById = async (req, res) => {
    try {
        const id = req.params.id;

        const [rows] = await News.getById(id);

        if (rows.length === 0)
            return res.status(404).json({ message: "News not found" });

        res.json(rows[0]);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.updateNews = async (req, res) => {
    try {
        const id = req.params.id;
        const { title, content, image_url, author_id, category, is_published } = req.body;

        const slug = slugify(title);

        await News.update(id, {
            title,
            slug,
            content,
            image_url,
            author_id,
            category,
            is_published
        });

        res.json({
            message: "News created successfully",
            data: {
                id: result[0].insertId,
                slug,
                title,
                content,
                image_url,
                author_id,
                category,
                is_published
            }
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.deleteNews = async (req, res) => {
    try {
        const id = req.params.id;

        await News.delete(id);

        res.json({ message: "News deleted successfully" });

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};
