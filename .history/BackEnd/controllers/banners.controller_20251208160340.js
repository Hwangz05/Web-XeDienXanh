const Banners = require("../models/banners.model");

exports.createBanner = async (req, res) => {
    try {
        const { title, image_url, link, position, start_date, end_date, is_active } = req.body;

        // Validate required fields
        if (!title) {
            return res.status(400).json({ message: "Title is required" });
        }

        if (!image_url) {
            return res.status(400).json({ message: "Image is required" });
        }

        const isActiveValue =
            is_active !== undefined && is_active !== null
                ? Number(is_active)
                : 1;

        const result = await Banners.create({
            title,
            image_url,
            link: link || null,
            position: position || null,
            start_date: start_date || null,
            end_date: end_date || null,
            is_active: isActiveValue
        });


        res.json({
            data: {
                id: result[0].insertId,
                title,
                image_url,
                link,
                position,
                start_date,
                end_date,
                is_active: is_active ?? true
            }
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "Server error",
            error: err.sqlMessage || err.message
        });
    }
};

exports.getAllBanners = async (req, res) => {
    try {
        const [rows] = await Banners.getAll();
        res.json(rows);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.getBannerById = async (req, res) => {
    try {
        const id = req.params.id;

        const [rows] = await Banners.getById(id);

        if (rows.length === 0)
            return res.status(404).json({ message: "Banner not found" });

        res.json(rows[0]);

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.updateBanner = async (req, res) => {
    try {
        const id = req.params.id;
        const { title, image_url, link, position, start_date, end_date, is_active } = req.body;

        // Validate required fields
        if (!title) {
            return res.status(400).json({ message: "Title is required" });
        }

        if (!image_url) {
            return res.status(400).json({ message: "Image is required" });
        }

        const isActiveValue =
            is_active !== undefined && is_active !== null
                ? Number(is_active)
                : 1;

        const result = await Banners.create({
            title,
            image_url,
            link: link || null,
            position: position || null,
            start_date: start_date || null,
            end_date: end_date || null,
            is_active: isActiveValue
        });


        res.json({
            data: {
                id,
                title,
                image_url,
                link,
                position,
                start_date,
                end_date,
                is_active
            }
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "Server error",
            error: err.sqlMessage || err.message
        });
    }
};

exports.deleteBanner = async (req, res) => {
    try {
        const id = req.params.id;

        await Banners.delete(id);

        res.json({ message: "Banner deleted successfully" });

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};
