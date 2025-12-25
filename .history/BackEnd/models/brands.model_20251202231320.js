const db = require("../database/connection");

const Banners = {
    create(data) {
        return db.execute(
            `INSERT INTO banners 
            (title, image_url, link, position, start_date, end_date, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                data.title,
                data.image_url,
                data.link,
                data.position,
                data.start_date,
                data.end_date,
                data.is_active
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
                data.title,
                data.image_url,
                data.link,
                data.position,
                data.start_date,
                data.end_date,
                data.is_active,
                id
            ]
        );
    },

    delete(id) {
        return db.execute(`DELETE FROM banners WHERE id = ?`, [id]);
    }
};

module.exports = Banners;
