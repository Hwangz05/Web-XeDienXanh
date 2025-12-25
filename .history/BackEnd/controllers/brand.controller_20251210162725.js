const Brand = require("../models/brand.model");

exports.getAllBrands = async (req, res) => {
    try {
        const [rows] = await Brand.getAll();
        res.json(rows);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.getBrandById = async (req, res) => {
    try {
        const id = req.params.id;
        const [rows] = await Brand.getOne(id);

        if (!rows.length) {
            return res.status(404).json({ message: "Brand not found" });
        }

        res.json(rows[0]);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.createBrand = async (req, res) => {
    try {
        const { name, country, description } = req.body;

        const [result] = await Brand.create({ name, country, description });

        res.json({
            message: "Brand created successfully",
            data: {
                id: result.insertId,
                name,
                country,
                description
            }
        });
    } catch (err) {
        console.log(err);

        if (err.code === "ER_DUP_ENTRY") {
            return res.status(400).json({ message: "Brand name already exists" });
        }

        res.status(500).json({ message: "Server error" });
    }
};

exports.updateBrand = async (req, res) => {
    try {
        const id = req.params.id;
        const { name, country, description } = req.body;

        await Brand.update(id, { name, country, description });

        res.json({
            message: "Brand updated successfully",
            data: {
                id,
                name,
                country,
                description
            }
        });

    } catch (err) {
        console.log(err);

        if (err.code === "ER_DUP_ENTRY") {
            return res.status(400).json({ message: "Brand name already exists" });
        }

        res.status(500).json({ message: "Server error" });
    }
};

exports.deleteBrand = async (req, res) => {
    try {
        const id = req.params.id;
        await Brand.delete(id);

        res.json({
            message: "Brand deleted successfully",
            data: { id }
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
    }
};
