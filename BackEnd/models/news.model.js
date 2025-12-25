const db = require("../database/connection");

const News = {
    create(news) {
        return db.execute(
            `INSERT INTO news 
            (title, slug, content, image_url, author_id, category, is_published)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                news.title,
                news.slug,
                news.content,
                news.image_url,
                news.author_id,
                news.category,
                news.is_published
            ]
        );
    },

    getAll() {
        return db.execute(`SELECT * FROM news ORDER BY created_at DESC`);
    },

    getById(id) {
        return db.execute(`SELECT * FROM news WHERE id = ?`, [id]);
    },

    update(id, news) {
        return db.execute(
            `UPDATE news 
             SET title=?, slug=?, content=?, image_url=?, author_id=?, category=?, 
                 is_published=?, updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [
                news.title,
                news.slug,
                news.content,
                news.image_url,
                news.author_id,
                news.category,
                news.is_published,
                id
            ]
        );
    },

    delete(id) {
        return db.execute(`DELETE FROM news WHERE id = ?`, [id]);
    }
};

module.exports = News;
