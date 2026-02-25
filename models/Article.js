const { pool } = require('../config/database');

const Article = {
    findAll: async ({ where = {}, orderBy = 'a.createdAt DESC', limit, offset }) => {
        let sql = `
            SELECT a.*, u.id AS author_id, u.username AS author_username
            FROM articles a
            JOIN users u ON a.authorId = u.id
        `;
        const params = [];
        const conditions = [];

        if (where.search) {
            conditions.push('(a.title LIKE ? OR a.content LIKE ? OR a.tags LIKE ?)');
            params.push(`%${where.search}%`, `%${where.search}%`, `%${where.search}%`);
        }
        if (where.category) {
            conditions.push('a.category = ?');
            params.push(where.category);
        }
        if (where.tag) {
            conditions.push('a.tags LIKE ?');
            params.push(`%${where.tag}%`);
        }
        if (where.authorId) {
            conditions.push('a.authorId = ?');
            params.push(where.authorId);
        }

        if (conditions.length) {
            sql += ' WHERE ' + conditions.join(' AND ');
        }

        sql += ` ORDER BY ${orderBy}`;

        if (limit !== undefined) {
            sql += ' LIMIT ?';
            params.push(parseInt(limit));
        }
        if (offset !== undefined) {
            sql += ' OFFSET ?';
            params.push(parseInt(offset));
        }

        const [rows] = await pool.query(sql, params);

        return rows.map(row => ({
            id: row.id,
            title: row.title,
            content: row.content,
            summary: row.summary,
            category: row.category,
            tags: row.tags,
            authorId: row.authorId,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt,
            author: { id: row.author_id, username: row.author_username },
        }));
    },

    count: async (where = {}) => {
        let sql = 'SELECT COUNT(*) AS total FROM articles a';
        const params = [];
        const conditions = [];

        if (where.search) {
            conditions.push('(a.title LIKE ? OR a.content LIKE ? OR a.tags LIKE ?)');
            params.push(`%${where.search}%`, `%${where.search}%`, `%${where.search}%`);
        }
        if (where.category) {
            conditions.push('a.category = ?');
            params.push(where.category);
        }
        if (where.tag) {
            conditions.push('a.tags LIKE ?');
            params.push(`%${where.tag}%`);
        }

        if (conditions.length) {
            sql += ' WHERE ' + conditions.join(' AND ');
        }

        const [rows] = await pool.query(sql, params);
        return rows[0].total;
    },

    findById: async (id) => {
        const [rows] = await pool.query(`
            SELECT a.*, u.id AS author_id, u.username AS author_username, u.email AS author_email
            FROM articles a
            JOIN users u ON a.authorId = u.id
            WHERE a.id = ?
        `, [id]);

        if (!rows[0]) return null;

        const row = rows[0];
        return {
            id: row.id,
            title: row.title,
            content: row.content,
            summary: row.summary,
            category: row.category,
            tags: row.tags,
            authorId: row.authorId,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt,
            author: { id: row.author_id, username: row.author_username, email: row.author_email },
        };
    },

    create: async ({ title, content, summary, category, tags, authorId }) => {
        const [result] = await pool.query(
            'INSERT INTO articles (title, content, summary, category, tags, authorId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())',
            [title, content, summary || '', category, tags || '', authorId]
        );
        return Article.findById(result.insertId);
    },

    update: async (id, fields) => {
        const sets = [];
        const params = [];

        for (const [key, value] of Object.entries(fields)) {
            if (value !== undefined) {
                sets.push(`${key} = ?`);
                params.push(value);
            }
        }

        if (sets.length === 0) return Article.findById(id);

        params.push(id);
        await pool.query(`UPDATE articles SET ${sets.join(', ')} WHERE id = ?`, params);
        return Article.findById(id);
    },

    delete: async (id) => {
        await pool.query('DELETE FROM articles WHERE id = ?', [id]);
    },

    findRawById: async (id) => {
        const [rows] = await pool.query('SELECT * FROM articles WHERE id = ?', [id]);
        return rows[0] || null;
    },
};

module.exports = Article;
