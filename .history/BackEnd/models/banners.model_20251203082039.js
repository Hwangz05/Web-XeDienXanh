const db = require("../database/connection");

const Banners = {
    create(data) {
        return db.execute(
            `INSERT INTO banners 
            (title, image_url, link, position, start_date, end_date, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                data.title || null,
                data.image_url || null,
                data.link || null,
                data.position || null,
                data.start_date || null,
                data.end_date || null,
                data.is_active !== undefined ? data.is_active : true
            ]
        );
    },

    getAll() {
        return db.execute(`SELECT * FROM banners ORDER BY created_at DESC`);
    },

    getById(id) {
        return db.execute(`SELECT * FROM banners WHERE id = ?`, [id]);
    },

    update(id, data) {
        return db.execute(
            `UPDATE banners 
             SET title=?, image_url=?, link=?, position=?, start_date=?, end_date=?, 
                 is_active=?, created_at = created_at
             WHERE id = ?`,
            [
                data.title || null,
                data.image_url || null,
                data.link || null,
                data.position || null,
                data.start_date || null,
                data.end_date || null,
                data.is_active !== undefined ? data.is_active : true,
                id
            ]
        );
    },

    delete(id) {
        return db.execute(`DELETE FROM banners WHERE id = ?`, [id]);
    }
};

module.exports = Banners;