const db = require("../database/connection");

const News = {
    create(news) {
        return db.execute(
            `INSERT INTO news (title, content, image, author)
             VALUES (?, ?, ?, ?)`,
            [news.title, news.content, news.image, news.author]
        );
    },

    getAll() {
        return db.execute(`SELECT * FROM news ORDER BY id DESC`);
    },

    getById(id) {
        return db.execute(
            `SELECT * FROM news WHERE id = ?`,
            [id]
        );
    },

    update(id, news) {
        return db.execute(
            `UPDATE news SET title = ?, content = ?, image = ?, author = ?
             WHERE id = ?`,
            [news.title, news.content, news.image, news.author, id]
        );
    },

    delete(id) {
        return db.execute(
            `DELETE FROM news WHERE id = ?`,
            [id]
        );
    }
};

module.exports = News;
