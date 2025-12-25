const db = require("../database/connection");

const User = {
    create: async (userData) => {
        const { fullname, email, password, google_id, avatar } = userData;
        const [result] = await db.query(
            "INSERT INTO users (fullname, email, password, google_id, avatar) VALUES (?, ?, ?, ?, ?)",
            [fullname, email, password, google_id, avatar || null]
        );
        return result;
    },

    findById: async (id) => {
        const [rows] = await db.query(
            "SELECT id, fullname, email, avatar, google_id FROM users WHERE id = ?",
            [id]
        );
        return rows[0];
    },

    findByEmail: async (email) => {
        const [rows] = await db.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );
        return rows[0];
    },

    getAll: async () => {
        const [rows] = await db.query(
            "SELECT id, fullname, email, role, avatar FROM users"
        );
        return rows;
    },

    getById: async (id) => {
        const [rows] = await db.query(
            "SELECT id, fullname, email, role, avatar FROM users WHERE id = ?",
            [id]
        );
        return rows[0];
    },

    update: async (id, fullname, email, role) => {
        const [result] = await db.query(
            "UPDATE users SET fullname = ?, email = ?, role = ? WHERE id = ?",
            [fullname, email, role, id]
        );
        return result;
    },

    delete: async (id) => {
        const [result] = await db.query(
            "DELETE FROM users WHERE id = ?",
            [id]
        );
        return result;
    },

    updateAvatar: async (id, avatar) => {
        const [result] = await db.query(
            "UPDATE users SET avatar = ? WHERE id = ?",
            [avatar, id]
        );
        return result;
    },

    findByFacebookId: async (facebookId) => {
        const [rows] = await db.query(
            "SELECT * FROM users WHERE facebook_id = ? LIMIT 1",
            [facebookId]
        );
        return rows[0];
    },

    updateFacebookId: async (id, facebookId) => {
        const [result] = await db.query(
            "UPDATE users SET facebook_id = ? WHERE id = ?",
            [facebookId, id]
        );
        return result;
    },

    findPasswordById: async (id) => {
        const [rows] = await db.query(
            "SELECT id, password FROM users WHERE id = ?",
            [id]
        );
        return rows[0];
    },

    updatePassword: async (id, newPassword) => {
        const [result] = await db.query(
            "UPDATE users SET password = ? WHERE id = ?",
            [newPassword, id]
        );
        return result;
    },



};

module.exports = User;