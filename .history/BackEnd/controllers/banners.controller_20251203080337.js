const Banners = require("../models/banners.model");

exports.createBanner = async (req, res) => {
    try {
        console.log("=== CREATE BANNER ===");
        console.log("Received body:", req.body);
        console.log("Body type:", typeof req.body);

        const { title, image_url, link, position, start_date, end_date, is_active } = req.body;

        console.log("Extracted values:", {
            title,
            image_url,
            link,
            position,
            start_date,
            end_date,
            is_active
        });

        const result = await Banners.create({
            title,
            image_url,
            link,
            position,
            start_date,
            end_date,
            is_active: is_active ?? true
        });

        console.log("Database result:", result);

        const responseData = {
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
        };

        console.log("Sending response:", responseData);
        res.json(responseData);

    } catch (err) {
        console.log("=== CREATE BANNER ERROR ===");
        console.log("Error:", err);
        console.log("Error stack:", err.stack);
        res.status(500).json({
            message: "Server error",
            error: err.message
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
        console.log("=== UPDATE BANNER ===");
        console.log("Banner ID:", req.params.id);
        console.log("Received body:", req.body);

        const id = req.params.id;
        const { title, image_url, link, position, start_date, end_date, is_active } = req.body;

        await Banners.update(id, {
            title,
            image_url,
            link,
            position,
            start_date,
            end_date,
            is_active
        });

        const responseData = {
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
        };

        console.log("Sending response:", responseData);
        res.json(responseData);

    } catch (err) {
        console.log("=== UPDATE BANNER ERROR ===");
        console.log("Error:", err);
        res.status(500).json({
            message: "Server error",
            error: err.message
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
