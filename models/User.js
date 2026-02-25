const { pool } = require('../config/database');

const User = {
    findByEmail: async (email) => {
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0] || null;
    },

    findByUsername: async (username) => {
        const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
        return rows[0] || null;
    },

    findById: async (id) => {
        const [rows] = await pool.query('SELECT id, username, email, createdAt FROM users WHERE id = ?', [id]);
        return rows[0] || null;
    },

    create: async ({ username, email, password }) => {
        const [result] = await pool.query(
            'INSERT INTO users (username, email, password, createdAt) VALUES (?, ?, ?, NOW())',
            [username, email, password]
        );
        return { id: result.insertId, username, email };
    },
};

module.exports = User;
